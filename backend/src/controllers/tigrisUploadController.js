import Resource from '../models/Resource.js';
import TigrisUpload from '../models/TigrisUpload.js';
import { env } from '../config/env.js';
import { nextOrder } from '../services/orderService.js';
import {
  abortMultipart, beginMultipart, completeMultipart, deleteTigrisObject,
  getObjectPrefix, getUploadedParts, headObject, makeStorageKey, signUploadParts, tigrisBucket,
  tigrisConfigured,
} from '../services/tigrisService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { FILE_TYPES, GENERIC_MIMES, TABULAR_EXTS, extOf } from '../utils/constants.js';
import { shape } from '../utils/sanitize.js';
import { uploadMetaSchema } from '../validators/index.js';
import { destroyAsset } from '../services/cloudinaryService.js';
import { assertModuleInBatch } from './resourceController.js';

const TEN_MB = 10 * 1024 * 1024;
const PART_SIZE = 10 * 1024 * 1024;
const OLE = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const ZIP = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
function signatureMatches(ext, bytes) {
  const starts = (signature) => bytes.subarray(0, signature.length).equals(signature);
  if (['doc', 'ppt', 'xls'].includes(ext)) return starts(OLE);
  if (['docx', 'pptx', 'xlsx', 'odt', 'ods', 'odp', 'zip'].includes(ext)) return starts(ZIP);
  if (ext === 'pdf') return bytes.subarray(0, 5).toString() === '%PDF-';
  if (ext === 'png') return starts(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (['jpg', 'jpeg'].includes(ext)) return starts(Buffer.from([0xff, 0xd8, 0xff]));
  if (ext === 'gif') return ['GIF87a', 'GIF89a'].includes(bytes.subarray(0, 6).toString());
  if (ext === 'webp') return bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
  if (ext === '7z') return starts(Buffer.from([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c]));
  if (ext === 'rar') return bytes.subarray(0, 4).toString() === 'Rar!';
  if (ext === 'rtf') return bytes.subarray(0, 5).toString() === '{\\rtf';
  if (['csv', 'tsv', 'txt', 'md', 'json', 'sql', 'py', 'ipynb', 'xml'].includes(ext)) return !bytes.includes(0);
  return true;
}
const validateFile = ({ name, mimeType, size }) => {
  if (!Number.isSafeInteger(size) || size <= TEN_MB || size > env.maxFileSizeMb * 1024 * 1024) {
    throw new ApiError(413, `Tigris uploads must be larger than 10 MB and no larger than ${env.maxFileSizeMb} MB`);
  }
  const ext = extOf(name);
  const allowedMimes = FILE_TYPES[ext];
  if (!allowedMimes) throw new ApiError(415, `File type ".${ext || 'unknown'}" is not allowed`);
  const normalizedMime = (mimeType || 'application/octet-stream').toLowerCase();
  if (!allowedMimes.includes(normalizedMime) && !GENERIC_MIMES.includes(normalizedMime)) {
    throw new ApiError(415, `MIME type does not match ".${ext}"`);
  }
  return normalizedMime;
};
const ownerUpload = async (req) => {
  const session = await TigrisUpload.findById(req.params.uploadId);
  if (!session || String(session.adminId) !== String(req.admin._id)) throw new ApiError(404, 'Upload not found');
  return session;
};

export const initiateTigrisUpload = asyncHandler(async (req, res) => {
  if (!tigrisConfigured()) throw new ApiError(503, 'Tigris storage is not configured on the server');
  if (req.body.resourceId && !/^[a-f\d]{24}$/i.test(String(req.body.resourceId))) throw new ApiError(400, 'Invalid resource id');
  const parsed = uploadMetaSchema.safeParse(req.body);
  if (!parsed.success) throw new ApiError(400, parsed.error.issues[0].message);
  const { batchId, moduleId, title, description, status, type } = parsed.data;
  const originalName = String(req.body.originalName || '').normalize('NFKC').replace(/[\\/\0-\x1f]/g, '_').replace(/\.\./g, '_').slice(0, 180);
  const mimeType = validateFile({ name: originalName, mimeType: String(req.body.mimeType || ''), size: Number(req.body.fileSize) });
  await assertModuleInBatch(batchId, moduleId);
  let replaceResource;
  if (req.body.resourceId) {
    replaceResource = await Resource.findById(req.body.resourceId);
    if (!replaceResource || replaceResource.type === 'text' || String(replaceResource.moduleId) !== String(moduleId)) {
      throw new ApiError(404, 'Resource not found');
    }
  }
  const partCount = Math.ceil(Number(req.body.fileSize) / PART_SIZE);
  const storageKey = makeStorageKey({ batchId, moduleId, filename: originalName });
  const bucket = tigrisBucket();
  const uploadId = await beginMultipart({ key: storageKey, contentType: mimeType });
  let session;
  try {
    session = await TigrisUpload.create({
      adminId: req.admin._id, uploadId, storageKey, bucket,
      fileSize: Number(req.body.fileSize), partSize: PART_SIZE, partCount, originalName, mimeType,
      batchId, moduleId, title, description, status, type: type || (TABULAR_EXTS.includes(extOf(originalName)) ? 'dataset' : 'file'),
      replaceResourceId: replaceResource?._id,
    });
    const urls = await signUploadParts({ key: storageKey, uploadId, partCount });
    res.status(201).json({ success: true, uploadId: String(session._id), partSize: PART_SIZE, partCount, urls });
  } catch (err) {
    await abortMultipart({ key: storageKey, uploadId }).catch(() => {});
    if (session) await TigrisUpload.updateOne({ _id: session._id }, { $set: { state: 'aborted' } }).catch(() => {});
    throw err;
  }
});

export const refreshTigrisPartUrls = asyncHandler(async (req, res) => {
  const session = await ownerUpload(req);
  if (session.expiresAt <= new Date()) throw new ApiError(410, 'Upload session expired; start a new upload');
  if (session.state !== 'uploading') throw new ApiError(409, 'Upload is no longer active');
  const urls = await signUploadParts({ key: session.storageKey, uploadId: session.uploadId, partCount: session.partCount });
  res.json({ success: true, urls, partSize: session.partSize, partCount: session.partCount });
});

export const completeTigrisUpload = asyncHandler(async (req, res) => {
  const session = await ownerUpload(req);
  if (session.state === 'completed' && session.resourceId) {
    const resource = await Resource.findById(session.resourceId);
    if (resource) return res.json({ success: true, item: shape(resource) });
    throw new ApiError(409, 'Upload was already completed');
  }
  if (session.expiresAt <= new Date()) throw new ApiError(410, 'Upload session expired; start a new upload');
  if (session.state !== 'uploading') throw new ApiError(409, 'Upload is no longer active');

  const parts = await getUploadedParts({ key: session.storageKey, uploadId: session.uploadId });
  const ordered = parts.sort((a, b) => a.PartNumber - b.PartNumber);
  if (ordered.length !== session.partCount || ordered.some((p, i) => p.PartNumber !== i + 1 || !p.ETag)) {
    throw new ApiError(400, 'Some upload parts are missing; retry the missing parts and try again');
  }
  if (ordered.some((p, i) => p.Size !== (i === ordered.length - 1 ? session.fileSize - session.partSize * i : session.partSize))) {
    throw new ApiError(400, 'Uploaded part sizes do not match the expected file size');
  }
  const claimed = await TigrisUpload.findOneAndUpdate(
    { _id: session._id, adminId: req.admin._id, state: 'uploading' },
    { $set: { state: 'completing' } },
    { new: true }
  );
  if (!claimed) throw new ApiError(409, 'Upload completion is already in progress');
  try {
    await completeMultipart({ key: session.storageKey, uploadId: session.uploadId, parts: ordered });
  } catch (err) {
    await TigrisUpload.updateOne({ _id: session._id, state: 'completing' }, { $set: { state: 'uploading' } });
    throw err;
  }
  let head;
  try {
    head = await headObject(session.storageKey);
  } catch (err) {
    await TigrisUpload.updateOne({ _id: session._id, state: 'completing' }, { $set: { state: 'aborted' } });
    throw err;
  }
  if (head.ContentLength !== session.fileSize) {
    await deleteTigrisObject({ storageKey: session.storageKey, bucket: session.bucket }).catch(() => {});
    await TigrisUpload.updateOne({ _id: session._id, state: 'completing' }, { $set: { state: 'aborted' } });
    throw new ApiError(400, 'Completed object size does not match the validated file size');
  }
  let prefix;
  try {
    prefix = await getObjectPrefix(session.storageKey, session.bucket);
  } catch (err) {
    await deleteTigrisObject({ storageKey: session.storageKey, bucket: session.bucket }).catch(() => {});
    await TigrisUpload.updateOne({ _id: session._id, state: 'completing' }, { $set: { state: 'aborted' } });
    throw err;
  }
  if (!signatureMatches(extOf(session.originalName), prefix)) {
    await deleteTigrisObject({ storageKey: session.storageKey, bucket: session.bucket }).catch(() => {});
    await TigrisUpload.updateOne({ _id: session._id, state: 'completing' }, { $set: { state: 'aborted' } });
    throw new ApiError(415, 'The file contents do not match the selected file type');
  }

  let resource;
  try {
    const existing = session.replaceResourceId ? await Resource.findById(session.replaceResourceId) : null;
    if (session.replaceResourceId && !existing) throw new ApiError(404, 'Resource not found');
    const order = existing?.order ?? await nextOrder(Resource, { moduleId: session.moduleId });
    const ext = extOf(session.originalName);
    const values = {
      batchId: session.batchId,
      moduleId: session.moduleId,
      title: session.title || session.originalName.replace(/\.[^.]+$/, ''),
      description: session.description,
      status: session.status,
      type: session.type || (TABULAR_EXTS.includes(ext) ? 'dataset' : 'file'),
      order,
      file: {
        storageProvider: 'tigris', storageKey: session.storageKey, bucket: session.bucket,
        originalName: session.originalName, format: ext, mimeType: head.ContentType || session.mimeType,
        fileSize: head.ContentLength, resourceType: 'raw',
      },
    };
    if (existing) {
      const oldFile = existing.file?.toObject ? existing.file.toObject() : existing.file;
      existing.file = values.file;
      existing.type = values.type;
      await existing.save();
      resource = existing;
      if (oldFile?.storageProvider === 'tigris') await deleteTigrisObject(oldFile).catch((err) => console.error('Old Tigris object cleanup failed', err.message));
      else if (oldFile?.cloudinaryPublicId) await destroyAsset(oldFile).catch((err) => console.error('Old Cloudinary asset cleanup failed', err.message));
    } else resource = await Resource.create(values);
  } catch (err) {
    await deleteTigrisObject({ storageKey: session.storageKey, bucket: session.bucket }).catch(() => {});
    await TigrisUpload.updateOne({ _id: session._id, state: 'completing' }, { $set: { state: 'aborted' } }).catch(() => {});
    throw err;
  }
  session.state = 'completed';
  session.resourceId = resource._id;
  await session.save();
  res.status(201).json({ success: true, item: shape(resource) });
});

export const abortTigrisUpload = asyncHandler(async (req, res) => {
  const session = await ownerUpload(req);
  if (session.state === 'uploading') {
    const claimed = await TigrisUpload.findOneAndUpdate(
      { _id: session._id, adminId: req.admin._id, state: 'uploading' },
      { $set: { state: 'aborted' } },
      { new: true }
    );
    if (!claimed) throw new ApiError(409, 'Upload completion is already in progress');
    try {
      await abortMultipart({ key: session.storageKey, uploadId: session.uploadId });
    } catch (err) {
      await TigrisUpload.updateOne({ _id: session._id, state: 'aborted' }, { $set: { state: 'uploading' } });
      throw err;
    }
  } else if (session.state !== 'aborted') {
    throw new ApiError(409, 'Upload is already completing or completed');
  }
  res.json({ success: true });
});
