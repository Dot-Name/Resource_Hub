import { Router } from 'express';
import { getDashboard } from '../controllers/dashboardController.js';
import { adminOnly } from '../middleware/auth.js';

const r = Router();
r.get('/', adminOnly, getDashboard);
export default r;
