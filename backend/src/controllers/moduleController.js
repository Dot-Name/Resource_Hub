import Batch from '../models/Batch.js';
import Module from '../models/Module.js';
import Resource from '../models/Resource.js';
import { deleteModuleCascade } from '../services/cascadeService.js';
import { applyReorder, nextOrder } from '../services/orderService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listModules = asyncHandler(async (req, res) => {
  const filter = req.query.batchId ? { batchId: req.query.batchId } : {};
  const modules = await Module.find(filter).sort({ order: 1, createdAt: 1 }).populate('batchId', 'name code').lean();
  const counts = await Resource.aggregate([{ $match: filter }, { $group: { _id: '$moduleId', n: { $sum: 1 } } }]);
  const map = new Map(counts.map((c) => [String(c._id), c.n]));
  res.json({
    success: true,
    items: modules.map((m) => ({
      ...m,
      batch: m.batchId,
      batchId: m.batchId?._id,
      resourceCount: map.get(String(m._id)) || 0,
    })),
  });
});

export const getModule = asyncHandler(async (req, res) => {
  const m = await Module.findById(req.params.id).populate('batchId', 'name code status').lean();
  if (!m) throw new ApiError(404, 'Module not found');
  res.json({ success: true, item: { ...m, batch: m.batchId, batchId: m.batchId?._id } });
});

export const createModule = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.body.batchId).select('_id');
  if (!batch) throw new ApiError(400, 'Batch does not exist');
  const order = await nextOrder(Module, { batchId: batch._id });
  const mod = await Module.create({ ...req.body, order });
  res.status(201).json({ success: true, item: mod });
});

export const updateModule = asyncHandler(async (req, res) => {
  const mod = await Module.findById(req.params.id);
  if (!mod) throw new ApiError(404, 'Module not found');
  mod.set(req.body); // batchId is not part of the update schema, so a module can't be moved by tampering
  await mod.save();
  res.json({ success: true, item: mod });
});

export const reorderModules = asyncHandler(async (req, res) => {
  await applyReorder(Module, { batchId: req.body.parentId }, req.body.ids);
  res.json({ success: true });
});

export const deleteModule = asyncHandler(async (req, res) => {
  const mod = await Module.findById(req.params.id);
  if (!mod) throw new ApiError(404, 'Module not found');
  await deleteModuleCascade(mod._id);
  res.json({ success: true, message: 'Module and its resources were deleted' });
});
