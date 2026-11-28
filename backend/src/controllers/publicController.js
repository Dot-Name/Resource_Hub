import Batch from '../models/Batch.js';
import Module from '../models/Module.js';
import Resource from '../models/Resource.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex } from '../utils/constants.js';
import { SAFE_SELECT, shape } from '../utils/sanitize.js';

const countBy = async (Model, match, key) => {
  const rows = await Model.aggregate([{ $match: match }, { $group: { _id: `$${key}`, n: { $sum: 1 } } }]);
  return new Map(rows.map((r) => [String(r._id), r.n]));
};

export const listBatches = asyncHandler(async (req, res) => {
  const batches = await Batch.find({ status: 'active' }).sort({ createdAt: -1 }).lean();
  const counts = await countBy(Module, { status: 'active' }, 'batchId');
  res.json({ success: true, items: batches.map((b) => ({ ...b, moduleCount: counts.get(String(b._id)) || 0 })) });
});

export const getBatch = asyncHandler(async (req, res) => {
  const batch = await Batch.findOne({ _id: req.params.id, status: 'active' }).lean();
  if (!batch) throw new ApiError(404, 'Batch not found');
  const modules = await Module.find({ batchId: batch._id, status: 'active' }).sort({ order: 1 }).lean();
  const counts = await countBy(Resource, { batchId: batch._id, status: 'published' }, 'moduleId');
  res.json({
    success: true,
    batch,
    modules: modules.map((m) => ({ ...m, resourceCount: counts.get(String(m._id)) || 0 })),
  });
});

export const getModule = asyncHandler(async (req, res) => {
  const mod = await Module.findOne({ _id: req.params.id, status: 'active' }).lean();
  const batch = mod && (await Batch.findOne({ _id: mod.batchId, status: 'active' }).select('name code').lean());
  if (!mod || !batch) throw new ApiError(404, 'Module not found');
  const resources = await Resource.find({ moduleId: mod._id, status: 'published' })
    .sort({ order: 1 }).select(`-content ${SAFE_SELECT}`).lean();
  res.json({ success: true, batch, module: mod, resources: resources.map(shape) });
});

export const getResource = asyncHandler(async (req, res) => {
  const r = await Resource.findById(req.params.id).select(SAFE_SELECT).populate('batchId', 'name status').populate('moduleId', 'title status');
  if (!r) throw new ApiError(404, 'Resource not found');
  const visible = r.status === 'published' && r.batchId?.status === 'active' && r.moduleId?.status === 'active';
  if (!visible && !req.admin) throw new ApiError(404, 'Resource not found');
  // previous / next siblings for easy navigation
  const siblings = await Resource.find({ moduleId: r.moduleId._id, ...(req.admin ? {} : { status: 'published' }) })
    .sort({ order: 1 }).select('_id title').lean();
  const i = siblings.findIndex((s) => String(s._id) === String(r._id));
  res.json({ success: true, item: shape(r), prev: siblings[i - 1] || null, next: siblings[i + 1] || null });
});

export const search = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json({ success: true, items: [] });
  const rx = { $regex: escapeRegex(q), $options: 'i' };
  const [batches, modules] = await Promise.all([Batch.find({ status: 'active' }).select('_id').lean(), Module.find({ status: 'active' }).select('_id').lean()]);
  const items = await Resource.find({
    status: 'published',
    batchId: { $in: batches.map((b) => b._id) },
    moduleId: { $in: modules.map((m) => m._id) },
    $or: [{ title: rx }, { description: rx }],
  })
    .limit(30).select(`-content ${SAFE_SELECT}`).populate('batchId', 'name').populate('moduleId', 'title').lean();
  res.json({ success: true, items: items.map(shape) });
});
