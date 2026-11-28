import { ChevronLeft, ChevronRight, ClipboardCopy, Download } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { copyText, toTSV } from '../utils/clipboard';
import { Button, Select, Spinner } from './ui';

export default function DatasetViewer({ resourceId, onDownload }) {
  const [sheet, setSheet] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(100);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selRows, setSelRows] = useState(new Map()); // absolute row index -> row values (works across pages)
  const [range, setRange] = useState(null); // {r1,c1,r2,c2} within the current page
  const dragging = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api.get(`/files/${resourceId}/data`, { params: { sheet, page, limit } })
      .then((r) => !cancelled && setData(r.data))
      .catch(async (e) => !cancelled && setError(await errMsg(e)))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [resourceId, sheet, page, limit]);

  useEffect(() => {
    const up = () => { dragging.current = false; };
    window.addEventListener('mouseup', up);
    return () => window.removeEventListener('mouseup', up);
  }, []);

  const switchSheet = (i) => { setSheet(i); setPage(1); setSelRows(new Map()); setRange(null); };

  const copyAll = async () => {
    const t = toast.loading('Preparing data…');
    try {
      const r = await api.get(`/files/${resourceId}/data`, { params: { sheet, all: true } });
      const ok = await copyText(toTSV([r.data.columns, ...r.data.rows]));
      if (!ok) throw new Error('Clipboard is not available');
      toast.success(`Copied ${r.data.rows.length.toLocaleString()} rows${r.data.truncated ? ` (preview limit ${r.data.maxRows.toLocaleString()} rows)` : ''}. Paste into Excel or Google Sheets.`, { id: t });
    } catch (e) {
      toast.error(await errMsg(e), { id: t });
    }
  };

  const copySelectedRows = async () => {
    const rows = [...selRows.entries()].sort((a, b) => a[0] - b[0]).map(([, v]) => v);
    if (!(await copyText(toTSV([data.columns, ...rows])))) return toast.error('Copy failed');
    toast.success(`Copied ${rows.length} selected row${rows.length > 1 ? 's' : ''}`);
  };

  const cellBox = range && {
    r1: Math.min(range.r1, range.r2), r2: Math.max(range.r1, range.r2),
    c1: Math.min(range.c1, range.c2), c2: Math.max(range.c1, range.c2),
  };
  const inRange = (r, c) => cellBox && r >= cellBox.r1 && r <= cellBox.r2 && c >= cellBox.c1 && c <= cellBox.c2;

  const copyCells = useCallback(async () => {
    if (!cellBox || !data) return;
    const rows = data.rows.slice(cellBox.r1, cellBox.r2 + 1).map((r) => r.slice(cellBox.c1, cellBox.c2 + 1));
    if (!(await copyText(toTSV(rows)))) return toast.error('Copy failed');
    toast.success(`Copied ${rows.length} × ${rows[0]?.length || 0} cells`);
  }, [cellBox, data]);

  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && cellBox) { e.preventDefault(); copyCells(); }
  };

  if (error) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-800">
        <p className="font-medium">Preview unavailable</p>
        <p className="mt-1">{error}</p>
        {onDownload && <Button className="mt-3" variant="secondary" size="sm" icon={Download} onClick={onDownload}>Download original file</Button>}
      </div>
    );
  }
  if (!data) return <Spinner label="Loading data…" />;

  const offset = (data.page - 1) * data.limit;
  const pages = Math.max(1, Math.ceil(data.totalRows / data.limit));
  const pageAllSelected = data.rows.length > 0 && data.rows.every((_, i) => selRows.has(offset + i));
  const toggleRow = (i) => setSelRows((m) => { const n = new Map(m); n.has(offset + i) ? n.delete(offset + i) : n.set(offset + i, data.rows[i]); return n; });
  const togglePage = () => setSelRows((m) => { const n = new Map(m); data.rows.forEach((r, i) => (pageAllSelected ? n.delete(offset + i) : n.set(offset + i, r))); return n; });

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button size="sm" icon={ClipboardCopy} onClick={copyAll}>Copy All Data</Button>
        <Button size="sm" variant="secondary" icon={ClipboardCopy} disabled={!selRows.size} onClick={copySelectedRows}>Copy Selected Rows{selRows.size ? ` (${selRows.size})` : ''}</Button>
        <Button size="sm" variant="secondary" icon={ClipboardCopy} disabled={!cellBox} onClick={copyCells}>Copy Selected Cells</Button>
        {onDownload && <Button size="sm" variant="secondary" icon={Download} onClick={onDownload}>Download original</Button>}
      </div>

      {data.sheets.length > 1 && (
        <div className="mb-3 flex gap-1 overflow-x-auto border-b border-slate-200" role="tablist">
          {data.sheets.map((s, i) => (
            <button key={s.name + i} role="tab" aria-selected={i === data.activeSheet} onClick={() => switchSheet(i)}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium ${i === data.activeSheet ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
              {s.name} <span className="text-xs text-slate-400">({s.rowCount.toLocaleString()})</span>
            </button>
          ))}
        </div>
      )}

      <div className={`relative rounded-xl border border-slate-200 ${loading ? 'opacity-60' : ''}`}>
        <div className="max-h-[65vh] overflow-auto outline-none" tabIndex={0} onKeyDown={onKeyDown}>
          <table className="w-full select-none border-collapse text-sm">
            <thead className="sticky top-0 z-10 bg-slate-100">
              <tr>
                <th className="w-10 border-b border-r border-slate-200 px-2 py-2"><input type="checkbox" aria-label="Select all rows on this page" checked={pageAllSelected} onChange={togglePage} /></th>
                <th className="w-12 border-b border-r border-slate-200 px-2 py-2 text-right text-xs font-medium text-slate-400">#</th>
                {data.columns.map((c, i) => <th key={i} className="whitespace-nowrap border-b border-r border-slate-200 px-3 py-2 text-left font-semibold text-slate-700">{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, r) => (
                <tr key={r} className={selRows.has(offset + r) ? 'bg-indigo-50' : r % 2 ? 'bg-slate-50/50' : ''}>
                  <td className="border-b border-r border-slate-100 px-2 py-1.5"><input type="checkbox" aria-label={`Select row ${offset + r + 1}`} checked={selRows.has(offset + r)} onChange={() => toggleRow(r)} /></td>
                  <td className="border-b border-r border-slate-100 px-2 py-1.5 text-right text-xs text-slate-400">{offset + r + 1}</td>
                  {row.map((v, c) => (
                    <td key={c}
                      onMouseDown={(e) => { if (e.shiftKey && range) setRange({ ...range, r2: r, c2: c }); else { dragging.current = true; setRange({ r1: r, c1: c, r2: r, c2: c }); } }}
                      onMouseEnter={() => dragging.current && setRange((x) => x && { ...x, r2: r, c2: c })}
                      className={`cursor-cell whitespace-nowrap border-b border-r border-slate-100 px-3 py-1.5 ${inRange(r, c) ? 'data-cell-selected' : ''}`}>{v}</td>
                  ))}
                </tr>
              ))}
              {!data.rows.length && <tr><td colSpan={data.columns.length + 2} className="px-3 py-8 text-center text-slate-400">This sheet has no data rows.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
        <span>
          {data.totalRows.toLocaleString()} rows × {data.columns.length} columns
          {data.truncated && <span className="text-amber-700"> · preview limited to first {data.maxRows.toLocaleString()} rows — download the original for the full file</span>}
        </span>
        <div className="flex items-center gap-2">
          <Select aria-label="Rows per page" value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); setSelRows(new Map()); setRange(null); }} className="!w-auto !py-1">
            {[50, 100, 200, 500].map((n) => <option key={n} value={n}>{n} / page</option>)}
          </Select>
          <Button size="sm" variant="secondary" aria-label="Previous page" disabled={page <= 1} onClick={() => { setPage(page - 1); setRange(null); }}><ChevronLeft className="h-4 w-4" /></Button>
          <span>Page {page} of {pages}</span>
          <Button size="sm" variant="secondary" aria-label="Next page" disabled={page >= pages} onClick={() => { setPage(page + 1); setRange(null); }}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-400">Tip: click and drag (or Shift+click) across cells, then press Ctrl/⌘+C. Copied data is tab-separated and pastes directly into Excel or Google Sheets.</p>
    </div>
  );
}
