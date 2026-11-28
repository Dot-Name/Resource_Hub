import { Download } from 'lucide-react';
import { useEffect, useState } from 'react';
import api, { errMsg } from '../services/api';
import { IMAGE, TABULAR, TEXT_PREVIEW, extOf } from '../utils/format';
import { downloadResource } from '../utils/download';
import DatasetViewer from './DatasetViewer';
import { Button, Spinner } from './ui';

function BlobPreview({ id, ext }) {
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let url;
    let cancelled = false;
    api.get(`/files/${id}/preview`, { responseType: 'blob' })
      .then(async ({ data }) => {
        if (cancelled) return;
        if (TEXT_PREVIEW.includes(ext)) {
          const text = await data.text();
          setState({ text: text.length > 300000 ? `${text.slice(0, 300000)}\n\n… (preview truncated — download the file for the rest)` : text });
        } else {
          url = URL.createObjectURL(data);
          setState({ url });
        }
      })
      .catch(async (e) => !cancelled && setState({ error: await errMsg(e) }));
    return () => { cancelled = true; if (url) URL.revokeObjectURL(url); };
  }, [id, ext]);

  if (state.loading) return <Spinner label="Loading preview…" />;
  if (state.error) return <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">{state.error}</p>;
  if (state.text !== undefined) return <pre className="max-h-[70vh] overflow-auto rounded-xl border border-slate-200 bg-slate-100 p-4 text-sm text-slate-800"><code>{state.text}</code></pre>;
  if (IMAGE.includes(ext)) return <img src={state.url} alt="Preview" className="mx-auto max-h-[70vh] max-w-full rounded-lg border border-slate-200" />;
  return <iframe title="PDF preview" src={state.url} className="h-[75vh] w-full rounded-xl border border-slate-200" />;
}

export default function FilePreview({ resource }) {
  const ext = resource.file?.format || extOf(resource.file?.originalName);
  const download = () => downloadResource(resource);

  if (TABULAR.includes(ext)) return <DatasetViewer resourceId={resource._id} onDownload={download} />;
  if (ext === 'pdf' || IMAGE.includes(ext) || TEXT_PREVIEW.includes(ext)) return <BlobPreview id={resource._id} ext={ext} />;
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-100 p-6 text-center">
      <p className="font-medium text-slate-800">Preview isn’t available for .{ext || 'this'} files</p>
      <p className="mt-1 text-sm text-slate-500">You can still download the original file.</p>
      <Button className="mt-4" icon={Download} onClick={download}>Download</Button>
    </div>
  );
}
