import { ArrowRight, ChevronRight, Code2, Database, FileText, FolderOpen, Layers, Presentation, Search, Table2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FileIcon, { typeLabel } from '../../components/FileIcon';
import { Badge, EmptyState, Input, Spinner } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { siteConfig } from '../../config/site';

export default function HomePage() {
  const [batches, setBatches] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    api.get('/public/batches').then((r) => setBatches(r.data.items)).catch((e) => setError(errMsgSync(e)));
  }, []);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults(null);
      setSearchError('');
      setSearching(false);
      return;
    }
    let cancelled = false;
    const t = setTimeout(() => {
      setSearching(true);
      setSearchError('');
      api.get('/public/search', { params: { q } })
        .then((r) => { if (!cancelled) setResults(r.data.items); })
        .catch((e) => { if (!cancelled) { setResults([]); setSearchError(errMsgSync(e)); } })
        .finally(() => { if (!cancelled) setSearching(false); });
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [q]);

  return (
    <div className="overflow-hidden">
      <section className="dark-grid relative min-h-[620px] border-b border-[#27272a]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-[1.15fr_.85fr] lg:px-8 lg:py-28">
          <div>
            <p className="mb-6 flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-zinc-400"><span className="h-1.5 w-1.5 rounded-full bg-[#e11d48]" /> PERSONAL LEARNING RESOURCE LIBRARY</p>
            <h1 className="max-w-3xl text-[clamp(3rem,7vw,6.5rem)] font-black leading-[0.92] tracking-[-0.065em] text-white">
              Everything You Need to <span className="accent-word">Learn.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">Explore organized notes, datasets, presentations, assignments and practical learning materials.</p>
            <div className="relative mt-6 max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input aria-label="Search all resources" placeholder="Search resources, topics or files…" value={q} onChange={(e) => setQ(e.target.value)} className="!h-12 !border-[#303036] !bg-[#111114] !pl-11" />
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/explore" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#e11d48] px-5 font-semibold text-white hover:bg-[#be123c]">Explore Resources <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/about" className="inline-flex h-12 items-center justify-center rounded-lg border border-[#303036] px-5 font-semibold text-zinc-200 hover:border-[#52525b] hover:bg-[#18181b]">About Manish</Link>
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="ml-auto aspect-[4/5] max-w-md rounded-[2rem] border border-[#27272a] bg-[#111114] p-8">
              <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">RESOURCEHUB</p>
              <p className="mt-5 max-w-xs text-3xl font-bold leading-tight">One place.<br />A clearer path forward.</p>
              <div className="mt-10 grid grid-cols-2 gap-3">
                {[['Batches', Layers], ['Modules', FolderOpen], ['Resources', FileText], ['Datasets', Database]].map(([label, Icon]) => (
                  <div key={label} className="rounded-2xl border border-[#27272a] bg-[#18181b] p-4"><Icon className="h-5 w-5 text-[#fb7185]" /><p className="mt-8 text-sm font-medium text-zinc-300">{label}</p></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {q.trim().length >= 2 && (
        <section className="public-section mx-auto max-w-7xl px-5 py-12 lg:px-8">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div><p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">SEARCH RESULTS</p><h2 className="mt-2 text-2xl font-bold">Matches for “{q.trim()}”</h2></div>
            <button type="button" onClick={() => setQ('')} className="rounded-lg border border-[#303036] px-3 py-2 text-sm text-zinc-400 hover:bg-[#18181b] hover:text-white">Clear</button>
          </div>
          {searching ? <Spinner label="Searching resources…" /> : searchError ? <p role="alert" className="rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-300">{searchError}</p> : !results?.length ? <EmptyState title="No resources found" text="Try another keyword." icon={Search} /> : (
            <div className="grid gap-3 md:grid-cols-2">
              {results.map((r) => (
                <Link key={r._id} to={`/resources/${r._id}`} className="resource-card flex min-w-0 items-center gap-4 rounded-2xl border border-[#27272a] bg-[#111114] p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#303036] bg-[#18181b] text-[#fb7185]"><FileIcon resource={r} /></span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{r.title}</span><span className="mt-1 block truncate text-xs text-zinc-500">{r.batch?.name} · {r.module?.title}</span></span>
                  <Badge color="indigo">{typeLabel(r)}</Badge>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="public-section mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div><p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">EXPLORE BY BATCH</p><h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">Choose your learning path.</h2></div>
          <Link to="/explore" className="hidden items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-white sm:flex">View all <ArrowRight className="h-4 w-4" /></Link>
        </div>
        {error ? <p className="rounded-xl border border-red-900/50 bg-red-950/30 p-4 text-sm text-red-300">{error}</p> : !batches ? <Spinner /> : batches.length === 0 ? <EmptyState title="No batches available yet" text="Please check back soon." icon={Layers} /> : (
          <div className="grid gap-4 md:grid-cols-2">
            {batches.slice(0, 4).map((b, i) => (
              <Link key={b._id} to={`/batches/${b._id}`} className="resource-card group rounded-2xl border border-[#27272a] bg-[#111114] p-6">
                <div className="flex items-start justify-between">
                  <div><p className="text-xs font-bold tracking-[0.16em] text-zinc-500">{String(i + 1).padStart(2, '0')} · {b.code}</p><h3 className="mt-3 text-xl font-bold">{b.name}</h3></div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#303036] text-zinc-500 group-hover:border-[#e11d48] group-hover:text-[#fb7185]"><ChevronRight className="h-5 w-5" /></span>
                </div>
                {b.description && <p className="mt-4 line-clamp-2 max-w-lg text-sm leading-6 text-zinc-500">{b.description}</p>}
                <div className="mt-6 flex items-center gap-5 border-t border-[#27272a] pt-4 text-xs text-zinc-500"><span>{b.moduleCount} modules</span>{b.resourceCount != null && <span>{b.resourceCount} resources</span>}</div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="public-section mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">WHAT YOU'LL FIND</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight">Built for practical learning.</h2>
        <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Study Notes', FileText], ['PDF Documents', FileText], ['Presentations', Presentation],
            ['Datasets', Database], ['Excel Files', Table2], ['Assignments', FolderOpen],
            ['Code Resources', Code2], ['Practice Files', Layers],
          ].map(([label, Icon]) => (
            <div key={label} className="resource-card min-h-36 rounded-2xl border border-[#27272a] bg-[#111114] p-5">
              <Icon className="h-5 w-5 text-[#fb7185]" /><p className="mt-12 font-semibold">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="public-section mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid items-center gap-8 rounded-[2rem] border border-[#27272a] bg-[#111114] p-7 md:grid-cols-[1fr_220px] md:p-10">
          <div><p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">ABOUT THE CREATOR</p><h2 className="mt-3 text-3xl font-bold">Built by Manish Singh.</h2><p className="mt-4 max-w-2xl leading-7 text-zinc-400">Full Stack Developer and technology educator focused on building practical software and making useful learning materials easier to access.</p><Link to="/about" className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg border border-[#303036] px-5 font-semibold hover:border-[#52525b]">Know More About Me <ArrowRight className="h-4 w-4" /></Link></div>
          <div className="hidden aspect-square overflow-hidden rounded-full border border-[#303036] bg-[#09090b] md:block"><img src={siteConfig.profileImage} alt="Manish Singh" className="h-full w-full object-cover" /></div>
        </div>
      </section>
    </div>
  );
}
