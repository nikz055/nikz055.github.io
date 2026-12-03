import { stations, type StationId } from "@/data/portfolio";
import { BLOCKS } from "./textures";

export const ROWS = 34;
export const BASE_SURFACE = 20;
const MARGIN = 14;
const SPACING = 44;

// Background structures (non-solid, drawn behind the player). Bottom row sits on the ground.
const STRUCTURES: Record<StationId, string[]> = {
  spawn: [
    "...L...",
    "..zzz..",
    ".zzzzz.",
  ],
  about: [
    ".....B.....",
    "....BBB....",
    "...BBBBB...",
    "..BBBBBBB..",
    ".BBBBBBBBB.",
    "..wpppppw..",
    "..wGGpGGw..",
    "..wpprppw..",
    "..wppnppw..",
    "..wppnppw..",
  ],
  library: [
    "ccccccccccccc",
    ".ckkkkkkkkkc.",
    ".cGGGkkkGGGc.",
    ".cGGGkkkGGGc.",
    ".ckkkkkkkkkc.",
    ".ckkrcccrkkc.",
    ".ckkkcnckkkc.",
    ".ckkkcnckkkc.",
  ],
  quests: [
    "wwwwwwwwwww",
    "wqqqqqqqqqw",
    "wqqqqqqqqqw",
    "wqqqqqqqqqw",
    "w.........w",
    "w.........w",
  ],
  vault: [
    "....zzzzz....",
    "..zzzzzzzzz..",
    ".zzYzzzzzYzz.",
    "zzzzGGGGGzzzz",
    "zrzzzzzzzzzrz",
    "zzzzzzzzzzzzz",
    "zzzCzzCzzCzzz",
  ],
  crafting: [
    "ppppppppp",
    "w.......w",
    "w...r...w",
    "w.......w",
    "w.T...F.w",
  ],
  mine: [
    "....sssss....",
    "..ssssossss..",
    ".sssisssssas.",
    "ssscwwwwwcsss",
    "sxscvvvvvcsDs",
    "ssowvvvvvwsss",
    "sssrvvvvvrses",
    "ssowvvvvvwsss",
    "sssctttttcsos",
  ],
  mailbox: [
    ".mmm.",
    ".mmm.",
    "..w..",
    "..w..",
  ],
};

export type Station = {
  id: StationId;
  label: string;
  sign: string;
  col: number; // centre column
  top: number; // top row of the structure
  width: number;
};

