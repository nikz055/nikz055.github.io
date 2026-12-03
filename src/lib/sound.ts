// Tiny Web Audio synth: sound effects and a looping chiptune, no audio files.

let ctx: AudioContext | null = null;
let sfxOn = false;
let musicTimer: ReturnType<typeof setInterval> | null = null;

function ac() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = "square", vol = 0.06, when = 0, slide = 0) {
  const a = ac();
  if (!a) return;
  const t = a.currentTime + when;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, vol = 0.08) {
  const a = ac();
  if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource();
  const g = a.createGain();
  const f = a.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = 1200;
  g.gain.value = vol;
  src.buffer = buf;
  src.connect(f).connect(g).connect(a.destination);
  src.start();
}

export const sfx = {
  setEnabled(v: boolean) {
    sfxOn = v;
    if (v) ac();
  },
  get enabled() {
    return sfxOn;
  },
  step() { if (sfxOn) noise(0.05, 0.03); },
  jump() { if (sfxOn) tone(330, 0.12, "square", 0.04, 0, 220); },
  break() { if (sfxOn) noise(0.18, 0.12); },
  place() { if (sfxOn) { noise(0.06, 0.08); tone(180, 0.06, "triangle", 0.05); } },
  open() { if (sfxOn) { tone(523, 0.07, "square", 0.04); tone(784, 0.1, "square", 0.04, 0.07); } },
  close() { if (sfxOn) tone(392, 0.08, "square", 0.035, 0, -120); },
  click() { if (sfxOn) tone(880, 0.03, "square", 0.03); },
  ore() { if (sfxOn) { tone(988, 0.08, "triangle", 0.06); tone(1318, 0.12, "triangle", 0.05, 0.06); } },
  boom() { if (sfxOn) { noise(0.5, 0.25); tone(90, 0.4, "sawtooth", 0.08, 0, -50); } },
  achievement() {
    if (!sfxOn) return;
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.14, "square", 0.045, i * 0.09));
  },
};

// A gentle 8-bar arpeggio loop.
const PROGRESSION = [
  [262, 330, 392, 494],
  [220, 262, 330, 392],
  [175, 220, 262, 330],
  [196, 247, 294, 392],
];

export const music = {
  get playing() {
    return musicTimer !== null;
  },
  start() {
    if (musicTimer) return;
    if (!ac()) return;
    let step = 0;
    const beat = 0.22;
    const tick = () => {
      const chord = PROGRESSION[Math.floor(step / 8) % PROGRESSION.length];
      const note = chord[[0, 1, 2, 3, 2, 1, 2, 3][step % 8]];
      tone(note, beat * 0.9, "triangle", 0.035);
      if (step % 8 === 0) tone(chord[0] / 2, beat * 7, "sine", 0.05);
      step++;
    };
    tick();
    musicTimer = setInterval(tick, beat * 1000);
  },
  stop() {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
  },
};
