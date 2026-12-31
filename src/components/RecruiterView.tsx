"use client";

import { useState } from "react";
import {
  ArrowLeft, Award, BookOpen, Briefcase, ExternalLink, FileDown, FlaskConical, Github, GraduationCap, Linkedin, Mail,
  MapPin, Printer, Sparkles, Users, Wrench,
} from "lucide-react";
import {
  about, certifications, education, profile, projects, publications, quests, skills,
} from "@/data/portfolio";

// Plain, printable résumé view of the same content, ordered the way recruiters scan:
// who + contact → about → projects → experience → supporting details.
export default function RecruiterView({ onExit }: { onExit?: () => void }) {
  const work = quests.filter((q) => q.category === "work");
  const featured = projects.filter((p) => p.featured);
  const more = projects.filter((p) => !p.featured);
  const leadership = quests.filter((q) => q.category === "leadership");

  return (
    <div className="recruiter min-h-screen bg-slate-50 text-slate-700 print:bg-white">
      {/* Top bar */}
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 text-sm sm:px-6">
          {onExit && (
            <button onClick={onExit} className="btn-ghost">
              <ArrowLeft size={16} /> <span className="hidden sm:inline">Back to the world</span><span className="sm:hidden">World</span>
            </button>
          )}
          <span className="ml-1 hidden text-slate-400 md:inline">Recruiter mode · everything on one page</span>
          <div className="ml-auto flex gap-2">
            <button onClick={() => window.print()} className="btn-ghost"><Printer size={16} /> <span className="hidden sm:inline">Print</span></button>
            <a href={profile.links.resume} target="_blank" rel="noreferrer" className="btn-primary"><FileDown size={16} /> Resume</a>
          </div>
        </div>
        {/* Jump links on phones, where the sidebar ends up far below */}
        <nav aria-label="Sections" className="no-scrollbar flex gap-1.5 overflow-x-auto px-3 pb-2.5 lg:hidden">
          {[["about", "About"], ["projects", "Projects"], ["experience", "Experience"], ["skills", "Skills"], ["education", "Education"], ["certificates", "Certificates"], ["publications", "Publications"]].map(([id, label]) => (
            <a key={id} href={`#${id}`} className="chip shrink-0 py-1">{label}</a>
          ))}
        </nav>
      </div>

      <main className="mx-auto max-w-6xl px-3 pb-16 pt-4 sm:px-6 sm:pt-8 print:max-w-none print:p-0">
        {/* Header */}
        <header className="card flex flex-col gap-5 p-5 sm:p-8 md:flex-row md:items-center print:border-0 print:p-0 print:shadow-none">
          <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-6">
          <Portrait />
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{profile.name}</h1>
            <p className="mt-1 text-base font-medium text-slate-600 sm:text-lg">
              {/* break only between roles, never inside one */}
              {profile.title.split(" · ").map((r, i) => (
                <span key={r}>{i > 0 && <span className="text-slate-300"> · </span>}<span className="whitespace-nowrap">{r}</span></span>
              ))}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
              <span className="inline-flex items-center gap-1.5"><MapPin size={15} /> {profile.location}</span>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700 ring-1 ring-emerald-200">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> {profile.status}
              </span>
              <span className="hidden sm:inline">{profile.roles}</span>
            </div>
          </div>
          </div>
          <nav aria-label="Contact" className="flex flex-col gap-2 sm:flex-row sm:flex-wrap md:w-60 md:flex-col">
            <ContactLink href={`mailto:${profile.email}`} icon={<Mail size={16} />} label={profile.email} />
            <ContactLink href={profile.links.linkedin} icon={<Linkedin size={16} />} label="linkedin.com/in/nikhil-rajiv" />
            <ContactLink href={profile.links.github} icon={<Github size={16} />} label={`github.com/${profile.handle}`} />
          </nav>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] print:block">
          {/* Main column */}
          <div className="space-y-6">
            <Section id="about" title="About" icon={<Sparkles size={18} />}>
              {about.paragraphs.map((p) => <p key={p} className="para mb-3 leading-relaxed last:mb-0">{p}</p>)}
            </Section>

            <Section id="projects" title="Projects" icon={<FlaskConical size={18} />}>
              <div className="space-y-4">
                {featured.map((p, i) => (
                  <article key={p.id} className={`rounded-xl border p-4 sm:p-5 print:break-inside-avoid ${i === 0 ? "border-emerald-200 bg-emerald-50/40" : "border-slate-200"}`}>
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                      <div>
                        <h3 className="text-lg font-semibold text-slate-900">{p.title}</h3>
                        <p className="text-sm text-slate-500">{p.short}</p>
                      </div>
                      <span className="text-sm text-slate-400">{p.period}</span>
                    </div>
                    <p className="para mt-3 text-[15px] leading-relaxed">{p.description}</p>
                    <ul className="mt-3 space-y-1.5 text-[15px]">
                      {p.stats.map((s) => (
                        <li key={s} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />{s}</li>
                      ))}
                    </ul>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {p.tech.map((t) => <span key={t} className="chip">{t}</span>)}
                      {p.status && <span className="chip">{p.status}</span>}
                    </div>
                    {p.links.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {p.links.map((l) => (
                          <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link-btn">{l.label} <ExternalLink size={13} /></a>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
              <h3 className="mb-1 mt-6 text-xs font-semibold uppercase tracking-wider text-slate-400">More projects</h3>
              <ul className="divide-y divide-slate-200">
                {more.map((p) => (
                  <li key={p.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 print:break-inside-avoid">
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-900">{p.title}</span>
                      {p.status && <span className="chip ml-2">{p.status}</span>}
                      <p className="text-sm text-slate-500">{p.short}</p>
                    </div>
                    {p.links.length > 0 && (
                      <div className="flex shrink-0 flex-wrap gap-2">
                        {p.links.map((l) => (
                          <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link-btn">{l.label} <ExternalLink size={13} /></a>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="experience" title="Experience" icon={<Briefcase size={18} />}>
              {work.map((q) => <Role key={q.title} q={q} />)}
            </Section>

            <Section id="leadership" title="Leadership" icon={<Users size={18} />}>
              {leadership.map((q) => <Role key={q.title} q={q} />)}
            </Section>

            <Section id="publications" title="Publications" icon={<BookOpen size={18} />}>
              <ul className="space-y-3">
                {publications.map((p) => (
                  <li key={p.title}>
                    <a href={p.link} target="_blank" rel="noreferrer" className="font-medium text-slate-900 hover:text-emerald-700 hover:underline">{p.title}</a>
                    <div className="text-sm text-slate-500">{p.venue} · {p.year}</div>
                  </li>
                ))}
              </ul>
            </Section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <Section id="skills" title="Skills" icon={<Wrench size={18} />}>
              <div className="space-y-4">
                {skills.map((g) => (
                  <div key={g.group}>
                    <div className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">{g.group}</div>
                    <div className="flex flex-wrap gap-1.5">{g.items.map((s) => <span key={s} className="chip">{s}</span>)}</div>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="education" title="Education" icon={<GraduationCap size={18} />}>
              <div className="space-y-4">
                {education.map((e) => (
                  <div key={e.degree}>
                    <div className="font-semibold text-slate-900">{e.degree}</div>
                    <div className="text-sm text-slate-600">{e.institution}</div>
                    <div className="text-sm text-slate-400">{e.period}</div>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">{e.details}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="certificates" title="Certificates" icon={<Award size={18} />}>
              <ul className="space-y-2.5">
                {certifications.map((c) => (
                  <li key={c.name} className="text-sm">
                    {c.link ? (
                      <a href={c.link} target="_blank" rel="noreferrer" className="group inline-flex items-start gap-1 font-medium text-slate-900 hover:text-emerald-700">
                        <span className="group-hover:underline">{c.name}</span> <ExternalLink size={12} className="mt-1 shrink-0 text-slate-400" />
                      </a>
                    ) : (
                      <span className="font-medium text-slate-900">{c.name}</span>
                    )}
                    <div className="text-slate-400">{c.issuer}</div>
                  </li>
                ))}
              </ul>
            </Section>

            <Section id="interests" title="Interests" icon={<Sparkles size={18} />}>
              <div className="flex flex-wrap gap-1.5">{about.traits.map((t) => <span key={t} className="chip">{t}</span>)}</div>
            </Section>
          </aside>
        </div>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6 text-sm text-slate-500 print:hidden">
          <span>Want to talk? <a className="font-medium text-emerald-700 hover:underline" href={`mailto:${profile.email}`}>{profile.email}</a></span>
          {onExit && <button onClick={onExit} className="btn-ghost"><ArrowLeft size={16} /> Back to the world</button>}
        </footer>
      </main>
    </div>
  );
}

function Section({ id, title, icon, children }: { id?: string; title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="card scroll-mt-28 p-4 sm:p-6 print:mt-5 print:border-0 print:p-0 print:shadow-none">
      <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-900">
        <span className="text-emerald-600">{icon}</span>{title}
      </h2>
      {children}
    </section>
  );
}

function Role({ q }: { q: (typeof quests)[number] }) {
  return (
    <div className="mb-5 last:mb-0">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-semibold text-slate-900">{q.title}</h3>
        <span className="text-sm text-slate-400">{q.period}</span>
      </div>
      <div className="text-sm text-slate-500">{q.org}</div>
      <ul className="mt-2 space-y-1.5 text-[15px]">
        {q.objectives.map((o) => (
          <li key={o} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />{o}</li>
        ))}
      </ul>
    </div>
  );
}

function ContactLink({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) {
  return (
    <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" className="contact-link">
      <span className="text-slate-400">{icon}</span><span className="truncate">{label}</span>
    </a>
  );
}

function Portrait() {
  const [ok, setOk] = useState(true);
  const initials = profile.name.split(" ").map((w) => w[0]).join("");
  return ok ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="me.jpg" alt={profile.name} onError={() => setOk(false)} className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-slate-200 sm:h-24 sm:w-24" />
  ) : (
    <div aria-hidden className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white sm:h-24 sm:w-24 sm:text-3xl">{initials}</div>
  );
}
