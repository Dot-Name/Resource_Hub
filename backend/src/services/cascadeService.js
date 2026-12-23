import Batch from '../models/Batch.js';
import Module from '../models/Module.js';
import Resource from '../models/Resource.js';
import { destroyAsset } from './cloudinaryService.js';
import { deleteTigrisObject } from './tigrisService.js';

async function deleteStoredFile(file) {
  if (!file) return;
  if (file.storageProvider === 'tigris' || (!file.storageProvider && file.storageKey)) return deleteTigrisObject(file);
  return destroyAsset(file);
}

async function removeResources(filter) {
  const resources = await Resource.find(filter).select('file').lean();
  for (const r of resources) await deleteStoredFile(r.file);
  await Resource.deleteMany(filter);
}

export async function deleteResourceCascade(resource) {
  await deleteStoredFile(resource.file);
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
