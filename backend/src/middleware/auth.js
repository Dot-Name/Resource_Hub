import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const tokenFrom = (req) => {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
};

async function resolveAdmin(token) {
  const payload = jwt.verify(token, env.jwtSecret);
  const admin = await Admin.findById(payload.sub);
  if (!admin || admin.tokenVersion !== payload.tv) return null;
  return admin;
}

export const authenticate = asyncHandler(async (req, res, next) => {
  const token = tokenFrom(req);
  if (!token) throw new ApiError(401, 'Authentication required');
  let admin;
  try {
    admin = await resolveAdmin(token);
  } catch {
    throw new ApiError(401, 'Session expired. Please log in again.');
  }
  if (!admin) throw new ApiError(401, 'Session expired. Please log in again.');
  req.admin = admin;
  next();
});

export const requireAdmin = (req, res, next) =>
  req.admin?.role === 'admin' ? next() : next(new ApiError(403, 'Forbidden'));

export const requirePasswordChanged = (req, res, next) =>
  req.admin.mustChangePassword
    ? next(new ApiError(403, 'You must change your initial password first', { code: 'PASSWORD_CHANGE_REQUIRED' }))
    : next();

// Every admin API uses this chain.
export const adminOnly = [authenticate, requireAdmin, requirePasswordChanged];

// Attaches req.admin when a valid token is present; never fails.
export const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = tokenFrom(req);
  if (token) {
    try {
      const admin = await resolveAdmin(token);
      if (admin && !admin.mustChangePassword) req.admin = admin;
    } catch { /* ignore */ }
  }
  next();
});

export const signToken = (admin) =>
  jwt.sign({ sub: String(admin._id), tv: admin.tokenVersion, role: admin.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
