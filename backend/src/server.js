import app from './app.js';
import { connectDB } from './config/db.js';
import { assertEnv, env } from './config/env.js';
import Admin from './models/Admin.js';
import { cleanupExpiredTigrisUploads } from './services/tigrisUploadCleanupService.js';

async function start() {
  assertEnv();
  await connectDB();
  await Admin.init(); // makes sure the unique indexes (single-admin guarantee) exist
  cleanupExpiredTigrisUploads().catch((err) => console.error('Tigris upload cleanup failed:', err.message));
  const cleanupTimer = setInterval(() => {
    cleanupExpiredTigrisUploads().catch((err) => console.error('Tigris upload cleanup failed:', err.message));
  }, 60 * 60 * 1000);
  cleanupTimer.unref();
  const admins = await Admin.countDocuments();
  if (!admins) console.warn('⚠  No admin account exists yet. Run: npm run seed');
  app.listen(env.port, () => console.log(`API listening on http://localhost:${env.port}/api/v1`));
}

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
