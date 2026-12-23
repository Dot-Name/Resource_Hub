import { randomUUID } from 'crypto';
import {
  AbortMultipartUploadCommand,
  CompleteMultipartUploadCommand,
  CreateMultipartUploadCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListPartsCommand,
  S3Client,
  UploadPartCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env.js';

const client = new S3Client({
  region: env.tigris.region,
  endpoint: env.tigris.endpoint,
  credentials: { accessKeyId: env.tigris.accessKeyId, secretAccessKey: env.tigris.secretAccessKey },
});

export const tigrisConfigured = () => Boolean(
  env.tigris.endpoint && env.tigris.accessKeyId && env.tigris.secretAccessKey && env.tigris.bucket
);
export const tigrisBucket = () => env.tigris.bucket;

const safeFilename = (name) => name.normalize('NFKC').replace(/[\\/\0-\x1f]/g, '_').replace(/\.\./g, '_').slice(0, 180);
export const makeStorageKey = ({ batchId, moduleId, filename }) =>
  `resources/${batchId}/${moduleId}/${randomUUID()}-${safeFilename(filename)}`;

export async function beginMultipart({ key, contentType }) {
  const result = await client.send(new CreateMultipartUploadCommand({
    Bucket: env.tigris.bucket, Key: key, ContentType: contentType,
  }));
  return result.UploadId;
}

export async function signUploadParts({ key, uploadId, partCount }) {
  const urls = await Promise.all(Array.from({ length: partCount }, (_, i) => getSignedUrl(
    client,
    new UploadPartCommand({ Bucket: env.tigris.bucket, Key: key, UploadId: uploadId, PartNumber: i + 1 }),
    { expiresIn: 900 }
  )));
  return urls;
}

export async function getUploadedParts({ key, uploadId }) {
  const parts = [];
  let PartNumberMarker;
  do {
    const page = await client.send(new ListPartsCommand({
      Bucket: env.tigris.bucket, Key: key, UploadId: uploadId, PartNumberMarker,
    }));
    parts.push(...(page.Parts || []));
    if (!page.IsTruncated) break;
    PartNumberMarker = page.NextPartNumberMarker;
  } while (PartNumberMarker);
  return parts;
}

export async function completeMultipart({ key, uploadId, parts }) {
  return client.send(new CompleteMultipartUploadCommand({
    Bucket: env.tigris.bucket, Key: key, UploadId: uploadId,
    MultipartUpload: { Parts: parts.map(({ PartNumber, ETag }) => ({ PartNumber, ETag })) },
  }));
}

export async function abortMultipart({ key, uploadId }) {
  return client.send(new AbortMultipartUploadCommand({ Bucket: env.tigris.bucket, Key: key, UploadId: uploadId }));
}

export async function headObject(key) {
  return client.send(new HeadObjectCommand({ Bucket: env.tigris.bucket, Key: key }));
}

export async function deleteTigrisObject(file) {
  if (file?.storageKey) await client.send(new DeleteObjectCommand({ Bucket: file.bucket || env.tigris.bucket, Key: file.storageKey }));
}

export async function signDownload(file, filename) {
  return getSignedUrl(client, new GetObjectCommand({
    Bucket: file.bucket || env.tigris.bucket,
    Key: file.storageKey,
    ResponseContentDisposition: `attachment; filename="${safeFilename(filename)}"`,
    ResponseContentType: file.mimeType || 'application/octet-stream',
  }), { expiresIn: 300 });
}

export async function getTigrisObject(file) {
  return client.send(new GetObjectCommand({ Bucket: file.bucket || env.tigris.bucket, Key: file.storageKey }));
}

export async function getObjectPrefix(key, bucket = env.tigris.bucket) {
  const result = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key, Range: 'bytes=0-511' }));
  return Buffer.from(await result.Body.transformToByteArray());
}
