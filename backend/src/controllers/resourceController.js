import Module from '../models/Module.js';
import Resource from '../models/Resource.js';
import { deleteResourceCascade } from '../services/cascadeService.js';
import { applyReorder, nextOrder } from '../services/orderService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex } from '../utils/constants.js';
import { cleanHtml, SAFE_SELECT, shape } from '../utils/sanitize.js';

const SORTS = { order: { order: 1, createdAt: 1 }, '-createdAt': { createdAt: -1 }, '-updatedAt': { updatedAt: -1 }, title: { title: 1 } };

// Never trust client-supplied ids: the module must really belong to the batch.
export async function assertModuleInBatch(batchId, moduleId) {
  const mod = await Module.findOne({ _id: moduleId, batchId }).select('_id');
  if (!mod) throw new ApiError(400, 'Module does not belong to the selected batch');
  return mod;
}

export const listResources = asyncHandler(async (req, res) => {
  const { batchId, moduleId, type, status, q, sort = moduleId ? 'order' : '-createdAt' } = req.query;
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(500, Math.max(1, parseInt(req.query.limit) || 50));
  const filter = {};
  if (batchId) filter.batchId = batchId;
  if (moduleId) filter.moduleId = moduleId;
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (q) filter.title = { $regex: escapeRegex(String(q)), $options: 'i' };

  const [items, total] = await Promise.all([
    Resource.find(filter).sort(SORTS[sort] || SORTS['-createdAt']).skip((page - 1) * limit).limit(limit)
      .select(`-content ${SAFE_SELECT}`).populate('batchId', 'name code').populate('moduleId', 'title').lean(),
    Resource.countDocuments(filter),
  ]);
  res.json({ success: true, items: items.map(shape), total, page, pages: Math.ceil(total / limit) || 1 });
});

export const getResource = asyncHandler(async (req, res) => {
  const r = await Resource.findById(req.params.id).select(SAFE_SELECT).populate('batchId', 'name code').populate('moduleId', 'title');
  if (!r) throw new ApiError(404, 'Resource not found');
  res.json({ success: true, item: shape(r) });
});

export const createTextResource = asyncHandler(async (req, res) => {
  const { batchId, moduleId, content, ...rest } = req.body;
  await assertModuleInBatch(batchId, moduleId);
  const order = await nextOrder(Resource, { moduleId });
  const r = await Resource.create({ ...rest, batchId, moduleId, type: 'text', content: cleanHtml(content), order });
  res.status(201).json({ success: true, item: shape(r) });
});

export const updateResource = asyncHandler(async (req, res) => {
  const r = await Resource.findById(req.params.id);
  if (!r) throw new ApiError(404, 'Resource not found');
  const { title, description, status, content } = req.body;
  r.title = title;
  r.description = description;
  if (status) r.status = status;
  if (r.type === 'text' && content !== undefined) r.content = cleanHtml(content);
  await r.save();
  res.json({ success: true, item: shape(r) });
});

export const setResourceStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['published', 'draft'].includes(status)) throw new ApiError(400, 'Invalid status');
  const r = await Resource.findByIdAndUpdate(req.params.id, { status }, { new: true }).select(SAFE_SELECT);
  if (!r) throw new ApiError(404, 'Resource not found');
  res.json({ success: true, item: shape(r) });
});

export const reorderResources = asyncHandler(async (req, res) => {
  await applyReorder(Resource, { moduleId: req.body.parentId }, req.body.ids);
  res.json({ success: true });
});

export const deleteResource = asyncHandler(async (req, res) => {
  const r = await Resource.findById(req.params.id);
  if (!r) throw new ApiError(404, 'Resource not found');
  await deleteResourceCascade(r);
  res.json({ success: true, message: 'Resource deleted' });
});
