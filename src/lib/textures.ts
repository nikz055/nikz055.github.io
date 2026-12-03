// Procedural 16x16 pixel-art textures, generated at runtime (no image assets).
// Every block is identified by a single character so structures can be drawn as ASCII maps.

export const TEX = 16;

export type BlockChar = string;

export const BLOCKS: Record<string, { name: string; solid: boolean; light?: number; breakable?: boolean }> = {
  g: { name: "grass", solid: true },
  d: { name: "dirt", solid: true },
  s: { name: "stone", solid: true },
  c: { name: "cobble", solid: true },
  b: { name: "bedrock", solid: true, breakable: false },
  w: { name: "log", solid: true },
  l: { name: "leaves", solid: true },
  p: { name: "planks", solid: true },
  k: { name: "bookshelf", solid: true },
  G: { name: "glass", solid: true },
  B: { name: "brick", solid: true },
  z: { name: "stonebrick", solid: true },
  Y: { name: "goldblock", solid: true },
  C: { name: "chest", solid: true },
  T: { name: "crafting", solid: true },
  F: { name: "furnace", solid: true, light: 0.5 },
  q: { name: "questboard", solid: true },
  n: { name: "door", solid: false },
  r: { name: "torch", solid: false, light: 1 },
  f: { name: "flower_red", solid: false },
  y: { name: "flower_yellow", solid: false },
  h: { name: "tallgrass", solid: false },
  o: { name: "coal", solid: true },
  i: { name: "iron", solid: true },
  a: { name: "gold", solid: true },
  D: { name: "diamond", solid: true },
  e: { name: "emerald", solid: true },
  x: { name: "redstone", solid: true },
  S: { name: "sand", solid: true },
  L: { name: "lantern", solid: true, light: 1.4 },
  v: { name: "cave", solid: true },
  m: { name: "mailbox", solid: true },
  t: { name: "rail", solid: false },
};

// Texture ids usable as item icons (by name).
export const ICON_CHAR: Record<string, string> = {
  diamond: "D", gold: "a", emerald: "e", redstone: "x", iron: "i", coal: "o",
  chest: "C", book: "k", crafting: "T", lantern: "L", planks: "p", grass: "g",
  stone: "s", dirt: "d", log: "w", leaves: "l", glass: "G", cobble: "c", mailbox: "m", questboard: "q",
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function shade(h: string, amt: number) {
  const [r, g, b] = hex(h);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v + amt)));
  return `rgb(${f(r)},${f(g)},${f(b)})`;
}

type Px = (x: number, y: number, c: string) => void;

function noiseFill(px: Px, r: () => number, base: string, spread = 22) {
  for (let y = 0; y < TEX; y++)
    for (let x = 0; x < TEX; x++) px(x, y, shade(base, (r() - 0.5) * spread));
}

function ore(px: Px, r: () => number, color: string, light: string) {
  noiseFill(px, r, "#7d7d7d");
  const spots = [[3, 3], [10, 2], [6, 8], [12, 10], [2, 12], [9, 13]];
  for (const [sx, sy] of spots) {
    px(sx, sy, color); px(sx + 1, sy, color); px(sx, sy + 1, shade(color, -30)); px(sx + 1, sy + 1, light);
  }
}

function planks(px: Px, r: () => number) {
  for (let y = 0; y < TEX; y++)
    for (let x = 0; x < TEX; x++) {
      const band = Math.floor(y / 4);
      let c = shade("#a0814e", (r() - 0.5) * 14 + (band % 2 ? -6 : 4));
      if (y % 4 === 3) c = "#6b5330";
      if ((x === (band % 2 ? 4 : 11)) && y % 4 !== 3) c = "#7a6038";
      px(x, y, c);
    }
}

