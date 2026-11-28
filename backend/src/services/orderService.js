import { ApiError } from '../utils/ApiError.js';

// Persists a drag-and-drop order. The list must contain exactly the children of the parent.
export async function applyReorder(Model, filter, ids) {
  const docs = await Model.find(filter).select('_id').lean();
  const known = new Set(docs.map((d) => String(d._id)));
  if (ids.length !== known.size || new Set(ids).size !== ids.length || ids.some((id) => !known.has(id))) {
    throw new ApiError(400, 'Reorder list must contain exactly all items of the parent');
  }
  await Model.bulkWrite(
    ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: i } } } })),
    { timestamps: false }
  );
}

export async function nextOrder(Model, filter) {
  const last = await Model.findOne(filter).sort({ order: -1 }).select('order').lean();
  return last ? last.order + 1 : 0;
}
