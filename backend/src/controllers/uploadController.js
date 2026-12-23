import Resource from '../models/Resource.js';
import { destroyAsset, uploadBuffer } from '../services/cloudinaryService.js';
import { nextOrder } from '../services/orderService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { TABULAR_EXTS, extOf } from '../utils/constants.js';
import { shape } from '../utils/sanitize.js';
import { uploadMetaSchema } from '../validators/index.js';
import { assertModuleInBatch } from './resourceController.js';

const fileMeta = (file, up) => ({
  originalName: file.originalname,
  storageProvider: 'cloudinary',
  cloudinaryPublicId: up.public_id,
  secureUrl: up.secure_url,
  format: extOf(file.originalname),
  mimeType: file.mimetype && file.mimetype !== 'application/octet-stream' ? file.mimetype : 'application/octet-stream',
  fileSize: up.bytes || file.size,
  resourceType: up.resource_type || 'raw',
  deliveryType: up.deliveryType,
});

// POST /uploads/resources  (multipart: files[] + batchId, moduleId, title?, description?, status?, type?)
export const createFileResources = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) throw new ApiError(400, 'Please choose at least one file');
  const parsed = uploadMetaSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, parsed.error.issues[0].message);
  const { batchId, moduleId, title, description, status, type } = parsed.data;
  await assertModuleInBatch(batchId, moduleId); // validated BEFORE anything is uploaded

  const created = [];
  const failed = [];
  let order = await nextOrder(Resource, { moduleId });

  for (const file of files) {
    let up;
    try {
      up = await uploadBuffer(file.buffer, { subfolder: `${batchId}/${moduleId}`, filename: file.originalname });
      const ext = extOf(file.originalname);
      const resource = await Resource.create({
        batchId,
        moduleId,
        title: files.length === 1 && title ? title : title && files.length > 1 ? `${title} - ${file.originalname}` : file.originalname.replace(/\.[^.]+$/, ''),
        description,
        status,
        type: type || (TABULAR_EXTS.includes(ext) ? 'dataset' : 'file'),
        file: fileMeta(file, up),
        order: order++,
      });
      created.push(shape(resource));
    } catch (err) {
      // no incomplete records: if the DB write failed after upload, remove the orphaned asset
      if (up) await destroyAsset({ cloudinaryPublicId: up.public_id, resourceType: 'raw', deliveryType: up.deliveryType }).catch(() => {});
      failed.push({ name: file.originalname, error: err.message || 'Upload failed' });
    }
  }
  if (!created.length) throw new ApiError(502, `Upload failed: ${failed.map((f) => `${f.name} (${f.error})`).join('; ')}`);
  res.status(201).json({ success: true, created, failed });
});

// PUT /uploads/resources/:id/file  (multipart: file)
export const replaceFile = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Please choose a file');
  const resource = await Resource.findById(req.params.id);
  if (!resource) throw new ApiError(404, 'Resource not found');
  if (resource.type === 'text') throw new ApiError(400, 'Text resources do not have files');

  if (req.file.size > 10 * 1024 * 1024) throw new ApiError(413, 'Files larger than 10 MB must use the Tigris multipart upload');
  const up = await uploadBuffer(req.file.buffer, {
    subfolder: `${resource.batchId}/${resource.moduleId}`,
    filename: req.file.originalname,
  });
  const old = resource.file?.toObject ? resource.file.toObject() : resource.file;
  try {
    resource.file = fileMeta(req.file, up);
    const ext = extOf(req.file.originalname);
    if (resource.type !== 'text') resource.type = TABULAR_EXTS.includes(ext) ? 'dataset' : resource.type === 'dataset' ? 'file' : resource.type;
    await resource.save();
  } catch (err) {
    await destroyAsset({ cloudinaryPublicId: up.public_id, resourceType: 'raw', deliveryType: up.deliveryType }).catch(() => {});
    throw err;
  }
  await destroyAsset(old).catch((e) => console.error('Old asset cleanup failed', e.message));
  res.json({ success: true, item: shape(resource) });
});
