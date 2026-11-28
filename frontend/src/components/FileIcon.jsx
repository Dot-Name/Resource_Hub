import { File, FileArchive, FileCode, FileImage, FileSpreadsheet, FileText, Presentation, Table2 } from 'lucide-react';
import { extOf } from '../utils/format';

export function iconFor(resource) {
  if (resource.type === 'text') return FileText;
  const ext = resource.file?.format || extOf(resource.file?.originalName);
  if (['csv', 'tsv'].includes(ext)) return Table2;
  if (['xls', 'xlsx', 'ods'].includes(ext)) return FileSpreadsheet;
  if (['ppt', 'pptx', 'odp'].includes(ext)) return Presentation;
  if (['zip', 'rar', '7z'].includes(ext)) return FileArchive;
  if (['sql', 'py', 'json', 'ipynb', 'xml'].includes(ext)) return FileCode;
  if (['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return FileImage;
  if (['pdf', 'doc', 'docx', 'txt', 'md', 'rtf', 'odt'].includes(ext)) return FileText;
  return File;
}

export default function FileIcon({ resource, className = 'h-5 w-5' }) {
  const Icon = iconFor(resource);
  return <Icon className={className} />;
}

export const typeLabel = (r) => (r.type === 'text' ? 'Text' : (r.file?.format || '').toUpperCase() || (r.type === 'dataset' ? 'Dataset' : 'File'));
