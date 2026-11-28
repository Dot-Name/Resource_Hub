import { ArrowRight, BriefcaseBusiness, Github, GraduationCap, Linkedin, Mail, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { externalLinks, siteConfig } from '../../config/site';

const skills = {
  Frontend: ['React.js', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS'],
  Backend: ['Node.js', 'Express.js', 'REST APIs', 'JWT Authentication'],
  Databases: ['MongoDB', 'MySQL', 'PostgreSQL'],
  Tools: ['Git', 'GitHub', 'Cloudinary', 'Linux', 'VS Code'],
};

export default function AboutPage() {
  const github = externalLinks.find((item) => item.name === 'GitHub');
  const linkedin = externalLinks.find((item) => item.name === 'LinkedIn');
  return (
    <div>
      <section className="dark-grid border-b border-[#27272a]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-[1fr_360px] lg:px-8 lg:py-28">
          <div><p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">THE PERSON BEHIND RESOURCEHUB</p><h1 className="mt-5 text-5xl font-black tracking-[-0.055em] sm:text-7xl">Hi, I'm<br /><span className="text-zinc-500">Manish Singh.</span></h1><p className="mt-7 max-w-2xl leading-7 text-zinc-400">I'm a Full Stack Developer with an interest in building practical software products, exploring emerging technologies, and sharing knowledge through teaching and learning resources. ResourceHub is my effort to organize useful educational materials into one simple and accessible platform.</p><div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link to="/" className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#e11d48] px-5 font-semibold">Explore My Resources <ArrowRight className="h-4 w-4" /></Link>{(linkedin.url || github.url || siteConfig.email) && <Link to="/links" className="inline-flex h-12 items-center justify-center rounded-lg border border-[#303036] px-5 font-semibold">Connect With Me</Link>}</div></div>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-[2rem] border border-[#27272a] bg-[#111114] p-3">
            <img src={siteConfig.profileImage} alt="Manish Singh" className="h-full w-full rounded-[1.4rem] object-cover object-center" />
          </div>
        </div>
      </section>
      <section className="public-section mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">A LITTLE ABOUT ME</p><h2 className="mt-3 text-3xl font-bold">Developer. Educator. Builder.</h2><p className="mt-5 max-w-3xl leading-7 text-zinc-400">I work as a Full Stack Web Developer and MERN Stack Developer, building software and web applications with React, Node.js, Express and MongoDB. I am also interested in technology education and in explaining practical concepts through organized learning resources.</p>
      </section>
      <section className="public-section mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">TECHNICAL SKILLS</p><h2 className="mt-3 text-3xl font-bold">Tools I work with.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">{Object.entries(skills).map(([category, items]) => <div key={category} className="rounded-2xl border border-[#27272a] bg-[#111114] p-6"><h3 className="font-bold">{category}</h3><div className="mt-5 flex flex-wrap gap-2">{items.map((item) => <span key={item} className="rounded-lg border border-[#303036] bg-[#18181b] px-3 py-2 text-sm text-zinc-300">{item}</span>)}</div></div>)}</div>
      </section>
      <section className="public-section mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">PROFESSIONAL JOURNEY</p><h2 className="mt-3 text-3xl font-bold">Experience</h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-[#27272a] bg-[#27272a] md:grid-cols-2">
          {[['Godims', 'Founding Member & Full Stack Developer'], ['Analytics Circle', 'Full Stack Developer Intern']].map(([name, role]) => <article key={name} className="bg-[#111114] p-6"><BriefcaseBusiness className="h-5 w-5 text-[#fb7185]" /><h3 className="mt-8 text-xl font-bold">{name}</h3><p className="mt-2 text-sm text-zinc-400">{role}</p></article>)}
        </div>
      </section>
      <section className="public-section mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">EDUCATION & ACHIEVEMENTS</p><h2 className="mt-3 text-3xl font-bold">Credentials</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">{[['B.Tech', 'Computer Science and Engineering'], ['PDM University', 'Academic CGPA: 8.63'], ['GATE 2026', 'Qualified']].map(([title, detail]) => <div key={title} className="rounded-2xl border border-[#27272a] bg-[#111114] p-6"><GraduationCap className="h-5 w-5 text-[#fb7185]" /><h3 className="mt-8 font-bold">{title}</h3><p className="mt-2 text-sm text-zinc-400">{detail}</p></div>)}</div>
      </section>
      <section className="public-section mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="text-xs font-bold tracking-[0.18em] text-[#fb7185]">WHAT I'M BUILDING</p><h2 className="mt-3 text-3xl font-bold">Selected projects</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">{[['ResourceHub', 'A structured learning resource-sharing platform for organizing educational batches, modules, files, datasets and notes.', 'React · Node.js · MongoDB'], ['Analytics Circle', 'A data analytics and AI learning platform with educational and technology-related services.', 'Education · Analytics · AI'], ['Portfolio', 'A personal professional website.', 'Web Development']].map(([name, description, stack]) => <article key={name} className="resource-card rounded-2xl border border-[#27272a] bg-[#111114] p-6"><h3 className="text-xl font-bold">{name}</h3><p className="mt-4 min-h-20 text-sm leading-6 text-zinc-400">{description}</p><p className="mt-6 text-xs text-zinc-500">{stack}</p></article>)}</div>
      </section>
      <section className="border-y border-[#27272a] bg-[#111114]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-12 lg:flex-row lg:items-center lg:px-8"><div><p className="text-2xl font-bold">Let's Connect and Build Something Useful.</p><p className="mt-2 text-sm text-zinc-500">Available for projects, collaboration and useful conversations.</p></div><Link to="/links" className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#e11d48] px-5 font-semibold">View Contact Links <ArrowRight className="h-4 w-4" /></Link></div>
      </section>
    </div>
  );
}
