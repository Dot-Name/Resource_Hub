import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const view = (a) => ({ id: a._id, username: a.username, role: a.role, mustChangePassword: a.mustChangePassword, lastLogin: a.lastLogin });

export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username }).select('+passwordHash');
  const ok = admin ? await bcrypt.compare(password, admin.passwordHash) : await bcrypt.compare(password, '$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidinva');
  if (!admin || !ok) throw new ApiError(401, 'Invalid username or password');
  admin.lastLogin = new Date();
  await admin.save();
  res.json({ success: true, token: signToken(admin), admin: view(admin) });
});

export const logout = asyncHandler(async (req, res) => {
  req.admin.tokenVersion += 1; // invalidates every token issued so far
  await req.admin.save();
  res.json({ success: true, message: 'Logged out' });
});

export const me = asyncHandler(async (req, res) => res.json({ success: true, admin: view(req.admin) }));

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.findById(req.admin._id).select('+passwordHash');
  if (!(await bcrypt.compare(currentPassword, admin.passwordHash))) throw new ApiError(400, 'Current password is incorrect');
  if (currentPassword === newPassword) throw new ApiError(400, 'New password must be different from the current one');
  admin.passwordHash = await bcrypt.hash(newPassword, 12);
  admin.mustChangePassword = false;
  admin.tokenVersion += 1;
  await admin.save();
  res.json({ success: true, message: 'Password changed', token: signToken(admin), admin: view(admin) });
});
