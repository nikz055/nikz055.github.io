"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { profile, stations as stationMeta, type StationId } from "@/data/portfolio";
import { BLOCKS, PLAYER_H, PLAYER_W, TEX, playerFrame, texture } from "@/lib/textures";
import { generateWorld, isSolid, type World } from "@/lib/world";
import { sfx } from "@/lib/sound";
import { useGame } from "./GameProvider";

const HALF_W = 0.34;
const BODY_H = PLAYER_H / TEX; // 1.75 tiles
const SPEED = 7.5;
const GRAVITY = 42;
const JUMP = 13.2;

type Particle = { x: number; y: number; vx: number; vy: number; life: number; c: string; s: number };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function mix(c1: [number, number, number], c2: [number, number, number], t: number) {
  return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
}

const pixelCache = new Map<string, string[]>();
function texColors(ch: string): string[] {
  const hit = pixelCache.get(ch);
  if (hit) return hit;
  const t = texture(ch);
  const out: string[] = [];
  if (t) {
    const d = t.getContext("2d")!.getImageData(0, 0, TEX, TEX).data;
    for (let i = 0; i < 12; i++) {
      const p = Math.floor(Math.random() * TEX * TEX) * 4;
      if (d[p + 3] > 100) out.push(`rgb(${d[p]},${d[p + 1]},${d[p + 2]})`);
    }
  }
  if (!out.length) out.push("#888");
  pixelCache.set(ch, out);
  return out;
}

