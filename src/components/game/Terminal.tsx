"use client";

import { useEffect, useRef, useState } from "react";
import {
  about, certifications, education, profile, projects, publications, quests, skills, stations, type StationId,
} from "@/data/portfolio";
import { ACHIEVEMENTS, useGame } from "./GameProvider";

type Line = { kind: "in" | "out" | "err" | "ok"; text: string; href?: string };

const FILES = ["about.txt", "education.txt", "experience.txt", "publications.txt", "skills.txt", "contact.txt", "projects/"];
const COMMANDS = [
  "help", "ls", "cat", "open", "cd", "whoami", "neofetch", "projects", "resume", "contact", "theme", "sound", "music",
  "achievements", "recruiter", "clear", "exit", "history", "date", "echo", "sudo",
];

function fileContent(name: string): string[] | null {
  const n = name.replace(/^\.\//, "").toLowerCase();
  if (n === "about.txt") return [...about.paragraphs, "", `Status: ${profile.status}`, `        ${profile.roles}`];
  if (n === "education.txt") return education.flatMap((e) => [`${e.degree} (${e.period})`, `  ${e.institution}`, `  ${e.details}`]);
  if (n === "experience.txt")
    return quests.flatMap((q) => [`[${q.status === "completed" ? "x" : " "}] ${q.title} · ${q.org} · ${q.period}`, ...q.objectives.map((o) => `    - ${o}`)]);
  if (n === "publications.txt") return [...publications.map((p) => `${p.year}  ${p.title}\n      ${p.venue}`), "", "Certificates:", ...certifications.map((c) => `  * ${c.name} (${c.issuer})`)];
  if (n === "skills.txt") return skills.map((s) => `${s.group.padEnd(12)} ${s.items.join(", ")}`);
  if (n === "contact.txt") return [`email     ${profile.email}`, `linkedin  ${profile.links.linkedin}`, `github    ${profile.links.github}`, `leetcode  ${profile.links.leetcode}`];
  const m = n.match(/^projects\/(.+?)(\.md)?$/);
  if (m) {
    const p = projects.find((x) => x.id === m[1]);
    if (!p) return null;
    return [`# ${p.title}  [${p.rarity}]`, p.description, "", ...p.stats.map((s) => `+ ${s}`), "", `tech: ${p.tech.join(", ")}`, ...p.links.map((l) => `${l.label}: ${l.href}`)];
  }
  return null;
}

const NEOFETCH = (unlocked: number) => [
  "   ▄▄▄▄▄▄▄     nikhil@world",
  "  █ ▀▄▄▀ █    ─────────────",
  "  █▄▄▄▄▄▄█    World:   nikhil.world (blocky, 2D)",
  "   ▀▀  ▀▀     Host:    M.Tech AI, Amrita Coimbatore",
  "              Kernel:  PyTorch",
  "              Shell:   zsh + curiosity",
  "              GPU:     Jetson Nano 2 GB (it's enough)",
  `              Quests:  ${quests.length} · Projects: ${projects.length}`,
  `              Achievements: ${unlocked}/${ACHIEVEMENTS.length}`,
];

export default function Terminal() {
  const g = useGame();
  const [lines, setLines] = useState<Line[]>([
    { kind: "ok", text: "nikhil.world shell. Type 'help' to list commands." },
  ]);
  const [input, setInput] = useState("");
  const [hist, setHist] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (g.terminalOpen) setTimeout(() => inputRef.current?.focus(), 30);
  }, [g.terminalOpen]);
  useEffect(() => endRef.current?.scrollIntoView({ block: "end" }), [lines]);

  const out = (text: string | string[], kind: Line["kind"] = "out") =>
    setLines((l) => [...l, ...(Array.isArray(text) ? text : [text]).flatMap((t) => t.split("\n")).map((t) => ({ kind, text: t }))]);

  const findStation = (arg: string): StationId | null => {
    const a = arg.toLowerCase();
    const s = stations.find((x) => x.id === a || x.sign.toLowerCase() === a || x.label.toLowerCase().includes(a));
    return s ? s.id : null;
  };

  const run = (raw: string) => {
    const cmdline = raw.trim();
    setLines((l) => [...l, { kind: "in", text: cmdline }]);
    if (!cmdline) return;
    setHist((h) => [...h, cmdline]);
    const [cmd, ...args] = cmdline.split(/\s+/);
    const arg = args.join(" ");
    switch (cmd.toLowerCase()) {
      case "help":
        out([
          "ls                    list files",
          "cat <file>            print a file (try: cat about.txt)",
          "projects              list projects · cat projects/<id>",
          "cd <station>          teleport (spawn, about, library, quests, vault, skills, mine, contact)",
          "open <station>        open a station's panel",
          "whoami · neofetch     about me",
          "resume · contact      links",
          "theme day|night · sound on|off · music on|off",
          "achievements · recruiter · history · clear · exit",
        ]);
        break;
      case "ls":
        if (arg.replace(/\/$/, "") === "projects") out(projects.map((p) => `${p.id}.md`).join("   "));
        else out(FILES.join("   "));
        break;
      case "cat": {
        if (!arg) { out("cat: missing file name", "err"); break; }
        const c = fileContent(arg);
        if (!c) out(`cat: ${arg}: no such file`, "err");
        else out(c);
        break;
      }
      case "projects":
        out(projects.map((p) => `${p.id.padEnd(13)} ${p.rarity.padEnd(10)} ${p.title}`));
        break;
      case "cd":
      case "open":
      case "goto": {
        if (!arg || arg === "~") { g.travelTo("spawn"); out("teleported to spawn", "ok"); break; }
        const s = findStation(arg === "skills" ? "crafting" : arg === "contact" ? "mailbox" : arg === "projects" ? "vault" : arg === "experience" ? "quests" : arg);
        if (!s) { out(`${cmd}: no such station: ${arg}`, "err"); break; }
        g.travelTo(s);
        if (cmd === "open") { g.setTerminalOpen(false); g.openPanel(s); }
        else out(`teleported to ${s}`, "ok");
        break;
      }
      case "whoami":
        out([`${profile.name}: ${profile.title}`, profile.tagline]);
        break;
      case "neofetch":
        out(NEOFETCH(g.unlocked.size));
        break;
      case "resume":
        window.open(profile.links.resume, "_blank", "noopener");
        out("opening résumé in a new tab…", "ok");
        break;
      case "contact":
        out(fileContent("contact.txt")!);
        break;
      case "theme":
        if (arg === "day" || arg === "night") { g.setNight(arg === "night"); out(`theme: ${arg}`, "ok"); }
        else out("usage: theme day|night", "err");
        break;
      case "sound":
        if (arg === "on" || arg === "off") { g.setSound(arg === "on"); out(`sound ${arg}`, "ok"); }
        else out("usage: sound on|off", "err");
        break;
      case "music":
        if (arg === "on" || arg === "off") { g.setMusic(arg === "on"); out(`music ${arg}`, "ok"); }
        else out("usage: music on|off", "err");
        break;
      case "achievements":
        out(ACHIEVEMENTS.map((a) => `${g.unlocked.has(a.id) ? "[x]" : "[ ]"} ${g.unlocked.has(a.id) || (a.id !== "sudo" && a.id !== "konami") ? a.title : "???"}`));
        break;
      case "recruiter":
        g.setTerminalOpen(false);
        g.setRecruiter(true);
        break;
      case "history":
        out(hist.map((h, i) => `${String(i + 1).padStart(3)}  ${h}`));
        break;
      case "date":
        out(new Date().toString());
        break;
      case "echo":
        out(arg);
        break;
      case "clear":
        setLines([]);
        break;
      case "exit":
        g.setTerminalOpen(false);
        break;
      case "sudo":
        if (/^hire[- ]?nikhil$/i.test(arg)) {
          out(["[sudo] password for recruiter: ********", "Permission granted. Opening the mailbox…"], "ok");
          g.unlock("sudo");
          setTimeout(() => { g.setTerminalOpen(false); g.travelTo("mailbox"); g.openPanel("mailbox"); }, 1200);
        } else if (/rm\s+-rf/.test(arg)) out("Nice try. The world is protected by bedrock.", "err");
        else out(`sudo: ${arg || "?"}: this incident will be reported (to nobody). Hint: sudo hire-nikhil`, "err");
        break;
      default:
        out(`${cmd}: command not found. Type 'help'.`, "err");
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      run(input);
      setInput("");
      setHIdx(-1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!hist.length) return;
      const i = hIdx < 0 ? hist.length - 1 : Math.max(0, hIdx - 1);
      setHIdx(i);
      setInput(hist[i]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (hIdx < 0) return;
      const i = hIdx + 1;
      if (i >= hist.length) { setHIdx(-1); setInput(""); } else { setHIdx(i); setInput(hist[i]); }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const parts = input.split(" ");
      const last = parts[parts.length - 1];
      const pool = parts.length === 1
        ? COMMANDS
        : ["cat"].includes(parts[0])
          ? [...FILES, ...projects.map((p) => `projects/${p.id}.md`)]
          : ["cd", "open"].includes(parts[0])
            ? ["spawn", "about", "library", "quests", "vault", "skills", "mine", "contact"]
            : [];
      const hits = pool.filter((c) => c.startsWith(last));
      if (hits.length === 1) { parts[parts.length - 1] = hits[0]; setInput(parts.join(" ") + (hits[0].endsWith("/") ? "" : " ")); }
      else if (hits.length > 1) out(hits.join("   "));
    } else if (e.key === "Escape" || e.key === "`") {
      e.preventDefault();
      g.setTerminalOpen(false);
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  if (!g.terminalOpen) return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[45] flex h-[min(62vh,520px)] flex-col border-b-4 border-[#5fd35f]/50 bg-[#0b0f0b]/95 font-mono text-[13px] text-[#c8f7c8] shadow-2xl animate-[dropDown_0.2s_ease-out]" onClick={() => inputRef.current?.focus()}>
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5 font-pixel text-xs text-white/70">
        <span className="h-2.5 w-2.5 bg-[#ff5f56]" /><span className="h-2.5 w-2.5 bg-[#ffbd2e]" /><span className="h-2.5 w-2.5 bg-[#27c93f]" />
        <span className="ml-2">nikhil@world: ~</span>
        <button className="ml-auto hover:text-white" onClick={() => g.setTerminalOpen(false)} aria-label="Close terminal">✕ esc</button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-2">
        {lines.map((l, i) => (
          <div key={i} className={`whitespace-pre-wrap break-words ${l.kind === "err" ? "text-[#ff7a7a]" : l.kind === "ok" ? "text-[#7fd3ff]" : l.kind === "in" ? "text-white" : ""}`}>
            {l.kind === "in" ? <><span className="text-[#5fd35f]">nikhil@world</span>:<span className="text-[#7fd3ff]">~</span>$ {l.text}</> : l.text || " "}
          </div>
        ))}
        <div ref={endRef} className="flex items-center">
          <span className="text-[#5fd35f]">nikhil@world</span>:<span className="text-[#7fd3ff]">~</span>$&nbsp;
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal input"
            className="flex-1 bg-transparent text-white caret-[#5fd35f] outline-none"
          />
        </div>
      </div>
    </div>
  );
}
