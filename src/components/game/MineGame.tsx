"use client";

import { useEffect, useRef, useState } from "react";
import { iconURL } from "@/lib/textures";
import { sfx } from "@/lib/sound";
import { useGame } from "./GameProvider";

const COLS = 9;
const ROWS = 5;
const DURATION = 30;

const ORES = [
  { ch: "o", name: "Coal", pts: 5, w: 40, life: 1600 },
  { ch: "i", name: "Iron", pts: 10, w: 28, life: 1300 },
  { ch: "a", name: "Gold", pts: 20, w: 14, life: 1050 },
  { ch: "D", name: "Diamond", pts: 50, w: 4, life: 850 },
  { ch: "TNT", name: "Exploding gradient", pts: -25, w: 14, life: 1500 },
];

type Cell = { ch: string; until: number } | null;

function pick() {
  const total = ORES.reduce((s, o) => s + o.w, 0);
  let v = Math.random() * total;
  for (const o of ORES) if ((v -= o.w) < 0) return o;
  return ORES[0];
}

export default function MineGame() {
  const { unlock } = useGame();
  const [cells, setCells] = useState<Cell[]>(() => Array(COLS * ROWS).fill(null));
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(DURATION);
  const [state, setState] = useState<"idle" | "play" | "over">("idle");
  const [best, setBest] = useState(() => (typeof window === "undefined" ? 0 : Number(localStorage.getItem("nr.mineBest") ?? 0)));
  const [shake, setShake] = useState(false);
  const [pops, setPops] = useState<{ k: number; i: number; t: string }[]>([]);
  const popKey = useRef(0);
  const scoreRef = useRef(0);

  useEffect(() => {
    if (state !== "play") return;
    const start = performance.now();
    const spawn = setInterval(() => {
      setCells((cs) => {
        const now = performance.now();
        const next = cs.map((c) => (c && c.until < now ? null : c));
        const free = next.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
        const elapsed = (now - start) / 1000;
        const n = elapsed > 20 ? 2 : 1;
        for (let k = 0; k < n && free.length; k++) {
          const i = free.splice(Math.floor(Math.random() * free.length), 1)[0];
          const o = pick();
          next[i] = { ch: o.ch, until: now + o.life * (elapsed > 15 ? 0.8 : 1) };
        }
        return next;
      });
    }, 420);
    const clock = setInterval(() => {
      const l = DURATION - Math.floor((performance.now() - start) / 1000);
      setLeft(Math.max(0, l));
      if (l <= 0) {
        setState("over");
        setCells(Array(COLS * ROWS).fill(null));
        const s = scoreRef.current;
        if (s >= 60) unlock("miner");
        setBest((b) => {
          const nb = Math.max(b, s);
          localStorage.setItem("nr.mineBest", String(nb));
          return nb;
        });
      }
    }, 200);
    return () => {
      clearInterval(spawn);
      clearInterval(clock);
    };
  }, [state, unlock]);

  const startGame = () => {
    scoreRef.current = 0;
    setScore(0);
    setLeft(DURATION);
    setCells(Array(COLS * ROWS).fill(null));
    setState("play");
    sfx.click();
  };

  const hit = (i: number) => {
    if (state !== "play") return;
    const c = cells[i];
    if (!c) {
      sfx.step();
      return;
    }
    const o = ORES.find((x) => x.ch === c.ch)!;
    scoreRef.current = Math.max(0, scoreRef.current + o.pts);
    setScore(scoreRef.current);
    setCells((cs) => cs.map((x, j) => (j === i ? null : x)));
    const k = ++popKey.current;
    setPops((p) => [...p, { k, i, t: o.pts > 0 ? `+${o.pts}` : `${o.pts}` }]);
    setTimeout(() => setPops((p) => p.filter((x) => x.k !== k)), 700);
    if (o.pts < 0) {
      sfx.boom();
      setShake(true);
      setTimeout(() => setShake(false), 350);
    } else sfx.ore();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 font-pixel text-sm">
        <span>⛏ Score: <b>{score}</b></span>
        <span>⏱ {left}s</span>
        <span>🏆 Best: {best}</span>
      </div>
      <div
        className={`relative grid gap-0.5 border-4 border-[#1e1e1e] bg-[#1e1e1e] ${shake ? "animate-[shake_0.35s]" : ""}`}
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {cells.map((c, i) => (
          <button
            key={i}
            onClick={() => hit(i)}
            aria-label={c ? (ORES.find((o) => o.ch === c.ch)?.name ?? "block") : "stone"}
            className="relative aspect-square cursor-crosshair bg-cover [image-rendering:pixelated] active:brightness-75"
            style={{ backgroundImage: `url(${iconURL(c && c.ch !== "TNT" ? c.ch : "s")})` }}
          >
            {c?.ch === "TNT" && (
              <span className="absolute inset-[12%] flex items-center justify-center border-2 border-black bg-[#d8323c] font-pixel text-[9px] leading-none text-white sm:text-[11px]">
                ∇NaN
              </span>
            )}
            {pops
              .filter((p) => p.i === i)
              .map((p) => (
                <span key={p.k} className="pointer-events-none absolute inset-x-0 -top-1 animate-[floatUp_0.7s_forwards] font-pixel text-sm text-yellow-300 drop-shadow-[1px_1px_0_#000]">
                  {p.t}
                </span>
              ))}
          </button>
        ))}
        {state !== "play" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/65 p-4 text-center text-white">
            {state === "over" && (
              <p className="font-pixel text-lg">
                {score >= 60 ? "Nice mining!" : "Time's up!"} You scored {score}.
              </p>
            )}
            <p className="max-w-sm font-mono text-xs text-white/85">
              Ores pop out of the rock: click them before they vanish. Coal 5 · Iron 10 · Gold 20 · Diamond 50. Avoid the red
              exploding gradients (−25). Score 60 to earn an achievement.
            </p>
            <button onClick={startGame} className="mc-btn px-5 py-2 font-pixel">
              {state === "over" ? "Play again" : "Start mining"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