const painters: Record<string, (px: Px, r: () => number) => void> = {
  g: (px, r) => {
    noiseFill(px, r, "#8a5d3b");
    for (let x = 0; x < TEX; x++) {
      const depth = 3 + Math.floor(r() * 3);
      for (let y = 0; y < depth; y++) px(x, y, shade("#5fa83a", (r() - 0.5) * 30));
    }
  },
  d: (px, r) => {
    noiseFill(px, r, "#8a5d3b", 26);
    for (let i = 0; i < 6; i++) px(Math.floor(r() * 16), Math.floor(r() * 16), "#6e4a2e");
  },
  s: (px, r) => noiseFill(px, r, "#7d7d7d", 26),
  c: (px, r) => {
    noiseFill(px, r, "#888888", 30);
    for (let i = 0; i < 26; i++) px(Math.floor(r() * 16), Math.floor(r() * 16), "#5a5a5a");
  },
  b: (px, r) => {
    for (let y = 0; y < TEX; y++) for (let x = 0; x < TEX; x++) px(x, y, r() > 0.5 ? "#2b2b2b" : shade("#555555", (r() - 0.5) * 40));
  },
  w: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) px(x, y, shade(x % 4 === 0 ? "#5a4325" : "#6e5330", (r() - 0.5) * 16));
  },
  l: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) {
        const v = r();
        px(x, y, v < 0.12 ? "#1f4d17" : shade("#3f8a2c", (v - 0.5) * 40));
      }
  },
  p: planks,
  k: (px, r) => {
    planks(px, r);
    const books = ["#a33a2e", "#2e5aa3", "#3b8a3b", "#c9a227", "#7a3ba3", "#a35f2e"];
    for (const row of [2, 9]) {
      let x = 1;
      while (x < 15) {
        const w = 1 + Math.floor(r() * 2);
        const c = books[Math.floor(r() * books.length)];
        const h = 4 + Math.floor(r() * 2);
        for (let dx = 0; dx < w && x + dx < 15; dx++)
          for (let dy = 0; dy < h; dy++) px(x + dx, row + (5 - h) + dy, dy === 0 ? shade(c, 30) : c);
        x += w;
      }
    }
  },
  G: (px) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) {
        const edge = x === 0 || y === 0 || x === 15 || y === 15;
        px(x, y, edge ? "#d8eef2" : "rgba(190,230,240,0.25)");
      }
    for (let i = 0; i < 4; i++) { px(3 + i, 3 + i, "#ffffff"); px(10 + i, 4 + i, "rgba(255,255,255,0.7)"); }
  },
  B: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) {
        const row = Math.floor(y / 4);
        const off = row % 2 ? 4 : 0;
        const mortar = y % 4 === 3 || (x + off) % 8 === 7;
        px(x, y, mortar ? "#bfb3a5" : shade("#9c4a3a", (r() - 0.5) * 20));
      }
  },
  z: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) {
        const row = Math.floor(y / 8);
        const off = row % 2 ? 8 : 0;
        const mortar = y % 8 === 7 || (x + off) % 16 === 15;
        px(x, y, mortar ? "#4f4f4f" : shade("#808080", (r() - 0.5) * 18 + (y % 8 === 0 ? 14 : 0)));
      }
  },
  Y: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) {
        const edge = x === 0 || y === 0 || x === 15 || y === 15;
        px(x, y, edge ? "#b8860b" : shade("#f5c542", (r() - 0.5) * 18 + (x + y < 8 ? 25 : 0)));
      }
  },
  C: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) {
        const edge = x === 0 || x === 15 || y === 0 || y === 15;
        let c = shade("#9c6b30", (r() - 0.5) * 14);
        if (edge) c = "#3d2a12";
        if (y === 6) c = "#3d2a12";
        px(x, y, c);
      }
    for (let y = 5; y < 9; y++) for (let x = 7; x < 9; x++) px(x, y, y === 5 ? "#e0e0e0" : "#b0b0b0");
  },
  T: (px, r) => {
    planks(px, r);
    for (let x = 0; x < TEX; x++) { px(x, 0, "#3d2a12"); px(x, 1, "#6b4a22"); }
    for (let y = 3; y < 13; y++) for (let x = 3; x < 13; x++) {
      if (x === 3 || x === 12 || y === 3 || y === 12 || x === 7 || x === 8) px(x, y, "#3d2a12");
    }
    for (let y = 9; y < 12; y++) { px(4, y, "#9a9a9a"); px(5, y, "#9a9a9a"); }
    px(10, 5, "#6e5330"); px(10, 6, "#6e5330"); px(10, 7, "#6e5330");
  },
  F: (px, r) => {
    noiseFill(px, r, "#6f6f6f", 22);
    for (let y = 8; y < 14; y++) for (let x = 4; x < 12; x++) px(x, y, y > 10 ? (r() > 0.4 ? "#ff9a1f" : "#ffd54a") : "#1e1e1e");
    for (let x = 0; x < TEX; x++) px(x, 0, "#4f4f4f");
  },
  q: (px, r) => {
    planks(px, r);
    const notes: [number, number, string][] = [[1, 1, "#f2ecd8"], [9, 2, "#f6e7a8"], [2, 9, "#e8d9ff"], [9, 9, "#f2ecd8"]];
    for (const [nx, ny, c] of notes) {
      for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) px(nx + x, ny + y, c);
      px(nx + 1, ny + 1, "#555"); px(nx + 2, ny + 1, "#555"); px(nx + 3, ny + 1, "#555");
      px(nx + 1, ny + 3, "#777"); px(nx + 2, ny + 3, "#777");
      px(nx + 2, ny, "#c0392b");
    }
  },
  n: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 2; x < 14; x++) {
        const frame = x === 2 || x === 13 || y === 0 || y === 15;
        px(x, y, frame ? "#5a4325" : shade("#8b6a3e", (r() - 0.5) * 12));
      }
    px(11, 8, "#d4c06a"); px(11, 9, "#d4c06a");
  },
  r: (px) => {
    for (let y = 6; y < 16; y++) { px(7, y, "#6e5330"); px(8, y, "#5a4325"); }
    px(7, 4, "#ffd54a"); px(8, 4, "#ffef9a"); px(7, 5, "#ff9a1f"); px(8, 5, "#ffd54a"); px(7, 3, "#fff3c4");
  },
  f: (px) => {
    for (let y = 8; y < 16; y++) px(8, y, "#3f8a2c");
    px(7, 11, "#3f8a2c"); px(9, 12, "#3f8a2c");
    for (const [x, y] of [[7, 5], [9, 5], [8, 4], [8, 6], [7, 7], [9, 7]]) px(x, y, "#d8323c");
    px(8, 5, "#ffd54a"); px(8, 7, "#d8323c");
  },
  y: (px) => {
    for (let y = 9; y < 16; y++) px(8, y, "#3f8a2c");
    px(9, 12, "#3f8a2c");
    for (const [x, y] of [[7, 6], [9, 6], [8, 5], [8, 7]]) px(x, y, "#f5d62a");
    px(8, 6, "#e08a00");
  },
  h: (px, r) => {
    for (let x = 1; x < 15; x += 2) {
      const h = 4 + Math.floor(r() * 7);
      for (let y = 16 - h; y < 16; y++) px(x, y, shade("#5fa83a", (r() - 0.5) * 30));
    }
  },
  o: (px, r) => ore(px, r, "#1e1e1e", "#3a3a3a"),
  i: (px, r) => ore(px, r, "#d8af93", "#f0d2bd"),
  a: (px, r) => ore(px, r, "#f5c542", "#fff2a8"),
  D: (px, r) => ore(px, r, "#4fe0d8", "#c8fffb"),
  e: (px, r) => ore(px, r, "#28c45a", "#a8ffc2"),
  x: (px, r) => ore(px, r, "#d81e1e", "#ff7a7a"),
  S: (px, r) => noiseFill(px, r, "#dbcf8e", 18),
  L: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) {
        const edge = x === 0 || y === 0 || x === 15 || y === 15 || x === 7 || y === 7;
        px(x, y, edge ? "#6b4a22" : shade("#ffd77a", (r() - 0.5) * 30));
      }
  },
  v: (px, r) => noiseFill(px, r, "#2a2a2e", 14),
  m: (px, r) => {
    for (let y = 0; y < TEX; y++)
      for (let x = 0; x < TEX; x++) {
        const edge = x === 0 || x === 15 || y === 15 || y === 0;
        px(x, y, edge ? "#5e1414" : shade("#c0392b", (r() - 0.5) * 14 + (y < 5 ? 14 : 0)));
      }
    for (let x = 3; x < 13; x++) px(x, 7, "#1e1e1e");
    for (let y = 2; y < 8; y++) px(13, y, "#e0e0e0");
    px(14, 2, "#f5c542"); px(14, 3, "#f5c542");
  },
  t: (px) => {
    for (let x = 0; x < TEX; x += 4)
      for (let y = 12; y < 15; y++) {
        px(x + 1, y, "#6e5330");
        px(x + 2, y, "#6e5330");
      }
    for (let x = 0; x < TEX; x++) { px(x, 12, "#a8a8a8"); px(x, 13, "#6f6f6f"); }
  },
};

