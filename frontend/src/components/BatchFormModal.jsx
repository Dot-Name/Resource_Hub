import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsgSync } from '../services/api';
import { toInputDate } from '../utils/format';
import { Button, Field, Input, Modal, Select, Textarea } from './ui';

const empty = { name: '', code: '', description: '', startDate: '', endDate: '', status: 'active' };

export default function BatchFormModal({ open, batch, onClose, onSaved }) {
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (open) {
      setError('');
      setF(batch ? { name: batch.name, code: batch.code, description: batch.description || '', startDate: toInputDate(batch.startDate), endDate: toInputDate(batch.endDate), status: batch.status } : empty);
    }
  }, [open, batch]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = { ...f, startDate: f.startDate || null, endDate: f.endDate || null };
      const { data } = batch ? await api.put(`/batches/${batch._id}`, body) : await api.post('/batches', body);
      toast.success(batch ? 'Batch updated' : 'Batch created');
      onSaved(data.item);
    } catch (err) { setError(errMsgSync(err)); } finally { setBusy(false); }
  };

  return (
    <Modal open={open} onClose={onClose} title={batch ? 'Edit batch' : 'Create batch'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button type="submit" form="batch-form" loading={busy}>Save batch</Button></>}>
      <form id="batch-form" onSubmit={submit} className="space-y-4">
        <Field label="Batch name" required><Input value={f.name} onChange={set('name')} placeholder="Data Analytics Batch 01" required /></Field>
        <Field label="Batch code" required hint="Must be unique, e.g. DA-01"><Input value={f.code} onChange={set('code')} placeholder="DA-01" required /></Field>
        <Field label="Description"><Textarea value={f.description} onChange={set('description')} /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start date"><Input type="date" value={f.startDate} onChange={set('startDate')} /></Field>
          <Field label="End date"><Input type="date" value={f.endDate} onChange={set('endDate')} /></Field>
        </div>
        <Field label="Status"><Select value={f.status} onChange={set('status')}><option value="active">Active</option><option value="inactive">Inactive</option></Select></Field>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
      </form>
    </Modal>
  );
}
