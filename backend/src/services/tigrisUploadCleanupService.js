import TigrisUpload from '../models/TigrisUpload.js';
import { abortMultipart, tigrisConfigured } from './tigrisService.js';

export async function cleanupExpiredTigrisUploads() {
  if (!tigrisConfigured()) return;
  const expired = await TigrisUpload.find({ state: 'uploading', expiresAt: { $lte: new Date() } }).limit(100);
  for (const session of expired) {
    try {
      await abortMultipart({ key: session.storageKey, uploadId: session.uploadId });
      await TigrisUpload.updateOne({ _id: session._id, state: 'uploading' }, { $set: { state: 'aborted' } });
    } catch (err) {
      console.error('Expired Tigris multipart cleanup failed:', err.message);
    }
  }
}
