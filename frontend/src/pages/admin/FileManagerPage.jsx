import { ChevronLeft, ChevronRight, Download, Files, Pencil, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import FileIcon from '../../components/FileIcon';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, Input, PageHeader, Spinner, StatusBadge } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { downloadResource } from '../../utils/download';
import { formatBytes, formatDate } from '../../utils/format';

export default function FileManagerPage() {
  const [data, setData] = useState(null);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api.get('/files', { params: { q, page, limit: 15 } }).then((r) => setData(r.data)).catch((e) => toast.error(errMsgSync(e))), [q, page]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/resources/${del._id}`); toast.success('File deleted'); setDel(null); load(); }
    catch (e) { toast.error(errMsgSync(e)); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="File Manager" subtitle="Every file uploaded to Cloudinary, across all batches." />
      <div className="relative mb-4 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input aria-label="Search files" className="!pl-9" placeholder="Search by title or file name…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      </div>
      {!data ? <Spinner /> : data.items.length === 0 ? <EmptyState icon={Files} title="No files found" /> : (
        <>
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-[#18181b]">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr><th className="px-4 py-3">File</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Size</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Added</th><th className="px-4 py-3" /></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((r) => (
                  <tr key={r._id}>
                    <td className="px-4 py-3"><div className="flex items-center gap-2"><FileIcon resource={r} className="h-4 w-4 shrink-0 text-rose-300" /><div className="min-w-0"><p className="max-w-[16rem] truncate font-medium">{r.title}</p><p className="max-w-[16rem] truncate text-xs text-slate-500">{r.file.originalName}</p></div></div></td>
                    <td className="px-4 py-3 text-xs text-slate-600">{r.batch?.name}<br />→ {r.module?.title}</td>
                    <td className="whitespace-nowrap px-4 py-3">{formatBytes(r.file.fileSize)} <Badge>{(r.file.format || '').toUpperCase()}</Badge></td>
                    <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{formatDate(r.createdAt)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <IconButton label="Download" icon={Download} onClick={() => downloadResource(r)} />
                      <Link to={`/admin/resources/${r._id}/edit`}><IconButton label="Edit / replace" icon={Pencil} /></Link>
                      <IconButton label="Delete" icon={Trash2} danger onClick={() => setDel(r)} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-center justify-between text-sm text-slate-600">
            <span>{data.total} file{data.total !== 1 && 's'}</span>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="secondary" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft className="h-4 w-4" /></Button>
              <span>Page {data.page} of {data.pages}</span>
              <Button size="sm" variant="secondary" aria-label="Next page" disabled={page >= data.pages} onClick={() => setPage(page + 1)}><ChevronRight className="h-4 w-4" /></Button>
            </div>
          </div>
        </>
      )}
      <ConfirmDialog open={!!del} title="Delete file?" loading={busy} onClose={() => setDel(null)} onConfirm={remove}
        message={`“${del?.title}” and its file (${del?.file?.originalName}) will be permanently deleted from the platform and Cloudinary.`} />
    </div>
  );
}
