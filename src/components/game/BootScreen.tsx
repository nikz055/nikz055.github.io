"use client";

import { useEffect, useState } from "react";
import { profile } from "@/data/portfolio";
import { iconURL } from "@/lib/textures";

// Title screen: the world "generates" behind a block progress bar, then Play / Recruiter mode.
const STAGES = ["Shaping terrain", "Growing trees", "Building stations", "Hiding ores", "Spawning player"];
const TIPS = [
  "Press ` to open the terminal.",
  "Some blocks break. Some blocks hide secrets.",
  "In a hurry? Recruiter mode has everything on one page.",
  "The Mine has a mini-game. Diamonds are worth 50.",
];

export default function BootScreen({ onDone, onRecruiter }: { onDone: () => void; onRecruiter: () => void }) {
  const [progress, setProgress] = useState(0);
  const [tip] = useState(() => {
    const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse), (max-width: 639px)").matches;
    const pool = touch ? TIPS.filter((t) => !t.includes("`")) : TIPS;
    return pool[Math.floor(Math.random() * pool.length)];
  });
  const ready = progress >= 100;

  useEffect(() => {
    if (ready) return;
    const t = setTimeout(() => setProgress((p) => Math.min(100, p + 4 + Math.random() * 9)), 70);
    return () => clearTimeout(t);
  }, [progress, ready]);

  useEffect(() => {
    if (!ready) return;
    const go = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      // swallow the key so it doesn't also act in the world (e.g. Enter opening a panel)
      e.preventDefault();
      e.stopImmediatePropagation();
      onDone();
    };
    window.addEventListener("keydown", go, true);
    return () => window.removeEventListener("keydown", go, true);
  }, [ready, onDone]);

  const stage = STAGES[Math.min(STAGES.length - 1, Math.floor((progress / 100) * STAGES.length))];
  const dirt = iconURL("d");
  const grass = iconURL("g");

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center p-6 text-center [image-rendering:pixelated]"
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.7)), url(${grass}), url(${dirt})`,
        backgroundSize: "auto, 64px 64px, 64px 64px",
        backgroundRepeat: "repeat, repeat-x, repeat",
        backgroundPosition: "0 0, 0 0, 0 64px",
      }}
    >
      <h1 className="pixel-title text-5xl text-white drop-shadow-[4px_4px_0_#000] sm:text-7xl">{profile.name}</h1>
      <p className="mt-3 font-pixel text-base text-[#f5c542] drop-shadow-[2px_2px_0_#000] sm:text-xl">{profile.motto}</p>

      <div className="mt-10 w-[min(86vw,420px)]">
        <div className="mb-2 font-pixel text-sm text-white drop-shadow-[2px_2px_0_#000]">
          {ready ? "World ready" : `${stage}…`}
        </div>
        <div className="flex h-5 gap-[3px] border-2 border-black bg-black/70 p-[3px]" aria-label={`Loading ${Math.round(progress)}%`}>
          {Array.from({ length: 20 }, (_, i) => (
            <span key={i} className={`flex-1 ${i < Math.round(progress / 5) ? "bg-[#7ee03c]" : "bg-white/10"}`} />
          ))}
        </div>
      </div>

      <div className={`mt-8 flex flex-col gap-3 transition-opacity duration-300 sm:flex-row ${ready ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <button autoFocus={ready} onClick={onDone} className="mc-btn w-56 px-6 py-3 font-pixel text-lg">
          ▶ Play
        </button>
        <button onClick={onRecruiter} className="mc-btn w-56 px-6 py-3 font-pixel text-lg">
          📄 Recruiter mode
        </button>
      </div>

      <p className="absolute bottom-6 max-w-md px-4 font-mono text-xs text-white/75">Tip: {tip}</p>
    </div>
  );
}
