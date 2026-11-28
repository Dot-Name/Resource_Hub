export const formatBytes = (b = 0) => {
  if (!b) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(b) / Math.log(1024)), u.length - 1);
  return `${(b / 1024 ** i).toFixed(i ? 1 : 0)} ${u[i]}`;
};

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
export const toInputDate = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export const extOf = (name = '') => (name.includes('.') ? name.split('.').pop().toLowerCase() : '');
export const TABULAR = ['csv', 'tsv', 'xlsx', 'xls'];
export const TEXT_PREVIEW = ['txt', 'md', 'json', 'sql', 'py', 'xml', 'ipynb'];
export const IMAGE = ['png', 'jpg', 'jpeg', 'gif', 'webp'];
