import { parse as parseCsv } from 'csv-parse/sync';
import * as XLSX from 'xlsx';
import { env } from '../config/env.js';

const cache = new Map(); // tiny LRU: parsed workbooks keyed by resource id + version
const MAX_CACHE = 5;

const normalize = (rows) => {
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return rows.map((r) => Array.from({ length: width }, (_, i) => (r[i] === undefined || r[i] === null ? '' : String(r[i]))));
};

function toSheet(name, rows, truncated) {
  const norm = normalize(rows);
  const header = (norm[0] || []).map((h, i) => (h && h.trim() ? h : `Column ${i + 1}`));
  return { name, columns: header, rows: norm.slice(1), truncated };
}

export function parseTabular(buffer, ext) {
  const max = env.previewMaxRows;
  if (ext === 'csv' || ext === 'tsv') {
    const text = buffer.toString('utf8').replace(/^\uFEFF/, '');
    const records = parseCsv(text, {
      delimiter: ext === 'tsv' ? '\t' : ',',
      relax_column_count: true,
      relax_quotes: true,
      skip_empty_lines: true,
      to: max + 2,
    });
    const truncated = records.length > max + 1;
    return [toSheet('Data', truncated ? records.slice(0, max + 1) : records, truncated)];
  }
  const wb = XLSX.read(buffer, { type: 'buffer', cellDates: true, sheetRows: max + 2 });
  return wb.SheetNames.map((name) => {
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: false, defval: '', blankrows: false });
    const truncated = rows.length > max + 1;
    return toSheet(name, truncated ? rows.slice(0, max + 1) : rows, truncated);
  });
}

export async function getSheets(key, ext, loadBuffer) {
  if (cache.has(key)) {
    const v = cache.get(key);
    cache.delete(key);
    cache.set(key, v);
    return v;
  }
  const sheets = parseTabular(await loadBuffer(), ext);
  cache.set(key, sheets);
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
  return sheets;
}
