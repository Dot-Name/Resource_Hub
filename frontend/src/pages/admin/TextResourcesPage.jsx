import { FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Button, Card, ConfirmDialog, EmptyState, IconButton, PageHeader, Spinner, StatusBadge } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { formatDate } from '../../utils/format';

export default function TextResourcesPage() {
  const [items, setItems] = useState(null);
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => api.get('/resources', { params: { type: 'text', limit: 200 } }).then((r) => setItems(r.data.items)).catch((e) => toast.error(errMsgSync(e))), []);
  useEffect(() => { load(); }, [load]);
  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/resources/${del._id}`); toast.success('Deleted'); setDel(null); load(); }
    catch (e) { toast.error(errMsgSync(e)); } finally { setBusy(false); }
  };
  return (
    <div>
      <PageHeader title="Text Resources" subtitle="Notes and questions written directly in the editor." actions={<Link to="/admin/resources/new?mode=text"><Button icon={Plus}>New text resource</Button></Link>} />
      {!items ? <Spinner /> : items.length === 0 ? <EmptyState icon={FileText} title="No text resources yet" action={<Link to="/admin/resources/new?mode=text"><Button icon={Plus}>New text resource</Button></Link>} /> : (
        <div className="space-y-2">
          {items.map((r) => (
            <Card key={r._id} className="flex items-center gap-3 p-3">
              <span className="rounded-lg bg-indigo-50 p-2.5 text-rose-300"><FileText className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{r.title}</p>
                <p className="truncate text-xs text-slate-500">{r.batch?.name} → {r.module?.title} · Updated {formatDate(r.updatedAt)}</p>
              </div>
              <StatusBadge status={r.status} />
              <Link to={`/admin/resources/${r._id}/edit`}><IconButton label="Edit" icon={Pencil} /></Link>
              <IconButton label="Delete" icon={Trash2} danger onClick={() => setDel(r)} />
            </Card>
          ))}
        </div>
      )}
      <ConfirmDialog open={!!del} title="Delete text resource?" loading={busy} onClose={() => setDel(null)} onConfirm={remove} message={`“${del?.title}” will be permanently deleted.`} />
    </div>
  );
}
