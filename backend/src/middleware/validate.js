import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';

export const validate = (schema) => (req, res, next) => {
  const r = schema.safeParse(req.body ?? {});
  if (!r.success) {
    return next(
      new ApiError(400, r.error.issues[0]?.message || 'Validation failed', {
        errors: r.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
      })
    );
  }
  req.body = r.data;
  next();
};

export const validateId = (...names) => (req, res, next) => {
  for (const n of names) {
    if (!mongoose.isValidObjectId(req.params[n])) return next(new ApiError(400, `Invalid ${n}`));
  }
  next();
};
