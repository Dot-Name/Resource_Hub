import { Router } from 'express';
import * as c from '../controllers/moduleController.js';
import { adminOnly } from '../middleware/auth.js';
import { validate, validateId } from '../middleware/validate.js';
import { moduleCreateSchema, moduleUpdateSchema, reorderSchema } from '../validators/index.js';

const r = Router();
r.use(adminOnly);
r.get('/', c.listModules);
r.post('/', validate(moduleCreateSchema), c.createModule);
r.put('/reorder', validate(reorderSchema), c.reorderModules);
r.get('/:id', validateId('id'), c.getModule);
r.put('/:id', validateId('id'), validate(moduleUpdateSchema), c.updateModule);
r.delete('/:id', validateId('id'), c.deleteModule);
export default r;
