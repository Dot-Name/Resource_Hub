import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 overflow-x-auto">
      <ol className="flex min-w-max items-center gap-1 text-sm text-zinc-400">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />}
            {it.to && i < items.length - 1 ? (
              <Link to={it.to} className="rounded hover:text-rose-300 hover:underline">{it.label}</Link>
            ) : (
              <span className="max-w-[16rem] truncate font-medium text-zinc-200" aria-current="page">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
