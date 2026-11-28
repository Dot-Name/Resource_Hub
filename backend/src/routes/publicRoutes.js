import { Router } from 'express';
import * as c from '../controllers/publicController.js';
import { optionalAuth } from '../middleware/auth.js';
import { validateId } from '../middleware/validate.js';

const r = Router();
r.get('/batches', c.listBatches);
r.get('/batches/:id', validateId('id'), c.getBatch);
r.get('/modules/:id', validateId('id'), c.getModule);
r.get('/resources/:id', validateId('id'), optionalAuth, c.getResource);
r.get('/search', c.search);
export default r;
