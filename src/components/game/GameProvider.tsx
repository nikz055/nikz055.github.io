"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { stations, type StationId } from "@/data/portfolio";
import { music, sfx } from "@/lib/sound";

export const ACHIEVEMENTS = [
  { id: "hello", title: "Hello, World", desc: "Took your first steps", icon: "grass" },
  { id: "explorer", title: "Explorer", desc: "Visited every station", icon: "planks" },
  { id: "treasure", title: "Treasure Hunter", desc: "Inspected the legendary item", icon: "diamond" },
  { id: "breaker", title: "Block Party", desc: "Broke 10 blocks", icon: "cobble" },
  { id: "builder", title: "Builder", desc: "Placed a block", icon: "dirt" },
  { id: "miner", title: "Gradient Miner", desc: "Scored 60+ in the Mine", icon: "gold" },
  { id: "night", title: "Night Owl", desc: "Switched to night", icon: "lantern" },
  { id: "sudo", title: "sudo", desc: "Ran sudo hire-nikhil", icon: "crafting" },
  { id: "konami", title: "Old School", desc: "Entered the Konami code", icon: "emerald" },
] as const;
export type AchievementId = (typeof ACHIEVEMENTS)[number]["id"];

type Toast = { key: number; id: AchievementId };

type GameState = {
  night: boolean;
  setNight: (v: boolean) => void;
  sound: boolean;
  setSound: (v: boolean) => void;
  musicOn: boolean;
  setMusic: (v: boolean) => void;
  panel: StationId | null;
  openPanel: (id: StationId) => void;
  closePanel: () => void;
  terminalOpen: boolean;
  setTerminalOpen: (v: boolean) => void;
  recruiter: boolean;
  setRecruiter: (v: boolean) => void;
  unlocked: Set<AchievementId>;
  unlock: (id: AchievementId) => void;
  visited: Set<StationId>;
  visit: (id: StationId) => void;
  toasts: Toast[];
  travelTarget: StationId | null;
  travelTo: (id: StationId) => void;
  clearTravel: () => void;
  inventory: Record<string, number>;
  selected: string | null;
  setSelected: (c: string | null) => void;
  addBlock: (c: string, n?: number) => void;
  broken: number;
  showAchievements: boolean;
  setShowAchievements: (v: boolean) => void;
};

const Ctx = createContext<GameState | null>(null);

export function useGame() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useGame outside GameProvider");
  return v;
}

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [night, setNightState] = useState(false);
  const [sound, setSoundState] = useState(false);
  const [musicOn, setMusicState] = useState(false);
  const [panel, setPanel] = useState<StationId | null>(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [recruiter, setRecruiterState] = useState(false);
  const [unlocked, setUnlocked] = useState<Set<AchievementId>>(new Set());
  const [visited, setVisited] = useState<Set<StationId>>(new Set());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [travelTarget, setTravelTarget] = useState<StationId | null>(null);
  const [inventory, setInventory] = useState<Record<string, number>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [broken, setBroken] = useState(0);
  const [showAchievements, setShowAchievements] = useState(false);
  const toastKey = useRef(0);
  const unlockedRef = useRef(unlocked);

  // Restore persisted progress and preferences after mount.
  useEffect(() => {
    const saved = new Set(load<AchievementId[]>("nr.achievements", []));
    // merge with anything unlocked before the restore ran
    for (const a of unlockedRef.current) saved.add(a);
    unlockedRef.current = saved;
    localStorage.setItem("nr.achievements", JSON.stringify([...saved]));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring client-only persisted state after hydration
    setUnlocked(saved);
    setVisited(new Set(load<StationId[]>("nr.visited", [])));
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    setNightState(load<boolean>("nr.night", prefersDark));
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "recruiter") setRecruiterState(true);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = night ? "night" : "day";
  }, [night]);

  const unlock = useCallback((id: AchievementId) => {
    if (unlockedRef.current.has(id)) return;
    const next = new Set(unlockedRef.current);
    next.add(id);
    unlockedRef.current = next;
    setUnlocked(next);
    localStorage.setItem("nr.achievements", JSON.stringify([...next]));
    const key = ++toastKey.current;
    setToasts((t) => [...t, { key, id }]);
    sfx.achievement();
    setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 4200);
  }, []);

  const visit = useCallback(
    (id: StationId) => {
      setVisited((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        localStorage.setItem("nr.visited", JSON.stringify([...next]));
        if (next.size === stations.length) setTimeout(() => unlock("explorer"), 400);
        return next;
      });
    },
    [unlock],
  );

  const setNight = useCallback(
    (v: boolean) => {
      setNightState(v);
      localStorage.setItem("nr.night", JSON.stringify(v));
      if (v) unlock("night");
    },
    [unlock],
  );

  const setSound = useCallback((v: boolean) => {
    sfx.setEnabled(v);
    setSoundState(v);
    if (!v) {
      music.stop();
      setMusicState(false);
    }
  }, []);

  const setMusic = useCallback((v: boolean) => {
    if (v) {
      sfx.setEnabled(true);
      setSoundState(true);
      music.start();
    } else music.stop();
    setMusicState(v);
  }, []);

  const openPanel = useCallback(
    (id: StationId) => {
      setPanel(id);
      visit(id);
      sfx.open();
    },
    [visit],
  );
  const closePanel = useCallback(() => {
    setPanel(null);
    sfx.close();
  }, []);

  const setRecruiter = useCallback((v: boolean) => {
    setRecruiterState(v);
    const url = new URL(window.location.href);
    if (v) url.searchParams.set("mode", "recruiter");
    else url.searchParams.delete("mode");
    window.history.replaceState(null, "", url);
  }, []);

  const addBlock = useCallback(
    (c: string, n = 1) => {
      setInventory((inv) => {
        const next = { ...inv, [c]: Math.max(0, (inv[c] ?? 0) + n) };
        if (next[c] === 0) delete next[c];
        return next;
      });
      if (n > 0) {
        setBroken((b) => {
          const nb = b + 1;
          if (nb >= 10) unlock("breaker");
          return nb;
        });
        setSelected((s) => s ?? c);
      } else unlock("builder");
    },
    [unlock],
  );

  const value = useMemo<GameState>(
    () => ({
      night, setNight, sound, setSound, musicOn, setMusic,
      panel, openPanel, closePanel,
      terminalOpen, setTerminalOpen,
      recruiter, setRecruiter,
      unlocked, unlock, visited, visit, toasts,
      travelTarget, travelTo: setTravelTarget, clearTravel: () => setTravelTarget(null),
      inventory, selected, setSelected, addBlock, broken,
      showAchievements, setShowAchievements,
    }),
    [night, setNight, sound, setSound, musicOn, setMusic, panel, openPanel, closePanel, terminalOpen, recruiter, setRecruiter,
      unlocked, unlock, visited, visit, toasts, travelTarget, inventory, selected, addBlock, broken, showAchievements],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
