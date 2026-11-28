import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../../components/Breadcrumbs';
import ResourceManager from '../../components/ResourceManager';
import { Button, EmptyState, PageHeader, Spinner, StatusBadge } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';

export default function ModuleDetailPage() {
  const { moduleId } = useParams();
  const [mod, setMod] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    setMod(null);
    setError('');
    api.get(`/modules/${moduleId}`)
      .then((r) => !cancelled && setMod(r.data.item))
      .catch((e) => !cancelled && setError(errMsgSync(e)));
    return () => { cancelled = true; };
  }, [moduleId]);
  if (error) return <EmptyState title="Module not found" text={error} />;
  if (!mod) return <Spinner />;
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Batches', to: '/admin/batches' }, { label: mod.batch?.name, to: `/admin/batches/${mod.batchId}` }, { label: mod.title }]} />
      <PageHeader
        title={mod.title}
        subtitle={mod.description || 'Manage learning resources and their order for this module.'}
        actions={<><StatusBadge status={mod.status} /><Link to={`/modules/${moduleId}`}><Button variant="secondary" icon={Eye}>Student view</Button></Link></>}
      />
      {mod.batch?.name && (
        <p className="mb-5 text-sm text-slate-500">
          Part of <Link to={`/admin/batches/${mod.batchId}`} className="font-medium text-zinc-300 hover:text-rose-300">{mod.batch.name}</Link>
        </p>
      )}
      <div className="mb-3">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-300">Learning materials</p>
        <h2 className="mt-1 text-lg font-semibold text-slate-900">Resources</h2>
      </div>
      <ResourceManager batchId={mod.batchId} moduleId={moduleId} />
    </div>
  );
}
