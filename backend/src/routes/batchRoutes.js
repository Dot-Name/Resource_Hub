import { Router } from 'express';
import * as c from '../controllers/batchController.js';
import { adminOnly } from '../middleware/auth.js';
import { validate, validateId } from '../middleware/validate.js';
import { batchSchema, statusSchema } from '../validators/index.js';

const r = Router();
r.use(adminOnly);
r.get('/', c.listBatches);
r.post('/', validate(batchSchema), c.createBatch);
r.get('/:id', validateId('id'), c.getBatch);
r.put('/:id', validateId('id'), validate(batchSchema), c.updateBatch);
r.patch('/:id/status', validateId('id'), validate(statusSchema), c.setBatchStatus);
r.delete('/:id', validateId('id'), c.deleteBatch);
export default r;
