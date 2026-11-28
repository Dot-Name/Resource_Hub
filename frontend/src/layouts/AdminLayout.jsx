import { BookOpen, ChevronLeft, ChevronRight, FileText, FolderOpen, Files, Layers, LayoutDashboard, LogOut, Menu, Settings, X, ExternalLink, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { siteConfig } from '../config/site';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/batches', label: 'Batches', icon: Layers },
  { to: '/admin/modules', label: 'Modules', icon: FolderOpen },
  { to: '/admin/resources', label: 'Resources', icon: BookOpen },
  { to: '/admin/files', label: 'File Manager', icon: Files },
  { to: '/admin/text-resources', label: 'Text Resources', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState('');
  const { admin, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname]);

  const doLogout = async () => { await logout(); nav('/admin/login'); };
  const submitSearch = (e) => {
    e.preventDefault();
    if (query.trim()) nav(`/admin/resources?query=${encodeURIComponent(query.trim())}`);
  };

  const sidebar = (
    <div className="flex h-full flex-col bg-[#111114]">
        <div className="flex h-16 items-center gap-2 border-b border-[#27272a] px-4">
          <img src={siteConfig.logo} alt="" className="h-9 w-9 shrink-0 rounded-lg object-contain" />
          {!collapsed && <>
            <span className="truncate font-bold tracking-tight">ResourceHub</span>
            <span className="ml-auto rounded-md border border-[#303036] bg-[#202024] px-1.5 py-1 text-[9px] font-bold uppercase tracking-wide text-zinc-300">Admin</span>
          </>}
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) => `flex items-center gap-3 rounded-lg py-2.5 text-sm font-medium ${collapsed ? 'justify-center px-2' : 'px-3'} ${isActive ? 'border-l-2 border-[#e11d48] bg-red-950/30 text-[#fb7185]' : 'text-zinc-400 hover:bg-[#18181b] hover:text-white'}`}>
            <Icon className="h-4 w-4 shrink-0" /> {!collapsed && label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-[#27272a] p-3">
        {!collapsed && <div className="mb-2 px-2 pb-2">
          <p className="truncate text-sm font-semibold text-zinc-200">{admin?.username}</p>
          <p className="text-xs text-zinc-400">Administrator</p>
        </div>}
        <button title={collapsed ? 'Logout' : undefined} onClick={doLogout} className={`flex w-full items-center gap-3 rounded-lg py-2.5 text-sm font-medium text-zinc-400 hover:bg-[#2a1115] hover:text-[#fca5a5] ${collapsed ? 'justify-center px-2' : 'px-3'}`}>
          <LogOut className="h-4 w-4" /> {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100">
      <aside className={`fixed inset-y-0 left-0 z-30 hidden border-r border-[#27272a] bg-[#111114] transition-[width] lg:block ${collapsed ? 'w-[72px]' : 'w-[250px]'}`}>{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/75" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-[#27272a] bg-[#111114] shadow-xl">
            <button aria-label="Close menu" className="absolute right-3 top-3 rounded p-1 text-zinc-400 hover:bg-[#202024] hover:text-white" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className={collapsed ? 'lg:pl-[72px]' : 'lg:pl-[250px]'}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-[#27272a] bg-[#09090b]/95 px-4 backdrop-blur sm:px-6">
          <button aria-label="Open menu" className="rounded-lg p-2 text-zinc-300 hover:bg-[#202024] lg:hidden" onClick={() => setOpen(true)}><Menu className="h-5 w-5" /></button>
          <button aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#303036] text-zinc-400 hover:bg-[#202024] hover:text-white lg:flex" onClick={() => setCollapsed((v) => !v)}>
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <form onSubmit={submitSearch} className="relative hidden max-w-sm flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search resources" placeholder="Search resources…" className="h-9 w-full rounded-lg border border-[#27272a] bg-[#111114] pl-9 pr-3 text-sm text-zinc-100 outline-none placeholder:text-zinc-400 focus:border-[#e11d48] focus:ring-2 focus:ring-red-950/60" />
          </form>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <a href="/" className="inline-flex items-center gap-1 text-zinc-400 hover:text-rose-300">Student site <ExternalLink className="h-3.5 w-3.5" /></a>
            <span className="rounded-full border border-[#303036] bg-[#202024] px-3 py-1 text-xs font-medium text-zinc-200">{admin?.username}</span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6"><Outlet /></main>
      </div>
    </div>
  );
}
