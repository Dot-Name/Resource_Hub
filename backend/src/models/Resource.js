import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    storageProvider: { type: String, enum: ['cloudinary', 'tigris'], default: 'cloudinary' },
    cloudinaryPublicId: { type: String },
    secureUrl: { type: String },
    storageKey: { type: String },
    bucket: { type: String },
    format: { type: String, default: '' },
    mimeType: { type: String, default: 'application/octet-stream' },
    fileSize: { type: Number, default: 0 },
    resourceType: { type: String, default: 'raw' },
    deliveryType: { type: String, enum: ['upload', 'authenticated'], default: 'upload' },
  },
  { _id: false }
);

const resourceSchema = new mongoose.Schema(
  {
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true, index: true },
    moduleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Module', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, default: '', maxlength: 3000 },
    type: { type: String, enum: ['file', 'text', 'dataset'], required: true, index: true },
    content: { type: String, default: '' }, // sanitized HTML for text resources
    file: { type: fileSchema, default: undefined },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['published', 'draft'], default: 'draft', index: true },
  },
  { timestamps: true }
);
resourceSchema.index({ moduleId: 1, order: 1 });
resourceSchema.index({ title: 'text', description: 'text' });

export default mongoose.model('Resource', resourceSchema);
