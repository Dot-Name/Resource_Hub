import { randomUUID } from 'crypto';
import cloudinary from '../config/cloudinary.js';
import { env } from '../config/env.js';

const safeName = (n) => n.replace(/[^A-Za-z0-9._-]/g, '_').slice(-80);

// All educational files (pdf, docx, zip, csv...) are stored as Cloudinary "raw" assets.
// For raw assets the public_id must contain the extension.
export function uploadBuffer(buffer, { subfolder, filename }) {
  const deliveryType = env.cloudinary.deliveryType;
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'raw',
        type: deliveryType,
        public_id: `${env.cloudinary.folder}/${subfolder}/${randomUUID()}-${safeName(filename)}`,
        overwrite: false,
        use_filename: false,
        unique_filename: false,
      },
      (err, result) => (err ? reject(err) : resolve({ ...result, deliveryType }))
    );
    stream.end(buffer);
  });
}

export async function destroyAsset(file) {
  if (!file?.cloudinaryPublicId) return;
  return cloudinary.uploader.destroy(file.cloudinaryPublicId, {
    resource_type: file.resourceType || 'raw',
    type: file.deliveryType || 'upload',
    invalidate: true,
  });
}

export async function destroyMany(files) {
  const results = await Promise.allSettled(files.filter(Boolean).map(destroyAsset));
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.error('Cloudinary cleanup failed for', files[i]?.cloudinaryPublicId, r.reason?.message);
  });
}

export function getDeliveryUrl(file) {
  if (file.deliveryType === 'authenticated') {
    return cloudinary.url(file.cloudinaryPublicId, {
      resource_type: file.resourceType || 'raw',
      type: 'authenticated',
      sign_url: true,
      secure: true,
    });
  }
  return file.secureUrl;
}

export async function fetchFromCloudinary(file) {
  const res = await fetch(getDeliveryUrl(file));
  if (!res.ok) {
    const err = new Error(`Could not retrieve file from storage (${res.status})`);
    err.status = 502;
    throw err;
  }
  return res;
}

export async function fetchBuffer(file) {
  const res = await fetchFromCloudinary(file);
  return Buffer.from(await res.arrayBuffer());
}
