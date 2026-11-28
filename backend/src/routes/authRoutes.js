import { Router } from 'express';
import { changePassword, login, logout, me } from '../controllers/authController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { changePasswordSchema, loginSchema } from '../validators/index.js';

const r = Router();
r.post('/login', authLimiter, validate(loginSchema), login);
// These only need a valid token (they must work while the initial password change is still pending)
r.post('/logout', authenticate, requireAdmin, logout);
r.get('/me', authenticate, requireAdmin, me);
r.post('/change-password', authLimiter, authenticate, requireAdmin, validate(changePasswordSchema), changePassword);
export default r;
