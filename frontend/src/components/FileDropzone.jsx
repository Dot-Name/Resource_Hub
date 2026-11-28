import { FileUp, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { formatBytes, extOf } from '../utils/format';

export default function FileDropzone({ files, onChange, multiple, accept, maxMb, allowedExts, tabularOnly }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [problems, setProblems] = useState([]);

  const add = (list) => {
    const probs = [];
    const ok = [];
    [...list].forEach((f) => {
      const ext = extOf(f.name);
      if (allowedExts && !allowedExts.includes(ext)) probs.push(`${f.name}: .${ext || '?'} files are not allowed`);
      else if (tabularOnly && !['csv', 'tsv', 'xlsx', 'xls'].includes(ext)) probs.push(`${f.name}: datasets must be CSV or Excel`);
      else if (maxMb && f.size > maxMb * 1024 * 1024) probs.push(`${f.name}: larger than ${maxMb} MB`);
      else ok.push(f);
    });
    setProblems(probs);
    if (!ok.length) return;
    onChange(multiple ? [...files, ...ok].slice(0, 10) : [ok[0]]);
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
        className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${over ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 bg-slate-100 hover:border-indigo-400 hover:bg-slate-200'}`}
      >
        <FileUp className="mb-2 h-8 w-8 text-slate-400" />
        <p className="text-sm font-medium text-slate-700">Drag & drop {multiple ? 'files' : 'a file'} here, or <span className="text-rose-300">browse</span></p>
        <p className="mt-1 text-xs text-slate-500">{maxMb ? `Up to ${maxMb} MB each` : ''}{multiple ? ' · up to 10 files at once' : ''}</p>
        <input ref={input} type="file" hidden multiple={multiple} accept={accept} onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      </div>
      {problems.length > 0 && <ul className="mt-2 space-y-0.5 text-xs text-red-600">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
      {files.length > 0 && (
        <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
          {files.map((f, i) => (
            <li key={f.name + i} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="min-w-0 truncate">{f.name} <span className="text-slate-400">· {formatBytes(f.size)}</span></span>
              <button type="button" aria-label={`Remove ${f.name}`} className="text-slate-400 hover:text-red-600" onClick={() => onChange(files.filter((_, j) => j !== i))}><X className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
