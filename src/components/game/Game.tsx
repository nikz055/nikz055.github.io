"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import RecruiterView from "@/components/RecruiterView";
import BootScreen from "./BootScreen";
import { GameProvider, useGame } from "./GameProvider";
import Hud from "./Hud";
import Panels from "./Panels";
import Terminal from "./Terminal";
import WorldCanvas from "./WorldCanvas";

const KONAMI = ["arrowup", "arrowup", "arrowdown", "arrowdown", "arrowleft", "arrowright", "arrowleft", "arrowright", "b", "a"];

function GlobalKeys() {
  const g = useGame();
  const seq = useRef<string[]>([]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      seq.current = [...seq.current, k].slice(-KONAMI.length);
      if (seq.current.join() === KONAMI.join()) {
        g.unlock("konami");
        g.setNight(!g.night);
        seq.current = [];
      }
      const tgt = e.target as HTMLElement;
      if (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA") return;
      if (e.key === "`" || e.key === "~") {
        e.preventDefault();
        g.setTerminalOpen(!g.terminalOpen);
      } else if (e.key === "Escape" && g.showAchievements) g.setShowAchievements(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [g]);
  return null;
}

function Inner() {
  const g = useGame();
  const [booted, setBooted] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage is client-only; show the boot screen once per session
    if (!sessionStorage.getItem("nr.booted") && !new URLSearchParams(location.search).get("mode")) setBooted(false);
  }, []);
  const done = useCallback(() => {
    sessionStorage.setItem("nr.booted", "1");
    setBooted(true);
  }, []);

  if (g.recruiter) return <RecruiterView onExit={() => g.setRecruiter(false)} />;
  return (
    <div className="h-screen w-screen overflow-hidden">
      <WorldCanvas />
      <Hud />
      <Panels />
      <Terminal />
      <GlobalKeys />
      {!booted && <BootScreen onDone={done} onRecruiter={() => { done(); g.setRecruiter(true); }} />}
    </div>
  );
}

export default function Game() {
  return (
    <GameProvider>
      <Inner />
    </GameProvider>
  );
}
