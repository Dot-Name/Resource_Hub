import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { FILE_TYPES, TABULAR_EXTS } from '../utils/constants.js';

export const getSettings = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    settings: {
      maxFileSizeMb: env.maxFileSizeMb,
      tigrisMaxFileSizeMb: env.maxFileSizeMb,
      allowedExtensions: Object.keys(FILE_TYPES),
      tabularExtensions: TABULAR_EXTS,
      previewMaxRows: env.previewMaxRows,
      sessionLength: env.jwtExpiresIn,
    },
  });
});
