import { Router } from 'express';
import { downloadFile, getFileData, listFiles, previewFile } from '../controllers/fileController.js';
import { adminOnly, optionalAuth } from '../middleware/auth.js';
import { validateId } from '../middleware/validate.js';

const r = Router();
r.get('/', adminOnly, listFiles);
r.get('/:id/download', validateId('id'), optionalAuth, downloadFile);
r.get('/:id/preview', validateId('id'), optionalAuth, previewFile);
r.get('/:id/data', validateId('id'), optionalAuth, getFileData);
export default r;
