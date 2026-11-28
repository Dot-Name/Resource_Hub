import { BookOpen, Download, Eye, EyeOff, Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api, { errMsgSync } from '../services/api';
import { downloadResource } from '../utils/download';
import { formatBytes } from '../utils/format';
import FileIcon, { typeLabel } from './FileIcon';
import SortableList from './SortableList';
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, Spinner, StatusBadge } from './ui';

export default function ResourceManager({ batchId, moduleId }) {
  const [items, setItems] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api.get('/resources', { params: { moduleId, limit: 500, sort: 'order' } }).then((r) => setItems(r.data.items)).catch((e) => toast.error(errMsgSync(e))), [moduleId]);
  useEffect(() => { setItems(null); load(); }, [load]);

  const newLink = (mode) => `/admin/resources/new?batchId=${batchId}&moduleId=${moduleId}${mode ? `&mode=${mode}` : ''}`;

  const reorder = async (next) => {
    const prev = items;
    setItems(next);
    try { await api.put('/resources/reorder', { parentId: moduleId, ids: next.map((r) => r._id) }); toast.success('Order saved'); }
    catch (e) { setItems(prev); toast.error(errMsgSync(e)); }
  };
  const toggle = async (r) => {
    const status = r.status === 'published' ? 'draft' : 'published';
    try { await api.patch(`/resources/${r._id}/status`, { status }); setItems((l) => l.map((x) => (x._id === r._id ? { ...x, status } : x))); toast.success(status === 'published' ? 'Published' : 'Moved to draft'); }
    catch (e) { toast.error(errMsgSync(e)); }
  };
  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/resources/${del._id}`); toast.success('Resource deleted'); setDel(null); load(); }
    catch (e) { toast.error(errMsgSync(e)); } finally { setBusy(false); }
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">Drag the handle to set the order students see.</p>
        <div className="flex gap-2">
          <Link to={newLink('file')}><Button size="sm" variant="secondary" icon={Upload}>Upload file</Button></Link>
          <Link to={newLink('text')}><Button size="sm" icon={Plus}>Text resource</Button></Link>
        </div>
      </div>
      {!items ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon={BookOpen} title="No resources in this module" text="Upload files or write a text resource." action={<Link to={newLink()}><Button icon={Plus}>Add resource</Button></Link>} />
      ) : (
        <SortableList items={items} onReorder={reorder} renderItem={(r, handle) => (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#18181b] p-2 pr-3">
            {handle}
            <span className="hidden rounded-lg bg-indigo-50 p-2 text-rose-300 sm:block"><FileIcon resource={r} /></span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{r.title}</p>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500"><Badge color="indigo">{typeLabel(r)}</Badge>{r.file && formatBytes(r.file.fileSize)}<span className="sm:hidden"><StatusBadge status={r.status} /></span></p>
            </div>
            <span className="hidden sm:block"><StatusBadge status={r.status} /></span>
            <Link to={`/resources/${r._id}`} target="_blank"><IconButton label="Preview" icon={Eye} /></Link>
            {r.file && <IconButton label="Download" icon={Download} onClick={() => downloadResource(r)} />}
            <IconButton label={r.status === 'published' ? 'Unpublish' : 'Publish'} icon={r.status === 'published' ? EyeOff : Eye} onClick={() => toggle(r)} />
            <Link to={`/admin/resources/${r._id}/edit`}><IconButton label="Edit" icon={Pencil} /></Link>
            <IconButton label="Delete" icon={Trash2} danger onClick={() => setDel(r)} />
          </div>
        )} />
      )}
      <ConfirmDialog open={!!del} title="Delete resource?" loading={busy} onClose={() => setDel(null)} onConfirm={remove}
        message={`“${del?.title}” will be permanently deleted${del?.file ? ' and its file removed from Cloudinary' : ''}. This cannot be undone.`} />
    </div>
  );
}
