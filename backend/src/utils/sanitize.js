import sanitizeHtml from 'sanitize-html';

export const cleanHtml = (html = '') =>
  sanitizeHtml(html, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'h1', 'h2', 'u', 's', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'colgroup', 'col'],
    allowedAttributes: {
      a: ['href', 'target', 'rel'],
      th: ['colspan', 'rowspan', 'colwidth'],
      td: ['colspan', 'rowspan', 'colwidth'],
      code: ['class'],
      pre: ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: { a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer', target: '_blank' }) },
  });

// Never leak Cloudinary internals to API clients.
export const SAFE_SELECT = '-file.cloudinaryPublicId -file.secureUrl -file.deliveryType -file.storageKey -file.bucket';

export function shape(r) {
  if (!r) return r;
  const o = typeof r.toObject === 'function' ? r.toObject() : { ...r };
  if (o.file) {
    delete o.file.cloudinaryPublicId;
    delete o.file.secureUrl;
    delete o.file.deliveryType;
    delete o.file.storageKey;
    delete o.file.bucket;
  }
  const batch = o.batchId && o.batchId._id ? o.batchId : null;
  const mod = o.moduleId && o.moduleId._id ? o.moduleId : null;
  if (batch) { o.batch = batch; o.batchId = batch._id; }
  if (mod) { o.module = mod; o.moduleId = mod._id; }
  return o;
}
