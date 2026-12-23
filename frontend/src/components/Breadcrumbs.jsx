import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 min-w-0 max-w-full">
      <ol className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1 text-xs text-zinc-400 sm:text-sm">
        {items.map((it, i) => (
          <li key={i} className="flex min-w-0 max-w-full items-center gap-1">
            {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-zinc-400" />}
            {it.to && i < items.length - 1 ? (
              <Link to={it.to} className="max-w-[8rem] truncate rounded hover:text-rose-300 hover:underline sm:max-w-[16rem]">{it.label}</Link>
            ) : (
              <span className="max-w-[9rem] truncate font-medium text-zinc-200 sm:max-w-[16rem]" aria-current="page">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
