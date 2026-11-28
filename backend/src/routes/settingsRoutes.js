import { Router } from 'express';
import { getSettings } from '../controllers/settingsController.js';
import { adminOnly } from '../middleware/auth.js';

const r = Router();
r.get('/', adminOnly, getSettings);
export default r;
