import { Router } from 'express';
import { createFileResources, replaceFile } from '../controllers/uploadController.js';
import { adminOnly } from '../middleware/auth.js';
import { uploadMany, uploadOne } from '../middleware/upload.js';
import { validateId } from '../middleware/validate.js';

const r = Router();
// auth runs BEFORE multer so unauthenticated requests never get to upload anything
r.post('/resources', adminOnly, uploadMany, createFileResources);
r.put('/resources/:id/file', adminOnly, validateId('id'), uploadOne, replaceFile);
export default r;
