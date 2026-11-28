import { ArrowUpRight, Github, Globe, Linkedin, Youtube } from 'lucide-react';
import { externalLinks, siteConfig } from '../../config/site';

const icons = { Portfolio: Globe, GitHub: Github, LinkedIn: Linkedin, YouTube: Youtube };

export default function LinksPage() {
  const links = externalLinks.filter((link) => link.url);
  return (
    <div className="mx-auto max-w-4xl px-5 py-14 lg:px-8 lg:py-20">
      <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">CONNECT</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Links</h1>
      <p className="mt-4 text-zinc-400">A central place to find my work, profiles and learning channels.</p>
      {links.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-[#303036] px-6 py-14 text-center"><p className="font-semibold">No external links configured</p><p className="mt-2 text-sm text-zinc-500">Public profile links can be added in the site configuration.</p></div>
      ) : (
        <div className="mt-10 grid gap-4">
          {links.map((link) => {
            const Icon = icons[link.name] || Globe;
            return <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" className="resource-card flex items-center gap-4 rounded-2xl border border-[#27272a] bg-[#111114] p-5"><span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#303036] text-[#fb7185]"><Icon className="h-5 w-5" /></span><div className="min-w-0 flex-1"><h2 className="font-bold">{link.name}</h2><p className="mt-1 text-sm text-zinc-500">{link.description}</p></div><ArrowUpRight className="h-5 w-5 text-zinc-500" /></a>;
          })}
        </div>
      )}
      {siteConfig.email && <a href={`mailto:${siteConfig.email}`} className="mt-4 flex h-14 items-center justify-center rounded-xl border border-[#303036] text-sm font-semibold hover:border-[#52525b]">Contact by email</a>}
    </div>
  );
}
