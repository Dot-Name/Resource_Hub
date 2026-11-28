import mongoose from 'mongoose';

const moduleSchema = new mongoose.Schema(
  {
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    code: { type: String, trim: true, uppercase: true, default: '', maxlength: 40 },
    description: { type: String, trim: true, default: '', maxlength: 2000 },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);
moduleSchema.index({ batchId: 1, order: 1 });

export default mongoose.model('Module', moduleSchema);
