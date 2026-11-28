// One-time admin initialisation: `npm run seed`
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import Admin from '../models/Admin.js';

async function seed() {
  if (!env.mongoUri) throw new Error('MONGODB_URI is not set');
  const { username, password } = env.admin;
  if (!username || !password) throw new Error('ADMIN_USERNAME and ADMIN_PASSWORD must be set in .env for the initial setup');

  await connectDB();
  await Admin.init();

  if ((await Admin.countDocuments()) > 0) {
    console.log('An administrator already exists. Nothing to do (only ONE admin is allowed).');
    return;
  }
  await Admin.create({
    username,
    passwordHash: await bcrypt.hash(password, 12),
    mustChangePassword: true,
  });
  console.log(`Admin "${username}" created. The password must be changed on first login.`);
  console.log('You can now remove ADMIN_PASSWORD from your .env file.');
}

seed()
  .catch((e) => { console.error('Seed failed:', e.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
