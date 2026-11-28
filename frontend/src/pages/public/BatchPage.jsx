import { ChevronRight, FolderOpen, Layers } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../../components/Breadcrumbs';
import { Card, EmptyState, Spinner } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';

export default function BatchPage() {
  const { batchId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    setData(null);
    setError('');
    api.get(`/public/batches/${batchId}`).then((r) => setData(r.data)).catch((e) => setError(errMsgSync(e)));
  }, [batchId]);

  if (error) return <><Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Not found' }]} /><EmptyState title="Batch not available" text={error} /></>;
  if (!data) return <Spinner />;
  const { batch, modules } = data;
  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: batch.name }]} />
      <section className="dark-grid rounded-3xl border border-[#27272a] px-5 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-rose-300">{batch.code}</span>
          <span className="text-xs text-zinc-400">{modules.length} module{modules.length !== 1 ? 's' : ''}</span>
        </div>
        <h1 className="mt-4 break-words text-3xl font-bold tracking-tight text-white sm:text-5xl">{batch.name}</h1>
        {batch.description && <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400 sm:text-base">{batch.description}</p>}
      </section>
      <div className="mb-4 mt-8 flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rose-300">Learning path</p>
          <h2 className="mt-1 text-xl font-bold text-white">Modules</h2>
        </div>
        <span className="hidden items-center gap-2 text-sm text-zinc-400 sm:inline-flex">
          <Layers className="h-4 w-4" aria-hidden="true" />
          {modules.length} available
        </span>
      </div>
      {modules.length === 0 ? <EmptyState title="No modules yet" icon={FolderOpen} /> : (
        <div className="grid gap-3">
          {modules.map((m, i) => (
            <Link key={m._id} to={`/modules/${m._id}`} className="group">
              <Card className="surface-card-hover flex items-center gap-4 p-4 sm:p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-sm font-bold text-rose-300">{String(i + 1).padStart(2, '0')}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-white group-hover:text-rose-300">{m.title}</p>
                  {m.description && <p className="truncate text-sm text-zinc-400">{m.description}</p>}
                </div>
                <span className="shrink-0 text-xs text-zinc-400">{m.resourceCount || 0} resource{m.resourceCount !== 1 ? 's' : ''}</span>
                <ChevronRight className="h-5 w-5 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-rose-300" aria-hidden="true" />
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