export default function WorldCanvas() {
  const game = useGame();
  const gameRef = useRef(game);
  useEffect(() => {
    gameRef.current = game;
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<World | null>(null);
  const keys = useRef(new Set<string>());
  const touchDir = useRef(0);
  const autoWalk = useRef({ dir: 0, until: 0 });
  const mouse = useRef<{ x: number; y: number; inside: boolean }>({ x: 0, y: 0, inside: false });
  const player = useRef({ x: 0, y: 0, vx: 0, vy: 0, onGround: false, facing: 1, walkT: 0, stepT: 0 });
  const cam = useRef({ x: 0, y: 0, init: false });
  const particles = useRef<Particle[]>([]);
  const nightT = useRef(0);
  const tileRef = useRef(36);
  const nearRef = useRef<StationId | null>(null);
  const [near, setNear] = useState<StationId | null>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const heroRef = useRef(true);

  const blocked = () => {
    const g = gameRef.current;
    return !!g.panel || g.terminalOpen || g.recruiter || g.showAchievements;
  };

  // --- world setup -------------------------------------------------------
  useEffect(() => {
    const w = generateWorld();
    worldRef.current = w;
    player.current.x = w.spawnCol + 0.5;
    player.current.y = w.surface[w.spawnCol];
  }, []);

  // --- travel requests (HUD / terminal) ----------------------------------
  useEffect(() => {
    const w = worldRef.current;
    if (!game.travelTarget || !w) return;
    const st = w.stations.find((s) => s.id === game.travelTarget);
    if (st) {
      const col = st.col + (st.id === "spawn" ? 3 : 0);
      let y = 0;
      while (y < w.rows && !isSolid(w, col, y)) y++;
      // find first free spot from the top of the ground
      player.current.x = col + 0.5;
      player.current.y = y;
      player.current.vx = 0;
      player.current.vy = 0;
      for (let i = 0; i < 24; i++)
        particles.current.push({
          x: player.current.x, y: player.current.y - 0.9,
          vx: (Math.random() - 0.5) * 8, vy: (Math.random() - 0.8) * 8,
          life: 0.8, c: ["#c77dff", "#ffffff", "#7fd3ff"][i % 3], s: 0.12,
        });
    }
    game.clearTravel();
  }, [game.travelTarget, game]);

  const tryOpenNear = useCallback(() => {
    if (nearRef.current) gameRef.current.openPanel(nearRef.current);
  }, []);

  // --- keyboard ------------------------------------------------------------
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement;
      if (tgt && (tgt.tagName === "INPUT" || tgt.tagName === "TEXTAREA")) return;
      if (blocked()) return;
      const k = e.key.toLowerCase();
      if (["arrowleft", "arrowright", "arrowup", " ", "a", "d", "w"].includes(k)) e.preventDefault();
      if (k === "e" || k === "enter") {
        tryOpenNear();
        return;
      }
      if (/^[1-9]$/.test(k)) {
        const inv = Object.keys(gameRef.current.inventory);
        const c = inv[Number(k) - 1];
        if (c) gameRef.current.setSelected(c);
      }
      keys.current.add(k);
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase());
    const blur = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, [tryOpenNear]);

  // --- pointer: break / place / open --------------------------------------
  const tileAt = (clientX: number, clientY: number) => {
    const t = tileRef.current;
    return { tx: Math.floor((clientX + cam.current.x) / t), ty: Math.floor((clientY + cam.current.y) / t) };
  };

  const handleClick = useCallback((clientX: number, clientY: number, place: boolean) => {
    const w = worldRef.current;
    if (!w || blocked()) return;
    const { tx, ty } = tileAt(clientX, clientY);
    if (tx < 0 || ty < 0 || tx >= w.cols || ty >= w.rows) return;
    const i = ty * w.cols + tx;
    const g = gameRef.current;

    // Clicking a station structure opens it.
    if (!place) {
      for (const st of w.stations) {
        const left = st.col - Math.floor(st.width / 2);
        const ground = w.surface[st.col];
        if (tx >= left && tx < left + st.width && ty >= st.top - 2 && ty < ground && !w.fg[i]) {
          g.openPanel(st.id);
          return;
        }
      }
    }

    const f = w.fg[i];
    const ch = f ? String.fromCharCode(f) : "";
    const info = ch ? BLOCKS[ch] : undefined;
    if (!place && f && info && info.breakable !== false) {
      w.fg[i] = 0;
      if (info.solid) g.addBlock(ch);
      sfx.break();
      const cols = texColors(ch);
      for (let k = 0; k < 14; k++)
        particles.current.push({
          x: tx + Math.random(), y: ty + Math.random(),
          vx: (Math.random() - 0.5) * 6, vy: -Math.random() * 7,
          life: 0.6 + Math.random() * 0.4, c: cols[k % cols.length], s: 0.14,
        });
      return;
    }
    // Place the selected block in air.
    if ((!f || (info && !info.solid)) && g.selected && (g.inventory[g.selected] ?? 0) > 0) {
      const p = player.current;
      const overlaps = tx + 1 > p.x - HALF_W && tx < p.x + HALF_W && ty + 1 > p.y - BODY_H && ty < p.y;
      if (overlaps) return;
      const sel = g.selected;
      w.fg[i] = sel.charCodeAt(0);
      g.addBlock(sel, -1);
      if ((g.inventory[sel] ?? 0) <= 1) {
        const rest = Object.keys(g.inventory).filter((c) => c !== sel);
        g.setSelected(rest[0] ?? null);
      }
      sfx.place();
    }
  }, []);

  useEffect(() => {
    const cv = canvasRef.current!;
    const move = (e: PointerEvent) => {
      mouse.current = { x: e.clientX, y: e.clientY, inside: true };
    };
    const leave = () => (mouse.current.inside = false);
    const down = (e: PointerEvent) => {
      if (e.button === 2) return;
      handleClick(e.clientX, e.clientY, false);
    };
    const ctxMenu = (e: MouseEvent) => {
      e.preventDefault();
      handleClick(e.clientX, e.clientY, true);
    };
    const wheel = (e: WheelEvent) => {
      if (blocked()) return;
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(d) < 1) return;
      autoWalk.current = { dir: Math.sign(d), until: performance.now() + Math.min(260, 90 + Math.abs(d) * 1.2) };
    };
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerleave", leave);
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("contextmenu", ctxMenu);
    cv.addEventListener("wheel", wheel, { passive: false });
    return () => {
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerleave", leave);
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("contextmenu", ctxMenu);
      cv.removeEventListener("wheel", wheel);
    };
  }, [handleClick]);

  // --- main loop -----------------------------------------------------------
  useEffect(() => {
    const cv = canvasRef.current!;
    const ctx = cv.getContext("2d")!;
    let raf = 0;
    let last = performance.now();
    let W = 0, H = 0;
    let pixelFont = "monospace";
    let movedOnce = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      cv.width = Math.floor(W * dpr);
      cv.height = Math.floor(H * dpr);
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      // fit about 17 tiles tall and at least 12 across, so narrow phones still see whole buildings
      tileRef.current = Math.round(Math.max(24, Math.min(46, H / 17, W / 12)));
      pixelFont = getComputedStyle(document.documentElement).getPropertyValue("--font-pixel").trim() || "monospace";
    };
    resize();
    window.addEventListener("resize", resize);
    document.fonts?.ready.then(resize);

    // Static decorations
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.6, s: Math.random() < 0.2 ? 3 : 2 }));
    const clouds = Array.from({ length: 9 }, (_, i) => ({ x: i * 520 + Math.random() * 300, y: 30 + Math.random() * 140, w: 4 + Math.floor(Math.random() * 5) }));

    const collides = (w: World, x: number, y: number) => {
      const l = Math.floor(x - HALF_W), r = Math.floor(x + HALF_W - 1e-6);
      const t = Math.floor(y - BODY_H), b = Math.floor(y - 1e-6);
      for (let ty = t; ty <= b; ty++) for (let tx = l; tx <= r; tx++) if (isSolid(w, tx, ty)) return true;
      return false;
    };

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = worldRef.current;
      if (!w) return;
      const g = gameRef.current;
      const T = tileRef.current;
      const p = player.current;

      // ---- input → velocity
      let dir = 0;
      if (!blocked()) {
        if (keys.current.has("arrowleft") || keys.current.has("a")) dir -= 1;
        if (keys.current.has("arrowright") || keys.current.has("d")) dir += 1;
        dir += touchDir.current;
        if (!dir && autoWalk.current.until > now) dir = autoWalk.current.dir;
        const wantJump = keys.current.has(" ") || keys.current.has("arrowup") || keys.current.has("w") || keys.current.has("jump");
        if (wantJump && p.onGround) {
          p.vy = -JUMP;
          p.onGround = false;
          sfx.jump();
        }
      }
      dir = Math.max(-1, Math.min(1, dir));
      if (dir && !movedOnce) {
        movedOnce = true;
        g.unlock("hello");
      }
      p.vx = lerp(p.vx, dir * SPEED, 1 - Math.exp(-dt * 14));
      if (Math.abs(p.vx) < 0.05) p.vx = 0;
      if (dir) p.facing = dir;

      // ---- horizontal move with auto step-up
      const nx = p.x + p.vx * dt;
      if (!collides(w, nx, p.y)) p.x = nx;
      else if (p.onGround && !collides(w, nx, p.y - 1) && !collides(w, p.x, p.y - 1)) {
        p.y -= 1;
        p.x = nx;
        cam.current.y -= 0; // camera smooths it
      } else p.vx = 0;

      // ---- vertical move
      p.vy = Math.min(p.vy + GRAVITY * dt, 30);
      const ny = p.y + p.vy * dt;
      if (!collides(w, p.x, ny)) p.y = ny;
      else {
        if (p.vy > 0) p.y = Math.floor(ny - 1e-6) + 0;
        else p.y = Math.floor(ny - BODY_H) + 1 + BODY_H;
        p.vy = 0;
        while (collides(w, p.x, p.y) && p.y > 0) p.y -= 0.05;
      }
      p.onGround = collides(w, p.x, p.y + 0.05);
      if (p.y > w.rows + 4) {
        p.x = w.spawnCol + 0.5;
        p.y = w.surface[w.spawnCol];
        p.vy = 0;
      }

      if (p.onGround && Math.abs(p.vx) > 0.5) {
        p.walkT += dt * Math.abs(p.vx) * 1.4;
        p.stepT += dt;
        if (p.stepT > 0.32) { p.stepT = 0; sfx.step(); }
      } else p.walkT = 0;

      // ---- proximity
      let nearest: StationId | null = null;
      for (const st of w.stations) if (Math.abs(p.x - (st.col + 0.5)) <= st.width / 2 + 1.5) nearest = st.id;
      if (nearest !== nearRef.current) {
        nearRef.current = nearest;
        setNear(nearest);
        if (nearest) g.visit(nearest);
      }
      const heroNow = Math.abs(p.x - w.stations[0].col) < 13;
      if (heroNow !== heroRef.current) {
        heroRef.current = heroNow;
        setHeroVisible(heroNow);
      }

      // ---- camera
      const worldPxW = w.cols * T, worldPxH = w.rows * T;
      let tx = p.x * T - W / 2;
      let ty = (p.y - 1) * T - H * 0.6;
      tx = Math.max(0, Math.min(worldPxW - W, tx));
      ty = Math.max(-T * 6, Math.min(worldPxH - H, ty));
      if (!cam.current.init) { cam.current.x = tx; cam.current.y = ty; cam.current.init = true; }
      const k = 1 - Math.exp(-dt * 7);
      cam.current.x = lerp(cam.current.x, tx, k);
      cam.current.y = lerp(cam.current.y, ty, k);
      const cx = Math.round(cam.current.x), cy = Math.round(cam.current.y);

      // ---- day / night
      nightT.current = lerp(nightT.current, g.night ? 1 : 0, 1 - Math.exp(-dt * 3));
      const n = nightT.current;

      // ---- sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, mix([92, 167, 255], [8, 12, 34], n));
      sky.addColorStop(1, mix([196, 228, 255], [30, 40, 82], n));
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      if (n > 0.02) {
        ctx.globalAlpha = n;
        ctx.fillStyle = "#ffffff";
        for (const s of stars) {
          const sx = ((s.x * W * 1.5 - cx * 0.05) % W + W) % W;
          ctx.fillRect(Math.round(sx), Math.round(s.y * H), s.s, s.s);
        }
        ctx.globalAlpha = 1;
      }
      // sun & moon
      const orbX = W * 0.8 - cx * 0.02;
      const sunY = 60 + n * 260, moonY = 60 + (1 - n) * 260;
      ctx.fillStyle = "rgba(255,240,170,0.35)";
      ctx.fillRect(orbX - 10, sunY - 10, 76, 76);
      ctx.fillStyle = "#fff3a8";
      ctx.fillRect(orbX, sunY, 56, 56);
      ctx.fillStyle = "#e8ecf5";
      ctx.fillRect(orbX + 120, moonY, 44, 44);
      ctx.fillStyle = "#c5cbd9";
      ctx.fillRect(orbX + 128, moonY + 10, 10, 10);
      ctx.fillRect(orbX + 148, moonY + 26, 8, 8);

      // far hills (parallax)
      const hillC = mix([126, 176, 214], [24, 34, 66], n);
      ctx.fillStyle = hillC;
      const step8 = 24;
      for (let sx = -step8; sx < W + step8; sx += step8) {
        const wx = sx + cx * 0.25;
        const col = Math.floor(wx / step8);
        const hh = 70 + Math.abs(Math.sin(col * 0.37) * 60 + Math.sin(col * 0.11) * 50);
        const baseY = H * 0.62 - (cy * 0.25) * 0.4;
        ctx.fillRect(Math.floor(sx - (wx % step8)), Math.floor(baseY - hh), step8, H);
      }
      // clouds
      ctx.fillStyle = n > 0.5 ? "rgba(200,210,235,0.25)" : "rgba(255,255,255,0.9)";
      for (const c of clouds) {
        const span = W + 1200;
        const sx = (((c.x - cx * 0.4 + now * 0.006) % span) + span) % span - 400;
        ctx.fillRect(Math.round(sx), c.y, c.w * 32, 24);
        ctx.fillRect(Math.round(sx + 32), c.y - 16, (c.w - 2) * 32, 16);
      }

      // ---- tiles
      const c0 = Math.max(0, Math.floor(cx / T)), c1 = Math.min(w.cols - 1, Math.floor((cx + W) / T));
      const r0 = Math.max(0, Math.floor(cy / T)), r1 = Math.min(w.rows - 1, Math.floor((cy + H) / T));
      const lights: { x: number; y: number; s: number }[] = [];
      for (let y = r0; y <= r1; y++)
        for (let x = c0; x <= c1; x++) {
          const i = y * w.cols + x;
          const b = w.bg[i];
          if (b) {
            const ch = String.fromCharCode(b);
            const tex = texture(ch);
            if (tex) ctx.drawImage(tex, x * T - cx, y * T - cy, T, T);
            const li = BLOCKS[ch]?.light;
            if (li) lights.push({ x: x + 0.5, y: y + 0.5, s: li });
          }
        }
      // shade background layer slightly so the foreground reads as "in front"
      for (let y = r0; y <= r1; y++)
        for (let x = c0; x <= c1; x++) {
          const i = y * w.cols + x;
          if (w.bg[i] && !w.fg[i]) {
            ctx.fillStyle = "rgba(0,0,0,0.08)";
            ctx.fillRect(x * T - cx, y * T - cy, T, T);
          }
        }
      for (let y = r0; y <= r1; y++)
        for (let x = c0; x <= c1; x++) {
          const f = w.fg[y * w.cols + x];
          if (!f) continue;
          const ch = String.fromCharCode(f);
          const tex = texture(ch);
          if (tex) ctx.drawImage(tex, x * T - cx, y * T - cy, T, T);
          const li = BLOCKS[ch]?.light;
          if (li) lights.push({ x: x + 0.5, y: y + 0.5, s: li });
          // depth shading for buried blocks
          if (y > 0 && w.fg[(y - 1) * w.cols + x] && BLOCKS[ch]?.solid) {
            const depth = Math.min(1, (y - w.surface[x]) / 10);
            if (depth > 0) {
              ctx.fillStyle = `rgba(0,0,0,${depth * 0.45})`;
              ctx.fillRect(x * T - cx, y * T - cy, T, T);
            }
          }
        }

      // ---- signs above stations
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const st of w.stations) {
        const sx = (st.col + 0.5) * T - cx;
        if (sx < -200 || sx > W + 200) continue;
        const sy = (st.top - 1.4) * T - cy;
        const isNear = nearRef.current === st.id;
        const label = st.sign;
        ctx.font = `${Math.round(T * 0.42)}px ${pixelFont}`;
        const tw = ctx.measureText(label).width + T * 0.6;
        const bob = isNear ? Math.sin(now / 200) * 3 : 0;
        ctx.fillStyle = "#5a4325";
        ctx.fillRect(sx - 3, sy + T * 0.35 + bob, 6, T * 0.9);
        ctx.fillStyle = isNear ? "#f5c542" : "#b08a4e";
        ctx.fillRect(sx - tw / 2, sy - T * 0.4 + bob, tw, T * 0.8);
        ctx.fillStyle = "#3d2a12";
        ctx.fillRect(sx - tw / 2, sy + T * 0.32 + bob, tw, 3);
        ctx.fillStyle = "#2a1d10";
        ctx.fillText(label, sx, sy + bob + 1);
        if (g.visited.has(st.id)) {
          ctx.fillStyle = "#5fd35f";
          ctx.fillRect(sx + tw / 2 - 10, sy - T * 0.4 + bob + 4, 6, 6);
        }
      }
      // big name sign at spawn
      {
        const st = w.stations[0];
        const sx = (st.col - 6) * T - cx;
        const sy = (w.surface[st.col] - 3.2) * T - cy;
        if (sx > -400 && sx < W + 400) {
          ctx.font = `${Math.round(T * 0.38)}px ${pixelFont}`;
          const tw = Math.max(ctx.measureText(profile.name.toUpperCase()).width, ctx.measureText("WALK → TO EXPLORE").width) + T * 0.8;
          ctx.fillStyle = "#5a4325";
          ctx.fillRect(sx - 3, sy + T * 0.7, 6, T * 1.6);
          ctx.fillStyle = "#b08a4e";
          ctx.fillRect(sx - tw / 2, sy - T * 0.7, tw, T * 1.5);
          ctx.fillStyle = "#3d2a12";
          ctx.fillText(profile.name.toUpperCase(), sx, sy - T * 0.25);
          ctx.fillText("WALK → TO EXPLORE", sx, sy + T * 0.35);
        }
      }

      // ---- player
      const frameName = !p.onGround ? "walkB" : p.walkT === 0 ? "idle" : Math.floor(p.walkT * 2) % 2 ? "walkA" : "walkB";
      const spr = playerFrame(frameName);
      if (spr) {
        const sc = T / TEX;
        const pw = PLAYER_W * sc, ph = PLAYER_H * sc;
        const px = p.x * T - cx, py = p.y * T - cy;
        ctx.save();
        ctx.translate(Math.round(px), Math.round(py - ph));
        if (p.facing < 0) ctx.scale(-1, 1);
        ctx.drawImage(spr, -pw / 2, 0, pw, ph);
        ctx.restore();
        lights.push({ x: p.x, y: p.y - 1, s: 0.6 });
      }

      // ---- particles
      particles.current = particles.current.filter((pt) => (pt.life -= dt) > 0);
      for (const pt of particles.current) {
        pt.vy += 20 * dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        ctx.fillStyle = pt.c;
        const s = Math.max(2, pt.s * T);
        ctx.fillRect(Math.round(pt.x * T - cx), Math.round(pt.y * T - cy), s, s);
      }

      // ---- night overlay + lights
      if (n > 0.01) {
        ctx.fillStyle = `rgba(6,10,32,${0.5 * n})`;
        ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        for (const l of lights) {
          const lx = l.x * T - cx, ly = l.y * T - cy;
          const rad = T * 3.2 * l.s;
          if (lx < -rad || lx > W + rad || ly < -rad || ly > H + rad) continue;
          const grd = ctx.createRadialGradient(lx, ly, 0, lx, ly, rad);
          grd.addColorStop(0, `rgba(255,190,90,${0.38 * n})`);
          grd.addColorStop(1, "rgba(255,190,90,0)");
          ctx.fillStyle = grd;
          ctx.fillRect(lx - rad, ly - rad, rad * 2, rad * 2);
        }
        ctx.globalCompositeOperation = "source-over";
      }

      // ---- hover highlight
      if (mouse.current.inside && !blocked()) {
        const hx = Math.floor((mouse.current.x + cx) / T), hy = Math.floor((mouse.current.y + cy) / T);
        if (hx >= 0 && hy >= 0 && hx < w.cols && hy < w.rows) {
          const f = w.fg[hy * w.cols + hx];
          const canBreak = f && BLOCKS[String.fromCharCode(f)]?.breakable !== false;
          const canPlace = !f && g.selected && (g.inventory[g.selected] ?? 0) > 0;
          if (canBreak || canPlace) {
            ctx.strokeStyle = canBreak ? "rgba(0,0,0,0.75)" : "rgba(255,255,255,0.7)";
            ctx.lineWidth = 2;
            ctx.strokeRect(hx * T - cx + 1, hy * T - cy + 1, T - 2, T - 2);
          }
        }
      }
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  const nearMeta = near ? stationMeta.find((s) => s.id === near) : null;

  const hold = (d: number) => ({
    onPointerDown: (e: React.PointerEvent) => { e.preventDefault(); touchDir.current = d; },
    onPointerUp: () => (touchDir.current = 0),
    onPointerLeave: () => (touchDir.current = 0),
    onPointerCancel: () => (touchDir.current = 0),
  });

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 block touch-none select-none" aria-label="A blocky pixel world. Use the arrow keys to walk between stations, or use the Stations menu." />

      {/* Spawn hero card */}
      <div
        className={`pointer-events-none fixed left-1/2 top-[13%] z-10 w-[min(92vw,640px)] -translate-x-1/2 text-center transition-all duration-500 max-sm:top-[15%] max-sm:bg-black/30 max-sm:px-3 max-sm:py-4 ${
          heroVisible && !game.panel ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
        }`}
      >
        <h1 className="pixel-title text-4xl text-white drop-shadow-[3px_3px_0_rgba(0,0,0,0.6)] sm:text-6xl">{profile.name}</h1>
        <p className="mt-3 font-mono text-sm text-white drop-shadow-[2px_2px_0_#000] sm:text-base">{profile.tagline}</p>
        <p className="mt-4 inline-block bg-black/45 px-3 py-1.5 font-pixel text-[11px] tracking-wide text-white/90 sm:text-xs">
          <span className="mouse-only">← → walk · SPACE jump · E open · click blocks to break · ` terminal</span>
          <span className="touch-only">Use the buttons to walk · tap a building to open it</span>
        </p>
      </div>

      {/* Interaction prompt */}
      {nearMeta && !game.panel && !game.terminalOpen && (
        <button
          onClick={tryOpenNear}
          className="mc-btn fixed bottom-24 left-1/2 z-20 -translate-x-1/2 px-4 py-2 font-pixel text-sm sm:bottom-28"
        >
          <span className="mouse-only mr-2 rounded-sm bg-black/30 px-1.5">E</span>
          Open {nearMeta.label}
        </button>
      )}

      {/* Touch controls */}
      <div className="touch-only fixed bottom-4 left-4 z-20 gap-2">
        <button aria-label="Walk left" className="mc-btn h-14 w-14 text-xl" {...hold(-1)}>◀</button>
        <button aria-label="Walk right" className="mc-btn h-14 w-14 text-xl" {...hold(1)}>▶</button>
      </div>
      <div className="touch-only fixed bottom-4 right-4 z-20">
        <button
          aria-label="Jump"
          className="mc-btn h-14 w-14 text-xl"
          onPointerDown={(e) => { e.preventDefault(); keys.current.add("jump"); }}
          onPointerUp={() => keys.current.delete("jump")}
          onPointerLeave={() => keys.current.delete("jump")}
        >
          ▲
        </button>
      </div>
    </>
  );
}
