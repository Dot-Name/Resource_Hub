import { useEffect, useState } from 'react';
import api from '../services/api';
import { Select } from './ui';

// Batch + Module cascading dropdowns used by several admin pages.
export default function BatchModuleSelect({ batchId, moduleId, onChange, needModule = true, disabled }) {
  const [batches, setBatches] = useState([]);
  const [modules, setModules] = useState([]);
  useEffect(() => { api.get('/batches').then((r) => setBatches(r.data.items)); }, []);
  useEffect(() => {
    if (!batchId) return setModules([]);
    api.get('/modules', { params: { batchId } }).then((r) => setModules(r.data.items));
  }, [batchId]);
  return (
    <>
      <Select aria-label="Batch" disabled={disabled} value={batchId || ''} onChange={(e) => onChange({ batchId: e.target.value, moduleId: '' })}>
        <option value="">Select batch…</option>
        {batches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
      </Select>
      {needModule && (
        <Select aria-label="Module" disabled={disabled || !batchId} value={moduleId || ''} onChange={(e) => onChange({ batchId, moduleId: e.target.value })}>
          <option value="">Select module…</option>
          {modules.map((m) => <option key={m._id} value={m._id}>{m.title}</option>)}
        </Select>
      )}
    </>
  );
}
