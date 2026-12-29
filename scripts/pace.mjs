// Plays runs with bots of different habits and prints how long they last. Usage: pace.mjs game.wasm
import { readFileSync } from 'node:fs'; import { core, bot } from '../web/core.js';
const c = core((await WebAssembly.instantiate(readFileSync(process.argv[2]), {})).instance), still = { mx: 0, my: 0, ax: 0, ay: 0, dash: false };
const near = (s, f) => Math.hypot(f.x - s.x, f.y - s.y);
// Plays like a person who has learned the rules: flanks shields, leaves bombs, picks targets.
function careful(s, skill) {
  const b = bot(s, skill), ok = s.foes.filter(f => f.arriving <= 0 && !(f.kind === 12 && f.mood === 0)).sort((p, q) => near(s, p) - near(s, q)), t = ok[0], fuse = s.shots.find(o => o.life < 0 && near(s, o) < 230);
  if (fuse) { const l = near(s, fuse) || 1, ax = (s.x - fuse.x) / l, ay = (s.y - fuse.y) / l; return { mx: ax, my: ay, ax: ax * 100, ay: ay * 100, dash: b.dash }; }
  return t ? { ...b, ax: t.x - s.x, ay: t.y - s.y, dash: near(s, t) < 290 && Math.random() < skill } : { ...b, dash: false };
}
const PLAYERS = [['does nothing', () => still], ['taps, never moves', (s, n) => ({ ...still, dash: n % 7 === 0 })], ['phone: tap tap', (s, n) => { const t = s.foes.filter(f => f.arriving <= 0).sort((p, q) => near(s, p) - near(s, q))[0]; if (!t) return still; const l = near(s, t) || 1, w = Math.sin(n / 23) * .35, x = (t.x - s.x) / l, y = (t.y - s.y) / l; const mx = x * Math.cos(w) - y * Math.sin(w), my = x * Math.sin(w) + y * Math.cos(w); return { mx, my, ax: mx, ay: my, dash: n % 11 === 0 }; }], ['mashes the mouse', (s, n) => { const a = n / 40; return { mx: Math.cos(a), my: Math.sin(a), ax: Math.cos(a) * 200, ay: Math.sin(a) * 200, dash: n % 6 === 0 }; }], ['aims, no thinking', s => bot(s, .15)], ['learned, average', s => careful(s, .08)], ['learned, sharp', s => careful(s, .3)]];
for (const [name, play] of PLAYERS) { const T = [], W = []; const t0 = performance.now();
  for (let r = 0; r < 30 && performance.now() - t0 < 5500; r++) { c.start(r * 77 + 5); let s = c.step(still), n = 0; while (!s.dead && n++ < 60 * 400) s = c.step(play(s, n)); T.push(s.time); W.push(s.wave); }
  const at = (a, p) => a.sort((x, y) => x - y)[Math.floor(p * (a.length - 1))]; console.log(`${name.padEnd(20)} median ${at(T, .5).toFixed(0)}s, best ${at(T, 1).toFixed(0)}s, wave ${at(W, .5)} (${T.length} runs)`); }
