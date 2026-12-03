"use client";

import { useEffect, useState } from "react";
import {
  about, certifications, education, leetcodeFallback, profile, projects, publications, quests, rarityColor, recipes, skills, stations,
  type StationId,
} from "@/data/portfolio";
import { iconURL, playerFrame } from "@/lib/textures";
import { sfx } from "@/lib/sound";
import { useGame } from "./GameProvider";
import MineGame from "./MineGame";

const ICONS: Record<StationId, string> = {
  spawn: "grass", about: "planks", library: "book", quests: "questboard",
  vault: "chest", crafting: "crafting", mine: "diamond", mailbox: "mailbox",
};

export function Icon({ name, size = 20, className = "" }: { name: string; size?: number; className?: string }) {
  // Only rendered on the client (panels, toasts, hotbar), so the texture can be built during render.
  const src = typeof document === "undefined" ? "" : iconURL(name);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src || undefined} alt="" width={size} height={size} className={`inline-block [image-rendering:pixelated] ${className}`} />
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 mt-6 font-pixel text-base uppercase tracking-wide text-[var(--ink-soft)] first:mt-0">{children}</h3>;
}

function Avatar({ size = 120 }: { size?: number }) {
  const [photoOk, setPhotoOk] = useState(true);
  const src = typeof document === "undefined" ? "" : (playerFrame("idle")?.toDataURL() ?? "");
  return (
    <div className="flex items-end gap-3">
      {photoOk && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="me.jpg"
          alt={profile.name}
          onError={() => setPhotoOk(false)}
          className="slot object-cover"
          style={{ width: size, height: size }}
        />
      )}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="Pixel avatar" className="slot bg-[#7fb3e6] object-contain p-1 [image-rendering:pixelated]" style={{ width: size * 0.6, height: size }} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Spawn
function SpawnPanel() {
  const { travelTo, closePanel, setRecruiter, setTerminalOpen } = useGame();
  return (
    <div>
      <p className="para text-[var(--ink)]">
        Welcome! This is my portfolio, built as a small blocky world. Each building holds a part of my work. Walk to it and press{" "}
        <kbd className="kbd">E</kbd>, or click it.
      </p>
      <SectionTitle>Controls</SectionTitle>
      <ul className="grid gap-1.5 text-sm sm:grid-cols-2">
        <li><kbd className="kbd">←</kbd> <kbd className="kbd">→</kbd> or scroll: walk</li>
        <li><kbd className="kbd">Space</kbd>: jump</li>
        <li><kbd className="kbd">E</kbd>: open the nearest building</li>
        <li><kbd className="kbd">`</kbd>: open the terminal</li>
        <li>Left-click a block: break it</li>
        <li>Right-click: place a block · <kbd className="kbd">1</kbd>–<kbd className="kbd">9</kbd> pick one</li>
      </ul>
      <SectionTitle>Fast travel</SectionTitle>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stations.slice(1).map((s) => (
          <button
            key={s.id}
            className="mc-btn flex flex-col items-center gap-1 px-2 py-2 text-center"
            onClick={() => { closePanel(); travelTo(s.id); }}
          >
            <Icon name={ICONS[s.id]} size={28} />
            <span className="font-pixel text-xs">{s.label}</span>
            <span className="text-[11px] opacity-75">{s.blurb}</span>
          </button>
        ))}
      </div>
      <SectionTitle>In a hurry?</SectionTitle>
      <div className="flex flex-wrap gap-2">
        <button className="mc-btn px-3 py-2 font-pixel text-sm" onClick={() => { closePanel(); setRecruiter(true); }}>📄 Recruiter mode</button>
        <a className="mc-btn px-3 py-2 font-pixel text-sm" href={profile.links.resume} target="_blank" rel="noreferrer">⬇ Résumé PDF</a>
        <button className="mc-btn px-3 py-2 font-pixel text-sm" onClick={() => { closePanel(); setTerminalOpen(true); }}>&gt;_ Terminal</button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- About
function AboutPanel() {
  return (
    <div className="grid gap-6 md:grid-cols-[auto_1fr]">
      <div className="space-y-3">
        <Avatar />
        <div className="slot space-y-1 p-3 text-sm">
          <div><span className="opacity-70">Name</span> <b>{profile.name}</b></div>
          <div><span className="opacity-70">Class</span> AI Engineer</div>
          <div><span className="opacity-70">Guild</span> Amrita, Coimbatore</div>
          <div>
            <span className="opacity-70">Status</span> <span className="text-[var(--good)]">{profile.status}</span>
            <span className="mt-0.5 block text-xs leading-snug">{profile.roles}</span>
          </div>
        </div>
      </div>
      <div>
        {about.paragraphs.map((p, i) => (
          <p key={i} className="para mb-3 leading-relaxed">{p}</p>
        ))}
        <SectionTitle>Attributes</SectionTitle>
        <div className="space-y-2">
          {about.stats.map((s) => (
            <div key={s.label} className="grid grid-cols-[12.5rem_1fr] items-center gap-2 text-sm">
              <span>{s.label}</span>
              <div className="flex gap-0.5" aria-label={`${s.value} out of 10`}>
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} className={`h-3.5 flex-1 border border-black/50 ${i < s.value ? "bg-[var(--xp)]" : "bg-black/25"}`} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <SectionTitle>Interests</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {about.traits.map((t) => <span key={t} className="tag">{t}</span>)}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Library
function LibraryPanel() {
  return (
    <div>
      <SectionTitle>Advancements: education</SectionTitle>
      <div className="relative space-y-3 pl-6 before:absolute before:bottom-4 before:left-2 before:top-4 before:w-1 before:bg-[var(--ink-soft)]/40">
        {education.map((e) => (
          <div key={e.degree} className="slot relative p-3">
            <span className="absolute -left-[22px] top-4 h-3 w-3 border-2 border-black bg-[var(--xp)]" />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <b className="font-pixel text-sm">{e.degree}</b>
              <span className="text-xs opacity-75">{e.period}</span>
            </div>
            <div className="text-sm text-[var(--accent)]">{e.institution}</div>
            <div className="mt-1 text-sm opacity-85">{e.details}</div>
          </div>
        ))}
      </div>

      <SectionTitle>Enchanted books: publications</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        {publications.map((p) => (
          <a key={p.title} href={p.link} target="_blank" rel="noreferrer" className="slot group flex gap-3 p-3 hover:brightness-110">
            <span className="enchant mt-0.5 shrink-0"><Icon name="book" size={32} /></span>
            <span>
              <span className="block text-sm font-semibold leading-snug group-hover:underline">{p.title}</span>
              <span className="mt-1 block text-xs opacity-75">{p.venue}, {p.year}</span>
            </span>
          </a>
        ))}
      </div>

      <SectionTitle>Certificates</SectionTitle>
      <div className="flex flex-wrap gap-2">
        {certifications.map((c) => {
          const inner = (
            <>
              <Icon name="gold" size={20} />
              <span><span className="block font-pixel text-[11px] text-yellow-300">Advancement made!</span>{c.name} · {c.issuer}</span>
            </>
          );
          return c.link ? (
            <a key={c.name} href={c.link} target="_blank" rel="noreferrer" className="toast-like flex items-center gap-2 px-3 py-2 text-sm hover:brightness-110">{inner}</a>
          ) : (
            <span key={c.name} className="toast-like flex items-center gap-2 px-3 py-2 text-sm">{inner}</span>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Quests
function QuestsPanel() {
  return (
    <div className="space-y-4">
      {quests.map((q) => (
        <div key={q.title} className="paper p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-pixel text-xs uppercase tracking-wider opacity-70">{q.kind}</span>
            <span className={`border-2 border-black px-2 py-0.5 font-pixel text-[11px] ${q.status === "completed" ? "bg-[#5fd35f] text-black" : "bg-[#f5c542] text-black"}`}>
              {q.status === "completed" ? "✔ Completed" : "◆ In progress"}
            </span>
          </div>
          <h4 className="mt-1 font-pixel text-lg leading-tight">{q.title}</h4>
          <div className="text-sm opacity-80">{q.org} · {q.period}</div>
          <ul className="mt-3 space-y-1.5 text-sm">
            {q.objectives.map((o) => (
              <li key={o} className="flex gap-2">
                <span className="mt-0.5 shrink-0">{q.status === "completed" ? "☑" : "☐"}</span>
                <span>{o}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 text-sm"><span className="font-pixel text-xs">Reward:</span> {q.reward}</div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- Vault
function VaultPanel() {
  const { unlock } = useGame();
  const [sel, setSel] = useState(projects[0].id);
  const p = projects.find((x) => x.id === sel)!;
  useEffect(() => {
    if (p.rarity === "legendary") unlock("treasure");
  }, [p, unlock]);
  const slots = Array.from({ length: 18 }, (_, i) => projects[i] ?? null);
  return (
    <div className="grid gap-5 md:grid-cols-[auto_1fr]">
      <div>
        <div className="mb-2 font-pixel text-xs opacity-75">Chest · {projects.length} items</div>
        <div className="grid w-fit grid-cols-6 gap-1 bg-[var(--slot-edge)] p-1 md:grid-cols-3">
          {slots.map((it, i) =>
            it ? (
              <button
                key={it.id}
                onClick={() => { setSel(it.id); sfx.click(); }}
                onMouseEnter={() => setSel(it.id)}
                title={it.title}
                className={`slot relative flex h-14 w-14 items-center justify-center ${sel === it.id ? "outline outline-2 outline-white" : ""}`}
              >
                <Icon name={it.icon} size={36} className={it.rarity === "legendary" ? "enchant" : ""} />
                <span className="absolute bottom-0.5 right-1 h-1.5 w-1.5" style={{ background: rarityColor[it.rarity] }} />
              </button>
            ) : (
              <span key={`e${i}`} className={`slot h-14 w-14 ${i >= 6 ? "max-md:hidden" : ""}`} />
            ),
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-0.5 font-pixel text-[11px] md:block md:space-y-0.5">
          {(["legendary", "epic", "rare", "uncommon"] as const).map((r) => (
            <div key={r} style={{ color: rarityColor[r] }} className="capitalize drop-shadow-[1px_1px_0_#000]">■ {r}</div>
          ))}
        </div>
      </div>

      <div className="tooltip-box p-4">
        <div className="font-pixel text-lg leading-tight drop-shadow-[2px_2px_0_#000]" style={{ color: rarityColor[p.rarity] }}>{p.title}</div>
        <div className="font-pixel text-xs text-[#aaaaff]"><span className="capitalize">{p.rarity}</span> · {p.period}</div>
        <p className="mt-2 text-sm italic text-[#c8c8c8]">{p.short}</p>
        <p className="para mt-3 text-sm text-white">{p.description}</p>
        <ul className="mt-3 space-y-1 text-sm text-[#55ff55]">
          {p.stats.map((s) => <li key={s}>+ {s}</li>)}
        </ul>
        {p.status && <div className="mt-2 text-sm text-[#ffaa00]">⚑ {p.status}</div>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.tech.map((t) => <span key={t} className="border border-[#5555ff]/60 px-1.5 py-0.5 font-mono text-[11px] text-[#aaaaff]">{t}</span>)}
        </div>
        {p.links.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="mc-btn px-3 py-1.5 font-pixel text-xs">{l.label} ↗</a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Crafting
function abbrev(s: string) {
  const parts = s.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return s.length <= 4 ? s : s.slice(0, 2);
}

function SkillSlot({ name, big = false, compact = false }: { name: string; big?: boolean; compact?: boolean }) {
  const size = big ? "h-20 w-20" : compact ? "h-14 w-14" : "h-16 w-[4.5rem]";
  return (
    <span title={name} className={`slot flex shrink-0 flex-col items-center justify-center px-1 text-center ${size}`}>
      <span className={`font-pixel leading-none ${big ? "text-lg" : "text-sm"}`}>{abbrev(name)}</span>
      <span className="mt-1 max-w-full break-words text-[10px] leading-tight opacity-85">{name}</span>
    </span>
  );
}

function CraftingPanel() {
  const [i, setI] = useState(0);
  const r = recipes[i];
  return (
    <div>
      <SectionTitle>Recipes</SectionTitle>
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="grid grid-cols-3 gap-1 bg-[var(--slot-edge)] p-1">
          {Array.from({ length: 9 }, (_, k) =>
            k === 3 ? <SkillSlot key={k} name={r.a} compact /> : k === 4 ? <SkillSlot key={k} name={r.b} compact /> : <span key={k} className="slot h-14 w-14" />,
          )}
        </div>
        <span className="font-pixel text-2xl opacity-80 sm:text-3xl">➜</span>
        <div className="flex flex-col items-center gap-1">
          <SkillSlot name={r.result} big />
          <span className="max-w-[9rem] text-center text-xs opacity-80">{r.note}</span>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <button className="mc-btn px-3 py-1 font-pixel text-sm" onClick={() => { setI((i - 1 + recipes.length) % recipes.length); sfx.click(); }}>◀</button>
        <span className="font-pixel text-xs">Recipe {i + 1}/{recipes.length}</span>
        <button className="mc-btn px-3 py-1 font-pixel text-sm" onClick={() => { setI((i + 1) % recipes.length); sfx.click(); }}>▶</button>
      </div>

      <SectionTitle>Inventory</SectionTitle>
      <div className="space-y-3">
        {skills.map((g) => (
          <div key={g.group}>
            <div className="mb-1 font-pixel text-xs opacity-75">{g.group}</div>
            <div className="flex flex-wrap gap-1">
              {g.items.map((s) => <SkillSlot key={s} name={s} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Mine
function MinePanel() {
  const [lc, setLc] = useState(leetcodeFallback);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const ctl = new AbortController();
    fetch("https://leetcode-stats-api.herokuapp.com/nikhilrajiv580", { signal: ctl.signal })
      .then((r) => r.json())
      .then((d) => {
        if (d.status === "success") {
          setLc({ solved: d.totalSolved, easy: d.easySolved, medium: d.mediumSolved, hard: d.hardSolved });
          setLive(true);
        }
      })
      .catch(() => {});
    return () => ctl.abort();
  }, []);
  const ores = [
    { icon: "emerald", label: "Easy", n: lc.easy },
    { icon: "gold", label: "Medium", n: lc.medium },
    { icon: "diamond", label: "Hard", n: lc.hard },
  ];
  return (
    <div>
      <SectionTitle>Ores mined on LeetCode</SectionTitle>
      <a href={profile.links.leetcode} target="_blank" rel="noreferrer" className="flex flex-wrap items-center gap-3">
        <span className="slot px-4 py-3 text-center">
          <span className="block font-pixel text-2xl">{lc.solved}</span>
          <span className="text-xs opacity-75">solved</span>
        </span>
        {ores.map((o) => (
          <span key={o.label} className="slot flex items-center gap-2 px-3 py-2">
            <Icon name={o.icon} size={28} />
            <span><span className="block font-pixel text-lg leading-none">{o.n}</span><span className="text-xs opacity-75">{o.label}</span></span>
          </span>
        ))}
        <span className="text-xs opacity-60">{live ? "live" : "cached"} · open profile ↗</span>
      </a>
      <SectionTitle>Mini-game: Gradient Mine</SectionTitle>
      <MineGame />
    </div>
  );
}

// ---------------------------------------------------------------- Mailbox
function MailboxPanel() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${name || "your portfolio"}`)}&body=${encodeURIComponent(msg)}`;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="paper p-4">
        <h4 className="font-pixel text-lg">Write a letter</h4>
        <p className="text-sm font-semibold text-[var(--good)]">{profile.status}</p>
        <p className="text-sm">{profile.roles}</p>
        <p className="mb-3 mt-2 text-sm opacity-80">This opens your email app with the letter filled in.</p>
        <label className="mb-1 block font-pixel text-xs">Your name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className="field mb-3 w-full" placeholder="Steve from Acme" />
        <label className="mb-1 block font-pixel text-xs">Message</label>
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} className="field mb-3 h-28 w-full resize-none" placeholder="We'd love to talk about a role…" />
        <a href={href} className="mc-btn inline-block px-4 py-2 font-pixel text-sm">✉ Send via email</a>
      </div>
      <div className="space-y-2">
        {[
          { label: "Email", value: profile.email, href: `mailto:${profile.email}`, icon: "mailbox" },
          { label: "LinkedIn", value: "in/nikhil-rajiv", href: profile.links.linkedin, icon: "book" },
          { label: "GitHub", value: `@${profile.handle}`, href: profile.links.github, icon: "crafting" },
          { label: "LeetCode", value: "nikhilrajiv580", href: profile.links.leetcode, icon: "gold" },
          { label: "Résumé", value: "PDF on Google Drive", href: profile.links.resume, icon: "questboard" },
        ].map((l) => (
          <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="slot flex items-center gap-3 p-3 hover:brightness-110">
            <Icon name={l.icon} size={28} />
            <span>
              <span className="block font-pixel text-sm">{l.label}</span>
              <span className="text-sm opacity-80">{l.value}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

const PANELS: Record<StationId, { title: string; body: () => React.ReactElement }> = {
  spawn: { title: "Spawn point", body: SpawnPanel },
  about: { title: "Character sheet", body: AboutPanel },
  library: { title: "Library", body: LibraryPanel },
  quests: { title: "Quest board", body: QuestsPanel },
  vault: { title: "Treasure vault", body: VaultPanel },
  crafting: { title: "Crafting table", body: CraftingPanel },
  mine: { title: "The Mine", body: MinePanel },
  mailbox: { title: "Mailbox", body: MailboxPanel },
};

export default function Panels() {
  const { panel, closePanel, travelTo, openPanel } = useGame();
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement;
      const typing = tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA";
      if (e.key === "Escape" || (!typing && e.key.toLowerCase() === "e")) {
        e.preventDefault();
        e.stopPropagation();
        closePanel();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [panel, closePanel]);

  if (!panel) return null;
  const { title, body: Body } = PANELS[panel];
  const idx = stations.findIndex((s) => s.id === panel);
  const go = (d: number) => {
    const next = stations[(idx + d + stations.length) % stations.length].id;
    travelTo(next);
    openPanel(next);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 p-2 sm:p-6" onClick={closePanel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="mc-panel flex max-h-[92vh] w-full max-w-4xl flex-col animate-[popIn_0.18s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center gap-3 border-b-4 border-black/20 px-4 py-3">
          <Icon name={ICONS[panel]} size={28} />
          <h2 className="pixel-title flex-1 text-lg leading-tight sm:text-2xl">{title}</h2>
          <button aria-label="Previous station" className="mc-btn h-9 w-9 font-pixel" onClick={() => go(-1)}>◀</button>
          <button aria-label="Next station" className="mc-btn h-9 w-9 font-pixel" onClick={() => go(1)}>▶</button>
          <button aria-label="Close" className="mc-btn h-9 w-9 font-pixel" onClick={closePanel}>✕</button>
        </header>
        <div className="overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <Body />
        </div>
      </div>
    </div>
  );
}
