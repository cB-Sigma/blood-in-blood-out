// Plays a chapter many times with a noisy greedy policy. Usage: bot.mjs game.wasm chapter seconds [perks]
import { readFileSync } from 'node:fs'; import { wrap } from './engine.mjs';
const [, , wasm, ch, secs = '15', perks = '0'] = process.argv;
const e = wrap((await WebAssembly.instantiate(readFileSync(wasm), {})).instance);
const chapter = +ch; let seed = 7 + chapter; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const goalWho = { 0: 10, 3: 8 }, goalSide = { 1: 'Side.Leech' };
function score(v, [op, a, b], careful) {
  const u = v.units[a], t = v.units[b], foe = r => v.units.some(x => x.fate === 'Fate.In' && x.room === r && /Thinner|Leech/.test(x.side));
  if (op === 'Op.Hit') { if (t.side === 'Side.Vena') return 6; const kill = u.dmg >= t.pints;
    return (kill ? 9 : 5) + (kill && u.rank === 'Rank.Prospect' ? 6 : 0) + (goalWho[chapter] === t.who || goalSide[chapter] === t.side ? 2 : 0) - (v.heat > 6 ? 5 : 0) - (chapter === 0 && u.who !== 0 && kill ? 6 : 0); }
  if (op === 'Op.Give') return t.talking ? 12 : t.loyalty <= 1 ? 7 : t.pints < 2 ? 4 : 0;
  if (op === 'Op.Move') return chapter === 4 && !foe(b) ? (v.units.some(x => x.room === b && x.side === 'Side.Vena') ? 1 : 4) : foe(b) && !foe(u.room) ? 5 : 1;
  if (op === 'Op.Guard') return foe(u.room) ? 3 : 0;
  if (op === 'Op.Bribe') return v.heat > 6 ? 8 : 0;
  if (op === 'Op.Arm') return foe(u.room) && !u.acted ? 5 : 0;
  return 2;
}
const out = {}, beats = []; let n = 0; const end = performance.now() + secs * 1000;
while (performance.now() < end) {
  const h = e.start(chapter, +perks, 0, 0); const noise = 1 + rnd() * 8; let v = e.view(h);
  for (let i = 0; i < 400 && v.outcome === 'Outcome.Playing'; i++) {
    let best = null, bs = 2.5 + rnd() * 2;
    for (const c of v.legal) { const s = score(v, c) + rnd() * noise; if (s > bs) { bs = s; best = c; } }
    if (best) e.play(h, best[0].slice(3), best[1], best[2]); else e.endBeat(h);
    v = e.view(h);
  }
  out[v.outcome.slice(8)] = (out[v.outcome.slice(8)] || 0) + 1; if (v.outcome === 'Outcome.Won') beats.push(v.beat); e.free(h); n++;
}
beats.sort((a, b) => a - b);
const idle = e.start(chapter, +perks, 0, 0); let iv = e.view(idle); while (iv.outcome === 'Outcome.Playing') { e.endBeat(idle); iv = e.view(idle); }
console.log(`chapter ${chapter + 1}: ${n} games`, JSON.stringify(out), `win ${(100 * (out.Won || 0) / n).toFixed(1)}%`, `beats min ${beats[0]} median ${beats[beats.length >> 1]}`, `| doing nothing: ${iv.outcome.slice(8)} at beat ${iv.beat}`);
