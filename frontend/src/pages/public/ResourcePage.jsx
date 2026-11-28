import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../../components/Breadcrumbs';
import FileIcon, { typeLabel } from '../../components/FileIcon';
import FilePreview from '../../components/FilePreview';
import RichTextView from '../../components/RichTextView';
import { Badge, Button, EmptyState, Spinner } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { downloadResource } from '../../utils/download';
import { formatBytes, formatDate } from '../../utils/format';

export default function ResourcePage() {
  const { resourceId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    setData(null);
    setError('');
    api.get(`/public/resources/${resourceId}`).then((r) => setData(r.data)).catch((e) => setError(errMsgSync(e)));
  }, [resourceId]);

  if (error) return <><Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Not found' }]} /><EmptyState title="Resource not available" text={error} /></>;
  if (!data) return <Spinner />;
  const { item: r, prev, next } = data;

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <Breadcrumbs items={[
        { label: 'Home', to: '/' },
        { label: r.batch?.name, to: `/batches/${r.batchId}` },
        { label: r.module?.title, to: `/modules/${r.moduleId}` },
        { label: r.title },
      ]} />
      <div className="mb-5 flex flex-col gap-4 rounded-2xl border border-[#303036] bg-[#111114] p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#303036] bg-[#202024] text-rose-300 sm:flex">
            <FileIcon resource={r} className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-rose-300">{r.module?.title || 'Learning resource'}</p>
            <h1 className="mt-1 break-words text-xl font-bold tracking-tight text-white sm:text-2xl">{r.title}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
              <Badge color="indigo">{typeLabel(r)}</Badge>
              {r.file && <span className="break-all">{r.file.originalName} · {formatBytes(r.file.fileSize)}</span>}
              <span>Updated {formatDate(r.updatedAt)}</span>
            </div>
            {r.description && <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-300">{r.description}</p>}
          </div>
        </div>
        {r.file && <Button icon={Download} onClick={() => downloadResource(r)} className="w-full shrink-0 sm:w-auto">Download file</Button>}
      </div>

      {r.type === 'text' ? (
        <section aria-label="Resource content" className="rounded-2xl border border-[#27272a] bg-[#111114] px-5 py-6 sm:px-8 sm:py-8">
          <RichTextView html={r.content} />
        </section>
      ) : r.file ? (
        <section aria-label="File preview" className="min-w-0 rounded-2xl border border-[#27272a] bg-[#111114] p-3 sm:p-5">
          <FilePreview resource={r} />
        </section>
      ) : (
        <EmptyState title="This resource has no content or file" text="Please contact the instructor if you think something is missing." />
      )}

      <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#303036] pt-4 text-sm">
        {prev ? <Link to={`/resources/${prev._id}`} className="inline-flex min-w-0 items-center gap-1 text-zinc-300 hover:text-rose-300"><ChevronLeft className="h-4 w-4 shrink-0" /><span className="truncate">{prev.title}</span></Link> : <span />}
        {next ? <Link to={`/resources/${next._id}`} className="inline-flex min-w-0 items-center gap-1 text-zinc-300 hover:text-rose-300"><span className="truncate">{next.title}</span><ChevronRight className="h-4 w-4 shrink-0" /></Link> : <span />}
      </div>
    </div>
  );
}