const cache = new Map<string, HTMLCanvasElement>();

export function texture(ch: string): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const hit = cache.get(ch);
  if (hit) return hit;
  const paint = painters[ch];
  if (!paint) return null;
  const cv = document.createElement("canvas");
  cv.width = TEX;
  cv.height = TEX;
  const ctx = cv.getContext("2d")!;
  const px: Px = (x, y, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, 1, 1);
  };
  paint(px, rng(ch.charCodeAt(0) * 7919 + 17));
  cache.set(ch, cv);
  return cv;
}

const urlCache = new Map<string, string>();
export function iconURL(nameOrChar: string): string {
  const ch = ICON_CHAR[nameOrChar] ?? nameOrChar;
  const hit = urlCache.get(ch);
  if (hit) return hit;
  const t = texture(ch);
  if (!t) return "";
  const url = t.toDataURL();
  urlCache.set(ch, url);
  return url;
}

// --- Player sprite -------------------------------------------------------
// 12 x 28 pixel character drawn from a palette map, based on Nikhil's photo:
// thick black hair swept up, heavy brows, brown eyes, full beard joined to the
// moustache, black collared shirt, watch on the left wrist.
const PLAYER_PALETTE: Record<string, string> = {
  H: "#141012", // hair
  K: "#b47b54", // skin
  k: "#92603f", // skin shade
  B: "#1a1210", // eyebrows
  W: "#f2ede6", // eye white
  E: "#3b2416", // iris (brown)
  b: "#1f1712", // beard
  M: "#19120e", // moustache
  L: "#8a4a3a", // lips
  U: "#17171b", // black shirt
  u: "#0e0e11", // shirt shade
  C: "#3a3a42", // collar
  o: "#55555c", // buttons
  X: "#050505", // watch
  P: "#34405a", // jeans
  p: "#2a3448",
  S: "#e6e6e6", // shoes
  s: "#9a9a9a",
};

