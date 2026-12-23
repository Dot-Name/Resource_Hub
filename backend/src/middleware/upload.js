import multer from 'multer';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { FILE_TYPES, GENERIC_MIMES, extOf } from '../utils/constants.js';

const base = {
  storage: multer.memoryStorage(), // streamed straight to Cloudinary; nothing is written to the app server disk
  // Large objects use the direct-to-Tigris multipart API and never enter Express.
  limits: { fileSize: Math.min(env.maxFileSizeMb, 10) * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    // multer decodes filenames as latin1; restore UTF-8
    file.originalname = Buffer.from(file.originalname, 'latin1').toString('utf8');
    const ext = extOf(file.originalname);
    const mimes = FILE_TYPES[ext];
    if (!mimes) return cb(new ApiError(415, `File type ".${ext || 'unknown'}" is not allowed (${file.originalname})`));
    const mime = (file.mimetype || '').toLowerCase();
    if (!mimes.includes(mime) && !GENERIC_MIMES.includes(mime)) {
      return cb(new ApiError(415, `MIME type "${mime}" does not match ".${ext}" (${file.originalname})`));
    }
    cb(null, true);
  },
};

export const uploadMany = multer(base).array('files', 10);
export const uploadOne = multer(base).single('file');
