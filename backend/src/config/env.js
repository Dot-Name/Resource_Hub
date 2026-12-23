import dotenv from 'dotenv';
dotenv.config();

const num = (v, d) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Number(v) : d);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: num(process.env.PORT, 5000),
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
    folder: process.env.CLOUDINARY_FOLDER || 'resourcehub',
    // "upload" = public delivery URL (unguessable UUID names); "authenticated" = signed URLs only
    deliveryType: process.env.CLOUDINARY_DELIVERY_TYPE === 'authenticated' ? 'authenticated' : 'upload',
  },
  maxFileSizeMb: num(process.env.TIGRIS_MAX_FILE_SIZE_MB, num(process.env.MAX_FILE_SIZE_MB, 150)),
  tigris: {
    region: process.env.AWS_REGION || 'auto',
    endpoint: process.env.AWS_ENDPOINT_URL_S3,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    bucket: process.env.AWS_BUCKET_NAME || 'resource-hub',
  },
  previewMaxRows: num(process.env.PREVIEW_MAX_ROWS, 5000),
  previewMaxBytes: num(process.env.PREVIEW_MAX_FILE_MB, 20) * 1024 * 1024,
  admin: {
    username: process.env.ADMIN_USERNAME,
    password: process.env.ADMIN_PASSWORD,
  },
};

export function assertEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGODB_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (!env.cloudinary.cloudName) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!env.cloudinary.apiKey) missing.push('CLOUDINARY_API_KEY');
  if (!env.cloudinary.apiSecret) missing.push('CLOUDINARY_API_SECRET');
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}. See .env.example`);
  }
  if (env.isProd && env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }
}
