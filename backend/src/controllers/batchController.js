import Batch from '../models/Batch.js';
import Module from '../models/Module.js';
import { deleteBatchCascade } from '../services/cascadeService.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listBatches = asyncHandler(async (req, res) => {
  const batches = await Batch.find().sort({ createdAt: -1 }).lean();
  const counts = await Module.aggregate([{ $group: { _id: '$batchId', n: { $sum: 1 } } }]);
  const map = new Map(counts.map((c) => [String(c._id), c.n]));
  res.json({ success: true, items: batches.map((b) => ({ ...b, moduleCount: map.get(String(b._id)) || 0 })) });
});

export const getBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id).lean();
  if (!batch) throw new ApiError(404, 'Batch not found');
  res.json({ success: true, item: batch });
});

export const createBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.create(req.body);
  res.status(201).json({ success: true, item: batch });
});

export const updateBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, 'Batch not found');
  batch.set(req.body);
  await batch.save();
  res.json({ success: true, item: batch });
});

export const setBatchStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive'].includes(status)) throw new ApiError(400, 'Invalid status');
  const batch = await Batch.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!batch) throw new ApiError(404, 'Batch not found');
  res.json({ success: true, item: batch });
});

export const deleteBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) throw new ApiError(404, 'Batch not found');
  await deleteBatchCascade(batch._id);
  res.json({ success: true, message: 'Batch, its modules, resources and files were deleted' });
});
