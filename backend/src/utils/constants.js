import path from 'path';

// Allowed extensions and the MIME types browsers commonly send for them.
export const FILE_TYPES = {
  pdf: ['application/pdf'],
  ppt: ['application/vnd.ms-powerpoint'],
  pptx: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  doc: ['application/msword'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  xls: ['application/vnd.ms-excel'],
  xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  csv: ['text/csv', 'application/csv', 'application/vnd.ms-excel', 'text/plain'],
  tsv: ['text/tab-separated-values', 'text/plain'],
  txt: ['text/plain'],
  md: ['text/markdown', 'text/x-markdown', 'text/plain'],
  zip: ['application/zip', 'application/x-zip-compressed', 'multipart/x-zip'],
  rar: ['application/vnd.rar', 'application/x-rar-compressed', 'application/x-rar'],
  '7z': ['application/x-7z-compressed'],
  json: ['application/json', 'text/json', 'text/plain'],
  sql: ['application/sql', 'application/x-sql', 'text/x-sql', 'text/plain'],
  py: ['text/x-python', 'application/x-python-code', 'text/x-script.python', 'text/plain'],
  ipynb: ['application/json', 'application/x-ipynb+json'],
  xml: ['application/xml', 'text/xml'],
  rtf: ['application/rtf', 'text/rtf'],
  odt: ['application/vnd.oasis.opendocument.text'],
  ods: ['application/vnd.oasis.opendocument.spreadsheet'],
  odp: ['application/vnd.oasis.opendocument.presentation'],
  png: ['image/png'],
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  gif: ['image/gif'],
  webp: ['image/webp'],
};

// Browsers/OSes often send these for types they don't recognise (rar, sql, py...).
export const GENERIC_MIMES = ['application/octet-stream', 'binary/octet-stream', ''];

export const TABULAR_EXTS = ['csv', 'tsv', 'xlsx', 'xls'];

// Types the API may serve inline (preview). Everything else is download-only.
export const PREVIEW_CONTENT_TYPES = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  webp: 'image/webp',
  txt: 'text/plain; charset=utf-8',
  md: 'text/plain; charset=utf-8',
  json: 'text/plain; charset=utf-8',
  sql: 'text/plain; charset=utf-8',
  py: 'text/plain; charset=utf-8',
  xml: 'text/plain; charset=utf-8',
  ipynb: 'text/plain; charset=utf-8',
};

export const extOf = (name = '') => path.extname(name).replace('.', '').toLowerCase();
export const escapeRegex = (s = '') => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
