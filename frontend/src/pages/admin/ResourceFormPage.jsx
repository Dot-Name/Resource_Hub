import { FileText, Paperclip, Table2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Breadcrumbs from '../../components/Breadcrumbs';
import FileDropzone from '../../components/FileDropzone';
import RichTextEditor from '../../components/RichTextEditor';
import BatchModuleSelect from '../../components/Selectors';
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea } from '../../components/ui';
import api, { errMsgSync } from '../../services/api';
import { formatBytes } from '../../utils/format';

const TYPES = [
  { v: 'file', label: 'File', icon: Paperclip },
  { v: 'text', label: 'Text', icon: FileText },
  { v: 'dataset', label: 'Dataset', icon: Table2 },
];

export default function ResourceFormPage() {
  const { resourceId } = useParams();
  const editing = !!resourceId;
  const [params] = useSearchParams();
  const nav = useNavigate();

  const [loading, setLoading] = useState(editing);
  const [settings, setSettings] = useState(null);
  const [f, setF] = useState({
    batchId: params.get('batchId') || '',
    moduleId: params.get('moduleId') || '',
    type: params.get('mode') === 'text' ? 'text' : params.get('mode') === 'dataset' ? 'dataset' : 'file',
    title: '', description: '', status: 'draft', content: '',
  });
  const [existingFile, setExistingFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [uploadState, setUploadState] = useState('');
  const cancelRef = useRef(null);

  useEffect(() => { api.get('/settings').then((r) => setSettings(r.data.settings)).catch(() => {}); }, []);
  useEffect(() => {
    if (!editing) return;
    api.get(`/resources/${resourceId}`)
      .then(({ data }) => {
        const r = data.item;
        setF({ batchId: r.batchId, moduleId: r.moduleId, type: r.type, title: r.title, description: r.description || '', status: r.status, content: r.content || '' });
        setExistingFile(r.file || null);
      })
      .catch((e) => { toast.error(errMsgSync(e)); nav('/admin/resources'); })
      .finally(() => setLoading(false));
  }, [editing, resourceId, nav]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const isText = f.type === 'text';

  const upload = async (url, method, form) => {
    setProgress(0);
    const { data } = await api({ url, method, data: form, onUploadProgress: (p) => p.total && setProgress(Math.round((p.loaded / p.total) * 100)) });
    return data;
  };

  const uploadLargeFile = async (file, metadata, resourceId) => {
    const signal = new AbortController();
    cancelRef.current = signal;
    setProgress(0);
    setUploadState('Preparing large file upload…');
    const { data: session } = await api.post('/uploads/tigris/initiate', {
      ...metadata, originalName: file.name, mimeType: file.type || 'application/octet-stream', fileSize: file.size,
      ...(resourceId ? { resourceId } : {}),
    }, { signal: signal.signal });
    let sent = 0;
    try {
      for (let index = 0; index < session.partCount; index += 1) {
        const start = index * session.partSize;
        const chunk = file.slice(start, Math.min(file.size, start + session.partSize));
        let done = false;
        for (let attempt = 0; attempt < 3 && !done; attempt += 1) {
          if (signal.signal.aborted) throw new DOMException('Upload cancelled', 'AbortError');
          try {
            setUploadState(`Uploading part ${index + 1} of ${session.partCount}…`);
            const response = await fetch(session.urls[index], { method: 'PUT', body: chunk, signal: signal.signal });
            if (response.status === 403 && attempt < 2) {
              const { data: refreshed } = await api.post(`/uploads/tigris/${session.uploadId}/parts`);
              session.urls = refreshed.urls;
              continue;
            }
            if (!response.ok) throw new Error(`Part ${index + 1} failed (${response.status})`);
            sent += chunk.size;
            setProgress(Math.min(99, Math.round((sent / file.size) * 100)));
            done = true;
          } catch (err) {
            if (signal.signal.aborted) throw err;
            if (err instanceof TypeError && err.message === 'Failed to fetch') {
              throw new Error('Could not reach Tigris. Check bucket CORS allows this frontend origin to PUT files.');
            }
            if (attempt === 2) throw err;
          }
        }
      }
      setUploadState('Completing upload…');
      const result = await api.post(`/uploads/tigris/${session.uploadId}/complete`, {}, { signal: signal.signal });
      setProgress(100);
      setUploadState('Upload complete');
      return result.data;
    } catch (err) {
      await api.delete(`/uploads/tigris/${session.uploadId}`).catch(() => {});
      throw err;
    } finally {
      cancelRef.current = null;
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!f.batchId || !f.moduleId) return setError('Please select a batch and a module');
    if (!editing && !isText && files.length === 0) return setError('Please add at least one file');
    if (f.title.trim().length < 2 && (isText || editing || files.length === 1)) return setError('Please enter a title');
    setBusy(true);
    try {
      if (editing) {
        await api.put(`/resources/${resourceId}`, { title: f.title, description: f.description, status: f.status, ...(isText ? { content: f.content } : {}) });
        if (files[0]) {
          if (files[0].size > 10 * 1024 * 1024) {
            await uploadLargeFile(files[0], { batchId: f.batchId, moduleId: f.moduleId, title: f.title, description: f.description, status: f.status, type: f.type }, resourceId);
          } else {
            const fd = new FormData();
            fd.append('file', files[0]);
            await upload(`/uploads/resources/${resourceId}/file`, 'put', fd);
          }
        }
        toast.success('Resource updated');
      } else if (isText) {
        await api.post('/resources', { batchId: f.batchId, moduleId: f.moduleId, title: f.title, description: f.description, status: f.status, content: f.content });
        toast.success('Text resource created');
      } else {
        const large = files.filter((file) => file.size > 10 * 1024 * 1024);
        if (large.length) {
          for (const file of large) {
            await uploadLargeFile(file, { batchId: f.batchId, moduleId: f.moduleId, title: files.length === 1 ? f.title : f.title ? `${f.title} - ${file.name}` : '', description: f.description, status: f.status, type: f.type });
          }
        }
        const small = files.filter((file) => file.size <= 10 * 1024 * 1024);
        if (large.length && !small.length) toast.success(`${large.length} file${large.length > 1 ? 's' : ''} uploaded`);
        if (small.length) {
          const smallForm = new FormData();
          ['batchId', 'moduleId', 'title', 'description', 'status', 'type'].forEach((k) => smallForm.append(k, f[k]));
          small.forEach((file) => smallForm.append('files', file));
          const data = await upload('/uploads/resources', 'post', smallForm);
          toast.success(`${data.created.length + large.length} file${data.created.length + large.length > 1 ? 's' : ''} uploaded`);
          data.failed?.forEach((x) => toast.error(`${x.name}: ${x.error}`, { duration: 8000 }));
        }
      }
      nav(`/admin/modules/${f.moduleId}`);
    } catch (err) {
      setError(errMsgSync(err));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  if (loading) return <Spinner />;
  const allowed = settings?.allowedExtensions;

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Resources', to: '/admin/resources' }, { label: editing ? 'Edit resource' : 'New resource' }]} />
      <PageHeader title={editing ? 'Edit resource' : 'Create resource'} subtitle={editing ? 'Update the information and file for this resource.' : 'Add a learning resource to a batch and module.'} />
      <div className="mb-5 grid grid-cols-3 rounded-xl border border-slate-200 bg-slate-100 p-1.5 text-sm">
        {[
          ['1', 'Resource information'],
          ['2', 'Resource type'],
          ['3', 'Publishing'],
        ].map(([number, label], i) => (
          <div key={number} className={`flex items-center justify-center gap-2 rounded-lg px-2 py-2 text-center font-medium ${i === 0 ? 'bg-indigo-50 text-indigo-700' : 'text-slate-400'}`}>
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${i === 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>{number}</span>
            <span className="hidden sm:inline">{label}</span>
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="space-y-5">
        <Card className="space-y-4 p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Batch / Module" required>
              <div className="grid gap-2">
                <BatchModuleSelect disabled={editing} batchId={f.batchId} moduleId={f.moduleId} onChange={(v) => setF({ ...f, ...v })} />
              </div>
            </Field>
            <Field label="Resource type" required>
              <div className="grid grid-cols-3 gap-2">
                {TYPES.map(({ v, label, icon: Icon }) => (
                  <button key={v} type="button" disabled={editing} onClick={() => setF({ ...f, type: v })}
                    className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2.5 text-xs font-medium disabled:cursor-not-allowed ${f.type === v ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-300 text-slate-600 hover:bg-slate-50'} ${editing && f.type !== v ? 'opacity-40' : ''}`}>
                    <Icon className="h-4 w-4" />{label}
                  </button>
                ))}
              </div>
            </Field>
          </div>
          <Field label="Title" required={isText || editing || files.length === 1} hint={!editing && !isText && files.length > 1 ? 'Optional with several files — each file uses its own name (a title here is added as a prefix).' : !editing && !isText ? 'Leave empty to use the file name.' : undefined}>
            <Input value={f.title} onChange={set('title')} placeholder="Introduction to Excel" />
          </Field>
          <Field label="Description"><Textarea value={f.description} onChange={set('description')} /></Field>
          <Field label="Status"><Select value={f.status} onChange={set('status')}><option value="draft">Draft (hidden from students)</option><option value="published">Published</option></Select></Field>
        </Card>

        {isText ? (
          <Card className="p-5">
            <p className="mb-2 text-sm font-medium text-slate-700">Content</p>
            <RichTextEditor value={f.content} onChange={(html) => setF((s) => ({ ...s, content: html }))} />
            <p className="mt-2 text-xs text-slate-500">You can paste directly from Word, websites or Excel — formatting and tables are preserved.</p>
          </Card>
        ) : (
          <Card className="p-5">
            <p className="mb-2 text-sm font-medium text-slate-700">{editing ? 'Replace file (optional)' : 'File'}</p>
            {editing && existingFile && <p className="mb-3 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">Current: <strong>{existingFile.originalName}</strong> · {formatBytes(existingFile.fileSize)}</p>}
            <FileDropzone files={files} onChange={setFiles} multiple={!editing} maxMb={settings?.tigrisMaxFileSizeMb || 150} allowedExts={allowed} tabularOnly={f.type === 'dataset'}
              accept={f.type === 'dataset' ? '.csv,.tsv,.xlsx,.xls' : allowed?.map((x) => `.${x}`).join(',')} />
            {progress !== null && (
              <div className="mt-4" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
                <div className="mb-1 flex justify-between text-xs text-slate-600"><span>{uploadState || (progress < 100 ? 'Uploading…' : 'Processing on Cloudinary…')}</span><span>{progress}%</span></div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} /></div>
              </div>
            )}
          </Card>
        )}

        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" loading={busy}>{editing ? 'Save changes' : isText ? 'Create resource' : 'Upload & save'}</Button>
          <Button type="button" variant="secondary" disabled={!busy} onClick={() => cancelRef.current?.abort()}>Cancel upload</Button>
          <Button type="button" variant="secondary" disabled={busy} onClick={() => nav(-1)}>Back</Button>
        </div>
      </form>
    </div>
  );
}
