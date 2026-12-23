import mongoose from 'mongoose';

const tigrisUploadSchema = new mongoose.Schema({
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', required: true, index: true },
  uploadId: { type: String, required: true },
  storageKey: { type: String, required: true },
  bucket: { type: String, required: true },
  fileSize: { type: Number, required: true },
  partSize: { type: Number, required: true },
  partCount: { type: Number, required: true },
  originalName: { type: String, required: true },
  mimeType: { type: String, required: true },
  batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
  moduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', required: true },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  status: { type: String, enum: ['published', 'draft'], default: 'draft' },
  type: { type: String, enum: ['file', 'dataset'], default: 'file' },
  state: { type: String, enum: ['uploading', 'completing', 'completed', 'aborted'], default: 'uploading' },
  resourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource' },
  replaceResourceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resource' },
  expiresAt: { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), index: true },
}, { timestamps: true });

export default mongoose.model('TigrisUpload', tigrisUploadSchema);
