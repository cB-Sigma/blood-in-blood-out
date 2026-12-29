// Plays runs with bots of different skill and prints how long they last. Usage: pace.mjs game.wasm
import { readFileSync } from 'node:fs'; import { core, bot } from '../web/core.js';
const c = core((await WebAssembly.instantiate(readFileSync(process.argv[2]), {})).instance);
for (const [name, skill] of [['does nothing', 0], ['slow hands', .04], ['ok hands', .1], ['fast hands', .3]]) {
  const T = [], W = [], K = []; let worst = 0, cap = 0; const t0 = performance.now();
  for (let r = 0; r < 16; r++) { c.start(r * 77 + 5); let s = c.step({ mx: 0, my: 0, ax: 0, ay: 0, dash: false }), n = 0;
    while (!s.dead && n++ < 60 * 400) { const t = performance.now(); s = c.step(skill ? bot(s, skill) : { mx: 0, my: 0, ax: 0, ay: 0, dash: false }); worst = Math.max(worst, performance.now() - t); }
    cap += !s.dead; T.push(s.time); W.push(s.wave); K.push(s.kills); if (performance.now() - t0 > 12000) break; }
  const mid = a => a.sort((x, y) => x - y)[a.length >> 1]; console.log(`${name}: median ${mid(T).toFixed(0)}s (${T[0].toFixed(0)} to ${T.at(-1).toFixed(0)}), wave ${mid(W)}, ${mid(K)} kills, ${cap} still alive, slowest step ${worst.toFixed(1)}ms, ${T.length} runs`);
}
