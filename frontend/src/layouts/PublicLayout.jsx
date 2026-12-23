import { ExternalLink, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { externalLinks, siteConfig } from '../config/site';

export default function PublicLayout() {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), []);
  const nav = [
    { label: 'Home', to: '/' },
    { label: 'Explore Resources', to: '/explore' },
    { label: 'About Me', to: '/about' },
    { label: 'Links', to: '/links' },
  ];
  return (
    <div className="flex min-h-screen flex-col bg-[#09090b] text-zinc-100">
      <header className="sticky top-0 z-40 border-b border-[#27272a]/90 bg-[#09090b]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center px-5 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5 text-[15px] font-bold tracking-tight">
            <img src={siteConfig.logo} alt="" className="h-9 w-9 rounded-full object-contain" />
            {siteConfig.name}
          </Link>
          <nav className="ml-auto hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {nav.map((item) => <Link key={item.to} to={item.to} className="public-link text-sm font-medium">{item.label}</Link>)}
            <Link to="/admin/login" className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#e11d48] px-4 text-sm font-semibold text-white transition hover:bg-[#be123c]">Admin Login <ExternalLink className="h-3.5 w-3.5" /></Link>
          </nav>
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#27272a] text-zinc-300 md:hidden"><Menu className="h-5 w-5" /></button>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 bg-[#09090b]/95 px-5 py-5 md:hidden">
          <div className="flex items-center justify-between">
            <span className="font-bold">{siteConfig.name}</span>
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#27272a]"><X className="h-5 w-5" /></button>
          </div>
          <nav className="mt-10 grid gap-2">
            {nav.map((item) => <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="border-b border-[#27272a] py-4 text-lg font-semibold">{item.label}</Link>)}
            <Link to="/admin/login" onClick={() => setOpen(false)} className="mt-4 flex h-12 items-center justify-center rounded-lg bg-[#e11d48] font-semibold">Admin Login</Link>
          </nav>
        </div>
      )}
      <main className="min-w-0 flex-1"><Outlet /></main>
      <footer className="border-t border-[#27272a]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 lg:grid-cols-[1fr_auto] lg:px-8">
          <div>
            <Link to="/" className="flex items-center gap-2 font-bold"><img src={siteConfig.logo} alt="" className="h-6 w-6 object-contain" />{siteConfig.name}</Link>
            <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-500">A centralized learning resource library created and managed by {siteConfig.owner}.</p>
          </div>
          <div className="grid grid-cols-2 gap-x-10 gap-y-3 text-sm text-zinc-400 sm:grid-cols-3">
            <Link to="/explore" className="public-link">Explore</Link><Link to="/about" className="public-link">About Me</Link><Link to="/links" className="public-link">Links</Link>
            {externalLinks.filter((link) => link.url).map((link) => <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" className="public-link">{link.name}</a>)}
          </div>
        </div>
        <div className="border-t border-[#27272a] px-5 py-5 text-center text-xs text-zinc-600 lg:px-8">© {new Date().getFullYear()} {siteConfig.owner}. All rights reserved.</div>
      </footer>
    </div>
  );
}