const BODY = [
  "....HHHHH...",
  "..HHHHHHHHH.",
  ".HHHHHHHHHH.",
  ".HHHHHHHHHH.",
  ".HKKKKKKKKH.",
  ".KBBBKKBBBK.",
  ".KWEKKKKWEK.",
  ".KKKKkkKKKK.",
  ".bKMMMMMMKb.",
  ".bbbMLLMbbb.",
  "..bbbbbbbb..",
  "...bbbbbb...",
  "....kkkk....",
  "..UCUUUUCU..",
  ".UUUCUUCUUU.",
  "UUUUUoUUUUUU",
  "UuUUUUUUUUuU",
  "UuUUUoUUUUuU",
  "KuUUUUUUUUuK",
  "X.PPPPPPPP.K",
];
const LEGS_A = [
  "..PPPPPPPP..",
  "..PPPp.PPP..",
  "..PPP..PPP..",
  "..PPP..PPP..",
  "..PPP..PPP..",
  "..ppp..ppp..",
  ".SSSs..SSSs.",
  ".SSSS..SSSS.",
];
const LEGS_B = [
  "..PPPPPPPP..",
  "..PPP..PPP..",
  ".PPP....PPP.",
  ".PPP....PPP.",
  "PPP......PPP",
  "ppp......ppp",
  "SSSs.....SSs",
  "SSSS....SSSS",
];
const LEGS_C = [
  "..PPPPPPPP..",
  "...PPPPPP...",
  "...PPPPPP...",
  "...PPPPPP...",
  "...PPPPPP...",
  "...pppppp...",
  "..SSSssSSS..",
  "..SSSSSSSS..",
];

export const PLAYER_W = 12;
export const PLAYER_H = 28;

const playerCache = new Map<string, HTMLCanvasElement>();
export function playerFrame(frame: "idle" | "walkA" | "walkB"): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const hit = playerCache.get(frame);
  if (hit) return hit;
  const rows = [...BODY, ...(frame === "walkA" ? LEGS_A : frame === "walkB" ? LEGS_B : LEGS_C)];
  const cv = document.createElement("canvas");
  cv.width = PLAYER_W;
  cv.height = PLAYER_H;
  const ctx = cv.getContext("2d")!;
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      const c = PLAYER_PALETTE[ch];
      if (c) {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, 1, 1);
      }
    }),
  );
  playerCache.set(frame, cv);
  return cv;
}
