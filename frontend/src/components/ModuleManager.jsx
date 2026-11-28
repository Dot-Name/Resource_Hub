import { FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import api, { errMsgSync } from '../services/api';
import SortableList from './SortableList';
import { Button, ConfirmDialog, EmptyState, Field, IconButton, Input, Modal, Spinner, StatusBadge, Textarea, Select } from './ui';

function ModuleModal({ open, batchId, module, onClose, onSaved }) {
  const [f, setF] = useState({ title: '', code: '', description: '', status: 'active' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (open) { setError(''); setF(module ? { title: module.title, code: module.code || '', description: module.description || '', status: module.status } : { title: '', code: '', description: '', status: 'active' }); }
  }, [open, module]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try {
      if (module) await api.put(`/modules/${module._id}`, f); else await api.post('/modules', { ...f, batchId });
      toast.success(module ? 'Module updated' : 'Module created');
      onSaved();
    } catch (err) { setError(errMsgSync(err)); } finally { setBusy(false); }
  };
  return (
    <Modal open={open} onClose={onClose} title={module ? 'Edit module' : 'Add module'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="module-form" loading={busy}>Save module</Button></>}>
      <form id="module-form" onSubmit={submit} className="space-y-4">
        <Field label="Module title" required><Input value={f.title} onChange={set('title')} placeholder="Excel" required /></Field>
        <Field label="Module code"><Input value={f.code} onChange={set('code')} placeholder="M01" /></Field>
        <Field label="Description"><Textarea value={f.description} onChange={set('description')} /></Field>
        <Field label="Status"><Select value={f.status} onChange={set('status')}><option value="active">Active</option><option value="inactive">Inactive</option></Select></Field>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}

export default function ModuleManager({ batchId, openNew, onNewHandled }) {
  const [items, setItems] = useState(null);
  const [modal, setModal] = useState({ open: false, module: null });
  const [del, setDel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => api.get('/modules', { params: { batchId } }).then((r) => setItems(r.data.items)).catch((e) => toast.error(errMsgSync(e))), [batchId]);
  useEffect(() => { setItems(null); load(); }, [load]);
  useEffect(() => { if (openNew) { setModal({ open: true, module: null }); onNewHandled?.(); } }, [openNew, onNewHandled]);

  const reorder = async (next) => {
    const prev = items;
    setItems(next);
    try { await api.put('/modules/reorder', { parentId: batchId, ids: next.map((m) => m._id) }); toast.success('Order saved'); }
    catch (e) { setItems(prev); toast.error(errMsgSync(e)); }
  };
  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/modules/${del._id}`); toast.success('Module deleted'); setDel(null); load(); }
    catch (e) { toast.error(errMsgSync(e)); } finally { setBusy(false); }
  };

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-slate-500">Drag the handle to reorder modules.</p>
        <Button size="sm" icon={Plus} onClick={() => setModal({ open: true, module: null })}>Add module</Button>
      </div>
      {!items ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon={FolderOpen} title="No modules in this batch" text="Create modules such as Excel, SQL or Power BI." action={<Button icon={Plus} onClick={() => setModal({ open: true, module: null })}>Add module</Button>} />
      ) : (
        <SortableList items={items} onReorder={reorder} renderItem={(m, handle) => (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-[#18181b] p-2 pr-3">
            {handle}
            <Link to={`/admin/modules/${m._id}`} className="min-w-0 flex-1 py-1">
              <p className="truncate font-medium hover:text-indigo-700">{m.title}</p>
              <p className="text-xs text-slate-500">{m.code && `${m.code} · `}{m.resourceCount} resource{m.resourceCount !== 1 && 's'}</p>
            </Link>
            <span className="hidden sm:block"><StatusBadge status={m.status} /></span>
            <IconButton label="Edit module" icon={Pencil} onClick={() => setModal({ open: true, module: m })} />
            <IconButton label="Delete module" icon={Trash2} danger onClick={() => setDel(m)} />
          </div>
        )} />
      )}
      <ModuleModal open={modal.open} batchId={batchId} module={modal.module} onClose={() => setModal({ open: false, module: null })} onSaved={() => { setModal({ open: false, module: null }); load(); }} />
      <ConfirmDialog open={!!del} title="Delete module?" loading={busy} onClose={() => setDel(null)} onConfirm={remove}
        message={`“${del?.title}” and all ${del?.resourceCount || 0} resources inside it (including uploaded files in Cloudinary) will be permanently deleted. This cannot be undone.`} />
    </div>
  );
}
