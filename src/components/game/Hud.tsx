"use client";

import { useState } from "react";
import { stations } from "@/data/portfolio";
import { BLOCKS } from "@/lib/textures";
import { ACHIEVEMENTS, useGame } from "./GameProvider";
import { Icon } from "./Panels";

function HudButton({ label, onClick, children, active = false }: { label: string; onClick: () => void; children: React.ReactNode; active?: boolean }) {
  return (
    <button aria-label={label} title={label} onClick={onClick} className={`mc-btn flex h-10 min-w-10 items-center justify-center px-2 font-pixel text-sm ${active ? "mc-btn-on" : ""}`}>
      {children}
    </button>
  );
}

export default function Hud() {
  const g = useGame();
  const [menu, setMenu] = useState(false);
  const explored = g.visited.size;
  const inv = Object.entries(g.inventory);

  return (
    <>
      {/* XP / exploration */}
      <div className="fixed left-3 top-3 z-30 w-[min(40vw,300px)] select-none max-sm:w-[calc(100vw-24px)]">
        <div className="flex items-end justify-between font-pixel text-xs text-white drop-shadow-[2px_2px_0_#000]">
          <span>LVL {g.unlocked.size}</span>
          <span>Explored {explored}/{stations.length}</span>
        </div>
        <div className="mt-1 h-3 border-2 border-black bg-black/60">
          <div className="h-full bg-[var(--xp)] transition-all duration-500" style={{ width: `${(explored / stations.length) * 100}%` }} />
        </div>
      </div>

      {/* Toolbar */}
      <div className="fixed right-3 top-3 z-30 flex flex-wrap justify-end gap-1.5 max-sm:left-3 max-sm:top-11 max-sm:justify-start">
        <div className="relative">
          <HudButton label="Stations" onClick={() => setMenu((m) => !m)} active={menu}>☰<span className="ml-1.5 hidden md:inline">Stations</span></HudButton>
          {menu && (
            <div className="mc-panel absolute right-0 mt-1.5 w-56 p-1.5">
              {stations.map((s) => (
                <button
                  key={s.id}
                  className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-black/15"
                  onClick={() => { g.travelTo(s.id); setMenu(false); }}
                >
                  <span className={`h-2 w-2 ${g.visited.has(s.id) ? "bg-[var(--good)]" : "bg-black/30"}`} />
                  <span className="font-pixel text-xs">{s.label}</span>
                  <span className="ml-auto text-[11px] opacity-60">{s.blurb.split(",")[0]}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <HudButton label={`Achievements ${g.unlocked.size} of ${ACHIEVEMENTS.length}`} onClick={() => g.setShowAchievements(true)}>
          🏆<span className="ml-1">{g.unlocked.size}/{ACHIEVEMENTS.length}</span>
        </HudButton>
        <HudButton label={g.night ? "Switch to day" : "Switch to night"} onClick={() => g.setNight(!g.night)}>{g.night ? "☾" : "☀"}</HudButton>
        <HudButton label={g.sound ? "Mute sound" : "Turn sound on"} onClick={() => g.setSound(!g.sound)} active={g.sound}>{g.sound ? "🔊" : "🔈"}</HudButton>
        <HudButton label={g.musicOn ? "Stop music" : "Play music"} onClick={() => g.setMusic(!g.musicOn)} active={g.musicOn}>♪</HudButton>
        <HudButton label="Terminal (`)" onClick={() => g.setTerminalOpen(!g.terminalOpen)} active={g.terminalOpen}>&gt;_</HudButton>
        <HudButton label="Recruiter mode" onClick={() => g.setRecruiter(true)}>📄<span className="ml-1.5 hidden md:inline">Recruiter mode</span></HudButton>
      </div>

      {/* Hotbar of collected blocks */}
      {inv.length > 0 && !g.panel && (
        <div className="fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 gap-0.5 bg-black/50 p-1 max-sm:bottom-20">
          {inv.slice(0, 9).map(([c, n], i) => (
            <button
              key={c}
              title={`${BLOCKS[c]?.name ?? c} (${i + 1})`}
              onClick={() => g.setSelected(c)}
              className={`slot relative flex h-11 w-11 items-center justify-center ${g.selected === c ? "outline outline-[3px] outline-white" : ""}`}
            >
              <Icon name={c} size={28} />
              <span className="absolute bottom-0 right-0.5 font-pixel text-[11px] text-white drop-shadow-[1px_1px_0_#000]">{n}</span>
            </button>
          ))}
        </div>
      )}

      {/* Achievement toasts */}
      <div className="pointer-events-none fixed right-3 top-16 z-50 flex flex-col gap-2 max-sm:top-24">
        {g.toasts.map((t) => {
          const a = ACHIEVEMENTS.find((x) => x.id === t.id)!;
          return (
            <div key={t.key} className="toast-like flex w-72 items-center gap-3 px-3 py-2 animate-[slideIn_0.3s_ease-out]">
              <Icon name={a.icon} size={32} />
              <div>
                <div className="font-pixel text-xs text-yellow-300">Achievement unlocked!</div>
                <div className="text-sm text-white">{a.title}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Achievements list */}
      {g.showAchievements && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3" onClick={() => g.setShowAchievements(false)}>
          <div className="mc-panel w-full max-w-lg p-4" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Achievements">
            <div className="mb-3 flex items-center">
              <h2 className="pixel-title flex-1 text-xl">Achievements {g.unlocked.size}/{ACHIEVEMENTS.length}</h2>
              <button aria-label="Close" className="mc-btn h-9 w-9 font-pixel" onClick={() => g.setShowAchievements(false)}>✕</button>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {ACHIEVEMENTS.map((a) => {
                const got = g.unlocked.has(a.id);
                const secret = !got && (a.id === "konami" || a.id === "sudo");
                return (
                  <div key={a.id} className={`slot flex items-center gap-3 p-2 ${got ? "" : "opacity-55 grayscale"}`}>
                    <Icon name={a.icon} size={28} />
                    <div>
                      <div className="font-pixel text-xs">{secret ? "???" : a.title}</div>
                      <div className="text-xs opacity-80">{secret ? "A secret. Try the terminal, or old-school cheat codes." : a.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            <button
              className="mt-3 text-xs underline opacity-70"
              onClick={() => {
                localStorage.removeItem("nr.achievements");
                localStorage.removeItem("nr.visited");
                window.location.reload();
              }}
            >
              Reset progress
            </button>
          </div>
        </div>
      )}
    </>
  );
}
