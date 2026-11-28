import { BookOpen, FileText, FolderOpen, HardDrive, Layers, Paperclip, Plus, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { typeLabel } from '../../components/FileIcon';
import { Badge, Button, Card, PageHeader, Spinner } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { formatBytes, formatDate } from '../../utils/format';

const Stat = ({ icon: Icon, label, value }) => (
  <Card className="flex items-center gap-3 p-4">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-500/15 bg-rose-500/10 text-rose-300"><Icon className="h-5 w-5" aria-hidden="true" /></span>
    <div><p className="text-2xl font-bold leading-tight text-white">{value}</p><p className="mt-0.5 text-xs font-medium text-zinc-400">{label}</p></div>
  </Card>
);

const ResList = ({ title, items }) => (
  <Card className="p-4">
    <h2 className="mb-3 text-sm font-semibold">{title}</h2>
    {items.length === 0 ? <p className="py-4 text-center text-sm text-zinc-400">Nothing yet</p> : (
      <ul className="divide-y divide-[#303036]">
        {items.map((r) => (
          <li key={r._id} className="flex items-center justify-between gap-2 py-2">
            <Link to={`/admin/resources/${r._id}/edit`} className="min-w-0">
              <p className="truncate text-sm font-medium text-white hover:text-rose-300">{r.title}</p>
              <p className="truncate text-xs text-zinc-400">{r.batch?.name} → {r.module?.title} · {formatDate(r.updatedAt)}</p>
            </Link>
            <Badge color="indigo">{typeLabel(r)}</Badge>
          </li>
        ))}
      </ul>
    )}
  </Card>
);

export default function DashboardPage() {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/dashboard').then((r) => setD(r.data)).catch((e) => setError(errMsgSync(e))); }, []);
  if (error) return <p className="rounded-lg border border-[#7f1d2d] bg-[#2a1115] p-4 text-sm text-[#fecaca]">{error}</p>;
  if (!d) return <Spinner />;
  const s = d.stats;
  const recentResources = d.recentResources.slice(0, 6);
  return (
    <div>
      <PageHeader title="Dashboard" subtitle="A snapshot of your learning library and recent activity." />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Layers} label="Batches" value={s.batches} />
        <Stat icon={FolderOpen} label="Modules" value={s.modules} />
        <Stat icon={BookOpen} label="Resources" value={s.resources} />
        <Stat icon={Paperclip} label="Uploaded files" value={s.files} />
      </div>
      <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1fr)_280px]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#303036] px-5 py-4">
            <div><h2 className="font-semibold text-white">Recent activity</h2><p className="mt-0.5 text-xs text-zinc-400">Recently added or updated resources</p></div>
          </div>
          {recentResources.length === 0 ? <p className="px-5 py-10 text-center text-sm text-zinc-400">No resources yet. Add one to start building your library.</p> : (
            <>
              <ul className="divide-y divide-[#303036] md:hidden">
                {recentResources.map((r) => (
                  <li key={r._id}>
                    <Link to={`/admin/resources/${r._id}/edit`} className="block px-4 py-4 transition-colors hover:bg-[#202024]">
                      <div className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-white">{r.title}</span>
                          <span className="mt-1 block truncate text-xs text-zinc-400">{r.batch?.name} · {r.module?.title}</span>
                        </span>
                        <Badge color="indigo">{typeLabel(r)}</Badge>
                      </div>
                      <span className="mt-2 block text-xs text-zinc-400">Updated {formatDate(r.updatedAt)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[620px] text-sm">
                  <thead className="bg-[#202024] text-left text-[11px] uppercase tracking-wide text-zinc-400"><tr><th className="px-5 py-3">Resource name</th><th className="px-3 py-3">Batch</th><th className="px-3 py-3">Module</th><th className="px-3 py-3">Type</th><th className="px-5 py-3">Updated</th></tr></thead>
                  <tbody className="divide-y divide-[#303036]">
                    {recentResources.map((r) => (
                      <tr key={r._id} className="transition-colors hover:bg-[#202024]">
                        <td className="px-5 py-3"><Link to={`/admin/resources/${r._id}/edit`} className="font-medium text-zinc-200 hover:text-rose-300">{r.title}</Link></td>
                        <td className="max-w-[120px] truncate px-3 py-3 text-zinc-400">{r.batch?.name}</td>
                        <td className="max-w-[120px] truncate px-3 py-3 text-zinc-400">{r.module?.title}</td>
                        <td className="px-3 py-3"><Badge color="indigo">{typeLabel(r)}</Badge></td>
                        <td className="whitespace-nowrap px-5 py-3 text-xs text-zinc-400">{formatDate(r.updatedAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
        <Card className="p-4">
          <h2 className="mb-3 font-semibold text-white">Quick actions</h2>
          <div className="grid gap-2">
            <Link to="/admin/batches?new=1"><Button variant="secondary" size="sm" icon={Plus} className="w-full justify-start">Create batch</Button></Link>
            <Link to="/admin/modules?new=1"><Button variant="secondary" size="sm" icon={Plus} className="w-full justify-start">Create module</Button></Link>
            <Link to="/admin/resources/new"><Button variant="secondary" size="sm" icon={Plus} className="w-full justify-start">Add resource</Button></Link>
            <Link to="/admin/resources/new?mode=file"><Button variant="secondary" size="sm" icon={Upload} className="w-full justify-start">Upload files</Button></Link>
          </div>
        </Card>
      </div>
      <Card className="mt-4 p-4">
        <h2 className="mb-3 text-sm font-semibold">Recently created batches</h2>
        {d.recentBatches.length === 0 ? <p className="py-4 text-center text-sm text-zinc-400">No batches yet</p> : (
          <ul className="divide-y divide-[#303036]">
            {d.recentBatches.map((b) => (
              <li key={b._id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3 text-sm">
                <Link to={`/admin/batches/${b._id}`} className="min-w-0 flex-1 truncate font-medium text-zinc-200 hover:text-rose-300">{b.name} <span className="text-zinc-400">· {b.code}</span></Link>
                <span className="text-xs text-zinc-400">{formatDate(b.createdAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
