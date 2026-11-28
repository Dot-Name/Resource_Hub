import { Router } from 'express';
import * as c from '../controllers/resourceController.js';
import { adminOnly } from '../middleware/auth.js';
import { validate, validateId } from '../middleware/validate.js';
import { reorderSchema, resourceUpdateSchema, statusSchema, textResourceSchema } from '../validators/index.js';

const r = Router();
r.use(adminOnly);
r.get('/', c.listResources);
r.post('/', validate(textResourceSchema), c.createTextResource);
r.put('/reorder', validate(reorderSchema), c.reorderResources);
r.get('/:id', validateId('id'), c.getResource);
r.put('/:id', validateId('id'), validate(resourceUpdateSchema), c.updateResource);
r.patch('/:id/status', validateId('id'), validate(statusSchema), c.setResourceStatus);
r.delete('/:id', validateId('id'), c.deleteResource);
export default r;
