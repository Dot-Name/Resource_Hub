import Batch from '../models/Batch.js';
import Module from '../models/Module.js';
import Resource from '../models/Resource.js';
import { destroyMany } from './cloudinaryService.js';

async function removeResources(filter) {
  const resources = await Resource.find(filter).select('file').lean();
  await destroyMany(resources.map((r) => r.file));
  await Resource.deleteMany(filter);
}

export async function deleteResourceCascade(resource) {
  await destroyMany([resource.file]);
  await Resource.deleteOne({ _id: resource._id });
}

export async function deleteModuleCascade(moduleId) {
  await removeResources({ moduleId });
  await Module.deleteOne({ _id: moduleId });
}

export async function deleteBatchCascade(batchId) {
  await removeResources({ batchId });
  await Module.deleteMany({ batchId });
  await Batch.deleteOne({ _id: batchId });
}
