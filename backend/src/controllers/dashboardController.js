import Batch from '../models/Batch.js';
import Module from '../models/Module.js';
import Resource from '../models/Resource.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { SAFE_SELECT, shape } from '../utils/sanitize.js';

const recent = (sort) =>
  Resource.find().sort(sort).limit(5).select(`-content ${SAFE_SELECT}`).populate('batchId', 'name').populate('moduleId', 'title').lean();

export const getDashboard = asyncHandler(async (req, res) => {
  const [batches, modules, resources, files, texts, storage, recentAdded, recentUpdated, recentBatches] = await Promise.all([
    Batch.countDocuments(),
    Module.countDocuments(),
    Resource.countDocuments(),
    Resource.countDocuments({ 'file.cloudinaryPublicId': { $exists: true } }),
    Resource.countDocuments({ type: 'text' }),
    Resource.aggregate([{ $match: { file: { $exists: true } } }, { $group: { _id: null, bytes: { $sum: '$file.fileSize' } } }]),
    recent({ createdAt: -1 }),
    recent({ updatedAt: -1 }),
    Batch.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);
  res.json({
    success: true,
    stats: { batches, modules, resources, files, texts, storageBytes: storage[0]?.bytes || 0 },
    recentResources: recentAdded.map(shape),
    recentlyUpdated: recentUpdated.map(shape),
    recentBatches,
  });
});
