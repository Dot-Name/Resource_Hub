import { ArrowRight, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyState, Input, Select, Spinner } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';

export default function ExplorePage() {
  const [batches, setBatches] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    api.get('/public/batches').then((r) => setBatches(r.data.items)).catch((e) => setError(errMsgSync(e)));
  }, []);

  const list = useMemo(() => {
    if (!batches) return [];
    return batches.filter((b) => b.status !== 'inactive' && (!q || `${b.name} ${b.code}`.toLowerCase().includes(q.toLowerCase())));
  }, [batches, q]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20">
      <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">RESOURCE DIRECTORY</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Explore Learning Resources</h1>
      <p className="mt-4 max-w-2xl text-zinc-400">Find organized study materials from your learning batches.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1"><Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" /><Input aria-label="Search batches" placeholder="Search batches…" value={q} onChange={(e) => setQ(e.target.value)} className="!h-12 !pl-11" /></div>
      </div>
      {error ? <p className="mt-6 rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-300">{error}</p> : !batches ? <Spinner /> : list.length === 0 ? <EmptyState title="No batches found" text="Try a different search." icon={Search} /> : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {list.map((b) => (
            <Link key={b._id} to={`/batches/${b._id}`} className="resource-card group rounded-2xl border border-[#27272a] bg-[#111114] p-6">
              <p className="text-xs font-bold tracking-[0.16em] text-zinc-500">{b.code}</p><h2 className="mt-2 text-xl font-bold">{b.name}</h2>
              {b.description && <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-500">{b.description}</p>}
              <div className="mt-6 flex items-center justify-between border-t border-[#27272a] pt-4"><span className="text-xs text-zinc-500">{b.moduleCount} modules</span><span className="inline-flex items-center gap-2 text-sm font-semibold text-[#fb7185]">Explore <ArrowRight className="h-4 w-4" /></span></div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
