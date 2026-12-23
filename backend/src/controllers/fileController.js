import { Readable } from 'stream';
import Resource from '../models/Resource.js';
import { env } from '../config/env.js';
import { fetchBuffer, fetchFromCloudinary } from '../services/cloudinaryService.js';
import { getTigrisObject, signDownload } from '../services/tigrisService.js';
import { getSheets } from '../services/datasetService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { PREVIEW_CONTENT_TYPES, TABULAR_EXTS, escapeRegex, extOf } from '../utils/constants.js';
import { SAFE_SELECT, shape } from '../utils/sanitize.js';

// Students only get published resources in active batches/modules. A logged-in admin can access everything.
async function loadAccessible(req) {
  const r = await Resource.findById(req.params.id).populate('batchId', 'status').populate('moduleId', 'status');
  if (!r || !(r.file?.storageProvider === 'tigris' ? r.file.storageKey : r.file?.cloudinaryPublicId)) throw new ApiError(404, 'File not found');
  const visible = r.status === 'published' && r.batchId?.status === 'active' && r.moduleId?.status === 'active';
  if (!visible && !req.admin) throw new ApiError(404, 'File not found');
  return r;
}

const asciiName = (n) => n.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');

async function pipeFile(res, resource, disposition, contentType) {
  const name = resource.file.originalName;
  res.setHeader('Content-Type', contentType || resource.file.mimeType || 'application/octet-stream');
  res.setHeader('Content-Disposition', `${disposition}; filename="${asciiName(name)}"; filename*=UTF-8''${encodeURIComponent(name)}`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, max-age=0, must-revalidate');
  if (resource.file.storageProvider === 'tigris') {
    const upstream = await getTigrisObject(resource.file);
    if (upstream.ContentLength) res.setHeader('Content-Length', upstream.ContentLength);
    upstream.Body.on('error', () => res.destroy()).pipe(res);
    return;
  }
  const upstream = await fetchFromCloudinary(resource.file);
  const len = upstream.headers.get('content-length');
  if (len) res.setHeader('Content-Length', len);
  Readable.fromWeb(upstream.body).on('error', () => res.destroy()).pipe(res);
}

export const downloadFile = asyncHandler(async (req, res) => {
  const r = await loadAccessible(req);
  if (r.file.storageProvider === 'tigris') return res.redirect(302, await signDownload(r.file, r.file.originalName));
  await pipeFile(res, r, 'attachment');
});

export const previewFile = asyncHandler(async (req, res) => {
  const r = await loadAccessible(req);
  const type = PREVIEW_CONTENT_TYPES[extOf(r.file.originalName)];
  if (!type) throw new ApiError(415, 'Preview is not available for this file type. Please download it instead.');
  res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:");
  await pipeFile(res, r, 'inline', type);
});

// Paginated, size-capped table data for CSV / Excel preview.
export const getFileData = asyncHandler(async (req, res) => {
  const r = await loadAccessible(req);
  const ext = extOf(r.file.originalName);
  if (!TABULAR_EXTS.includes(ext)) throw new ApiError(415, 'This file is not a CSV or Excel file');
  if (r.file.fileSize > env.previewMaxBytes) throw new ApiError(413, 'This file is too large to preview. Please download it.');

  const sheets = await getSheets(`${r._id}:${r.updatedAt.getTime()}:${r.file.storageKey || r.file.cloudinaryPublicId}`, ext, async () => {
    if (r.file.storageProvider !== 'tigris') return fetchBuffer(r.file);
    const object = await getTigrisObject(r.file);
    return Buffer.from(await object.Body.transformToByteArray());
  });
  const idx = Math.min(Math.max(parseInt(req.query.sheet) || 0, 0), sheets.length - 1);
  const sheet = sheets[idx];
  const all = req.query.all === 'true';
  const limit = Math.min(500, Math.max(1, parseInt(req.query.limit) || 100));
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const rows = all ? sheet.rows : sheet.rows.slice((page - 1) * limit, page * limit);

  res.json({
    success: true,
    sheets: sheets.map((s) => ({ name: s.name, rowCount: s.rows.length, truncated: s.truncated })),
    activeSheet: idx,
    columns: sheet.columns,
    rows,
    page: all ? 1 : page,
    limit: all ? rows.length : limit,
    totalRows: sheet.rows.length,
    truncated: sheet.truncated,
    maxRows: env.previewMaxRows,
  });
});

// Admin File Manager
export const listFiles = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
  const filter = { file: { $exists: true } };
  if (req.query.q) {
    const rx = { $regex: escapeRegex(String(req.query.q)), $options: 'i' };
    filter.$or = [{ title: rx }, { 'file.originalName': rx }];
  }
  if (req.query.ext) filter['file.format'] = String(req.query.ext).toLowerCase();
  const [items, total] = await Promise.all([
    Resource.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)
      .select(`-content ${SAFE_SELECT}`).populate('batchId', 'name code').populate('moduleId', 'title').lean(),
    Resource.countDocuments(filter),
  ]);
  res.json({ success: true, items: items.map(shape), total, page, pages: Math.ceil(total / limit) || 1 });
});
