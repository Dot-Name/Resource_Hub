import { Download, Eye, FileX, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../../components/Breadcrumbs';
import FileIcon, { typeLabel } from '../../components/FileIcon';
import { Badge, Button, EmptyState, Input, Select, Spinner } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { downloadResource } from '../../utils/download';
import { formatBytes } from '../../utils/format';

export default function ModulePage() {
  const { moduleId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [type, setType] = useState('');
  const [sort, setSort] = useState('order');

  useEffect(() => {
    setData(null);
    setError('');
    api.get(`/public/modules/${moduleId}`).then((r) => setData(r.data)).catch((e) => setError(errMsgSync(e)));
  }, [moduleId]);

  const list = useMemo(() => {
    if (!data) return [];
    let l = data.resources.filter((r) => (!type || r.type === type) && (!q || r.title.toLowerCase().includes(q.toLowerCase())));
    if (sort === 'name') l = [...l].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'newest') l = [...l].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (sort === 'size') l = [...l].sort((a, b) => (b.file?.fileSize || 0) - (a.file?.fileSize || 0));
    return l;
  }, [data, q, type, sort]);

  if (error) return <><Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Not found' }]} /><EmptyState title="Module not available" text={error} /></>;
  if (!data) return <Spinner />;
  const { batch, module: mod } = data;

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl px-4 py-8 sm:px-5 sm:py-10 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: batch.name, to: `/batches/${mod.batchId}` }, { label: mod.title }]} />
      <section className="min-w-0 rounded-2xl border border-[#27272a] bg-[#111114] px-4 py-5 sm:px-5 sm:py-6">
        <Link to={`/batches/${mod.batchId}`} className="block max-w-full truncate text-xs font-semibold uppercase tracking-[0.1em] text-rose-300 hover:text-rose-200 sm:tracking-[0.14em]">{batch.name}</Link>
        <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-white sm:text-4xl">{mod.title}</h1>
        {mod.description && <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">{mod.description}</p>}
        <p className="mt-4 text-sm text-zinc-400">{data.resources.length} learning resource{data.resources.length !== 1 ? 's' : ''}</p>
      </section>

      <div className="mb-3 mt-7 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-rose-300">Study materials</p>
          <h2 className="mt-1 text-lg font-semibold text-white">Resources</h2>
        </div>
        <p className="text-xs text-zinc-400">{list.length} shown</p>
      </div>
      <div className="mb-4 mt-3 grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <Input aria-label="Search in this module" placeholder="Search in this module…" className="!pl-9" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Select aria-label="Filter by type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option><option value="file">Files</option><option value="text">Text</option><option value="dataset">Datasets</option>
        </Select>
        <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="order">Course order</option><option value="name">Name (A–Z)</option><option value="newest">Newest first</option><option value="size">Largest first</option>
        </Select>
      </div>

      {list.length === 0 ? (
        <EmptyState title={data.resources.length ? 'No matching resources' : 'No resources yet'} icon={FileX} />
      ) : (
        <ul className="grid min-w-0 gap-3">
          {list.map((r) => (
            <li key={r._id} className="surface-card-hover flex min-w-0 flex-col gap-3 rounded-2xl border border-[#303036] bg-[#18181b] p-3 sm:flex-row sm:items-center sm:p-4">
              <Link to={`/resources/${r._id}`} className="group flex w-full min-w-0 flex-1 items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#303036] bg-[#202024] text-rose-300"><FileIcon resource={r} /></span>
                <div className="min-w-0">
                  <p className="truncate font-medium text-white group-hover:text-rose-300">{r.title}</p>
                  <p className="flex flex-wrap items-center gap-x-2 text-xs text-zinc-400">
                    <Badge color="indigo">{typeLabel(r)}</Badge>
                    {r.file && <span>{formatBytes(r.file.fileSize)}</span>}
                  </p>
                </div>
              </Link>
              <div className="grid w-full min-w-0 grid-cols-2 gap-2 sm:flex sm:w-auto sm:shrink-0">
                <Link className={r.file ? 'min-w-0' : 'col-span-2 min-w-0'} to={`/resources/${r._id}`}><Button className="w-full whitespace-nowrap sm:w-auto" variant="secondary" size="sm" icon={Eye}>{r.type === 'text' ? 'Read' : 'Preview'}</Button></Link>
                {r.file && <Button className="w-full whitespace-nowrap sm:w-auto" size="sm" icon={Download} onClick={() => downloadResource(r)}>Download</Button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