export type World = {
  cols: number;
  rows: number;
  fg: Uint8Array; // char codes, 0 = air
  bg: Uint8Array;
  surface: number[];
  stations: Station[];
  spawnCol: number;
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function generateWorld(seed = 2026): World {
  const r = rng(seed);
  const cols = MARGIN * 2 + SPACING * (stations.length - 1) + 1;
  const rows = ROWS;
  const fg = new Uint8Array(cols * rows);
  const bg = new Uint8Array(cols * rows);
  const idx = (x: number, y: number) => y * cols + x;
  const set = (layer: Uint8Array, x: number, y: number, ch: string) => {
    if (x >= 0 && x < cols && y >= 0 && y < rows) layer[idx(x, y)] = ch.charCodeAt(0);
  };

  const centres = stations.map((_, i) => MARGIN + i * SPACING);

  // Terrain heights: layered sines, flattened around stations.
  const p1 = r() * 10, p2 = r() * 10, p3 = r() * 10;
  const surface: number[] = [];
  for (let x = 0; x < cols; x++) {
    const n = Math.sin(x * 0.08 + p1) * 2.4 + Math.sin(x * 0.031 + p2) * 3 + Math.sin(x * 0.17 + p3) * 0.8;
    let h = BASE_SURFACE + Math.round(n);
    // flatten near stations
    let nearest = Infinity, nearestCentre = 0;
    for (const c of centres) if (Math.abs(x - c) < nearest) { nearest = Math.abs(x - c); nearestCentre = c; }
    const flatH = BASE_SURFACE + Math.round(
      Math.sin(nearestCentre * 0.08 + p1) * 2.4 + Math.sin(nearestCentre * 0.031 + p2) * 3 + Math.sin(nearestCentre * 0.17 + p3) * 0.8,
    );
    if (nearest <= 8) h = flatH;
    else if (nearest <= 14) {
      const t = (nearest - 8) / 6;
      h = Math.round(flatH * (1 - t) + h * t);
    }
    // left/right world walls
    if (x < 3 || x > cols - 4) h = Math.min(h, BASE_SURFACE - 6);
    surface.push(Math.max(8, Math.min(rows - 6, h)));
  }

  // Fill columns.
  for (let x = 0; x < cols; x++) {
    const s = surface[x];
    const dirtDepth = 3 + Math.floor(r() * 2);
    for (let y = s; y < rows; y++) {
      let ch = "s";
      if (y === s) ch = "g";
      else if (y < s + dirtDepth) ch = "d";
      else if (y === rows - 1) ch = "b";
      else if (y === rows - 2 && r() < 0.5) ch = "b";
      else {
        const v = r();
        const depth = y - s;
        if (v < 0.035) ch = "o";
        else if (v < 0.05 && depth > 5) ch = "i";
        else if (v < 0.056 && depth > 8) ch = "a";
        else if (v < 0.059 && depth > 9) ch = "x";
        else if (v < 0.061 && depth > 10) ch = "D";
      }
      set(fg, x, y, ch);
    }
  }

  // Trees and plants away from stations.
  for (let x = 4; x < cols - 4; x++) {
    const near = centres.some((c) => Math.abs(x - c) < 10);
    const s = surface[x];
    if (near) {
      if (r() < 0.25) set(fg, x, s - 1, r() < 0.5 ? "h" : r() < 0.5 ? "f" : "y");
      continue;
    }
    const v = r();
    if (v < 0.09 && surface[x - 1] === s && surface[x + 1] === s) {
      const h = 4 + Math.floor(r() * 2);
      for (let y = 1; y <= h; y++) set(bg, x, s - y, "w");
      const top = s - h;
      for (let dy = -2; dy <= 1; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          if (Math.abs(dx) === 2 && (dy === -2 || dy === 1)) continue;
          if (dx === 0 && dy >= 0) continue;
          set(bg, x + dx, top + dy, "l");
        }
      x += 3;
    } else if (v < 0.3) set(fg, x, s - 1, "h");
    else if (v < 0.36) set(fg, x, s - 1, r() < 0.5 ? "f" : "y");
  }

  // Structures.
  const placed: Station[] = stations.map((st, i) => {
    const art = STRUCTURES[st.id];
    const width = art[0].length;
    const col = centres[i];
    const ground = surface[col];
    const left = col - Math.floor(width / 2);
    const top = ground - art.length;
    art.forEach((row, dy) =>
      [...row].forEach((ch, dx) => {
        if (ch === ".") return;
        const x = left + dx, y = top + dy;
        set(bg, x, y, ch);
        // clear any plant in front of the structure
        const f = fg[idx(x, y)];
        if (f && !BLOCKS[String.fromCharCode(f)]?.solid) fg[idx(x, y)] = 0;
      }),
    );
    // Mine: carve the hill into the foreground too so it reads as rock, and lay rails on the floor
    return { id: st.id, label: st.label, sign: st.sign, col, top, width };
  });

  return { cols, rows, fg, bg, surface, stations: placed, spawnCol: centres[0] + 3 };
}

export function isSolid(world: World, x: number, y: number) {
  if (x < 0 || x >= world.cols) return true;
  if (y < 0) return false;
  if (y >= world.rows) return true;
  const c = world.fg[y * world.cols + x];
  if (!c) return false;
  return BLOCKS[String.fromCharCode(c)]?.solid ?? false;
}
