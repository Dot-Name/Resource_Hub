import { Layers, Pencil, Plus, Power, Search, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import BatchFormModal from '../../components/BatchFormModal';
import { Button, Card, ConfirmDialog, EmptyState, IconButton, Input, PageHeader, Select, Spinner, StatusBadge } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { formatDate } from '../../utils/format';

export default function BatchesPage() {
  const [items, setItems] = useState(null);
  const [modal, setModal] = useState({ open: false, batch: null });
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');

  const load = useCallback(() => api.get('/batches').then((r) => setItems(r.data.items)).catch((e) => toast.error(errMsgSync(e))), []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (params.get('new')) { setModal({ open: true, batch: null }); setParams({}, { replace: true }); } }, [params, setParams]);

  const toggle = async (b) => {
    const status = b.status === 'active' ? 'inactive' : 'active';
    try { await api.patch(`/batches/${b._id}/status`, { status }); toast.success(`Batch ${status === 'active' ? 'activated' : 'deactivated'}`); load(); }
    catch (e) { toast.error(errMsgSync(e)); }
  };
  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/batches/${del._id}`); toast.success('Batch deleted'); setDel(null); load(); }
    catch (e) { toast.error(errMsgSync(e)); } finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader title="Batches" subtitle="Organize your students' learning resources by batch." actions={<Button icon={Plus} onClick={() => setModal({ open: true, batch: null })}>Create batch</Button>} />
      {items && items.length > 0 && (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input aria-label="Search batches" placeholder="Search batches…" value={query} onChange={(e) => setQuery(e.target.value)} className="!pl-9" />
          </div>
          <Select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-44">
            <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
          </Select>
        </div>
      )}
      {!items ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon={Layers} title="No batches yet" text="Create your first batch to start organising resources." action={<Button icon={Plus} onClick={() => setModal({ open: true, batch: null })}>Create batch</Button>} />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {items.filter((b) => (!status || b.status === status) && (!query || `${b.name} ${b.code}`.toLowerCase().includes(query.toLowerCase()))).map((b) => (
            <Card key={b._id} className="group p-5">
              <div className="flex items-start justify-between gap-3">
                <Link to={`/admin/batches/${b._id}`} className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-rose-300">{b.code}</p>
                  <p className="mt-1 truncate text-base font-semibold text-slate-900 group-hover:text-indigo-700">{b.name}</p>
                  {b.description && <p className="mt-2 line-clamp-2 text-sm text-slate-500">{b.description}</p>}
                </Link>
                <StatusBadge status={b.status} />
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">{b.moduleCount} modules · Updated {formatDate(b.updatedAt || b.createdAt)}</p>
                <div className="flex items-center">
                  <IconButton label={b.status === 'active' ? 'Deactivate' : 'Activate'} icon={Power} onClick={() => toggle(b)} />
                  <IconButton label="Edit" icon={Pencil} onClick={() => setModal({ open: true, batch: b })} />
                  <IconButton label="Delete" icon={Trash2} danger onClick={() => setDel(b)} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <BatchFormModal open={modal.open} batch={modal.batch} onClose={() => setModal({ open: false, batch: null })} onSaved={() => { setModal({ open: false, batch: null }); load(); }} />
      <ConfirmDialog open={!!del} title="Delete batch?" loading={busy} onClose={() => setDel(null)} onConfirm={remove}
        message={`“${del?.name}” with its ${del?.moduleCount || 0} modules, all their resources and all uploaded files in Cloudinary will be permanently deleted. This cannot be undone.`} />
    </div>
  );
}
