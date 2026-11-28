import { CalendarDays, Pencil } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../../components/Breadcrumbs';
import BatchFormModal from '../../components/BatchFormModal';
import ModuleManager from '../../components/ModuleManager';
import { Button, Card, EmptyState, PageHeader, Spinner, StatusBadge } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { formatDate } from '../../utils/format';

export default function BatchDetailPage() {
  const { batchId } = useParams();
  const [batch, setBatch] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    let cancelled = false;
    setBatch(null);
    setError('');
    api.get(`/batches/${batchId}`)
      .then((r) => !cancelled && setBatch(r.data.item))
      .catch((e) => !cancelled && setError(errMsgSync(e)));
    return () => { cancelled = true; };
  }, [batchId]);
  if (error) return <EmptyState title="Batch not found" text={error} />;
  if (!batch) return <Spinner />;
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Batches', to: '/admin/batches' }, { label: batch.name }]} />
      <PageHeader
        title={batch.name}
        subtitle="Manage this batch and the modules students will see."
        actions={<><StatusBadge status={batch.status} /><Button variant="secondary" icon={Pencil} onClick={() => setEditing(true)}>Edit batch</Button></>}
      />
      <Card className="mb-7 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Batch code</p>
            <p className="mt-1 font-semibold text-slate-900">{batch.code}</p>
          </div>
          <span className="hidden h-8 w-px bg-slate-200 sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Schedule</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-700">
              <CalendarDays className="h-4 w-4 text-slate-500" aria-hidden="true" />
              {batch.startDate ? `${formatDate(batch.startDate)} – ${batch.endDate ? formatDate(batch.endDate) : 'Ongoing'}` : 'No dates set'}
            </p>
          </div>
          <span className="hidden h-8 w-px bg-slate-200 sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Modules</p>
            <p className="mt-1 font-semibold text-slate-900">{typeof batch.moduleCount === 'number' ? batch.moduleCount : '—'}</p>
          </div>
        </div>
        {batch.description && <p className="mt-5 border-t border-slate-200 pt-4 text-sm leading-6 text-slate-400">{batch.description}</p>}
      </Card>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-300">Curriculum</p>
          <h2 className="mt-1 text-lg font-semibold text-slate-900">Modules</h2>
        </div>
        <Link to={`/admin/modules?batchId=${batchId}`} className="text-sm font-medium text-rose-300 hover:text-rose-200">Manage all modules</Link>
      </div>
      <ModuleManager batchId={batchId} />
      <BatchFormModal open={editing} batch={batch} onClose={() => setEditing(false)} onSaved={(updatedBatch) => { setBatch(updatedBatch); setEditing(false); }} />
    </div>
  );
}
