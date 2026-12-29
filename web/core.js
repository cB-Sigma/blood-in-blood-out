// The Blood module, unpacked into plain objects, and a bot that plays the title screen.
export const KINDS = ['Aspirin', 'Tick', 'Heparin', 'Citrate', 'Dabi', 'Skeeter', 'Warfarin', 'Hirudo', 'Inmate', 'Lifter', 'Cop', 'Gunner', 'Riot'];
export function core(instance) {
  const x = instance.exports, N = 16384; x.__wasm_call_ctors?.(); const ptr = x.blood_alloc(N * 4, 16) >>> 0; let h = 0n;
  return {
    start(seed) { if (h) x.run_free(h); h = x.run_new(seed >>> 0); },
    step(i) {
      if (!x.run_step(h, i.mx, i.my, i.ax, i.ay, i.dash ? 1 : 0, ptr, N)) throw new Error('the run is gone');
      const m = new Float32Array(x.memory.buffer, ptr, N); let n = 40;
      const s = { x: m[0], y: m[1], vx: m[2], vy: m[3], blood: m[4], score: m[5], kills: m[6], combo: m[7], comboLeft: m[8], wave: m[9], time: m[10], dash: m[11], wait: m[12], safe: m[13], shield: m[14], rhesus: m[15], quick: m[16], dead: m[17] > 0, orbit: [m[22], m[23]], twist: m[24], twistLeft: m[25], leg: m[26] > 0, car: { x: m[27], y: m[28], v: m[29], wait: m[30] }, weapon: m[32], ammo: m[33], full: m[37] };
      const take = (count, size, f) => Array.from({ length: count }, () => { const o = f(n); n += size; return o; });
      s.foes = take(m[18], 8, i => ({ kind: m[i], x: m[i + 1], y: m[i + 2], arriving: m[i + 3], mood: m[i + 4], hp: m[i + 5], fx: m[i + 6], fy: m[i + 7] }));
      s.shots = take(m[19], 3, i => ({ x: m[i], y: m[i + 1], life: m[i + 2] })); s.gifts = take(m[20], 4, i => ({ crew: m[i], x: m[i + 1], y: m[i + 2], life: m[i + 3] }));
      s.events = take(m[21], 4, i => ({ kind: m[i], x: m[i + 1], y: m[i + 2], n: m[i + 3] })); s.beams = take(m[31], 3, i => ({ row: m[i] > 0, at: m[i + 1], clock: m[i + 2] })); s.slugs = take(m[34], 5, i => ({ kind: m[i], x: m[i + 1], y: m[i + 2], vx: m[i + 3], vy: m[i + 4] })); s.fires = take(m[35], 3, i => ({ x: m[i], y: m[i + 1], life: m[i + 2] })); s.crates = take(m[36], 4, i => ({ weapon: m[i], x: m[i + 1], y: m[i + 2], life: m[i + 3] })); return s;
    },
  };
}
export function bot(s, skill = 1) {
  const live = s.foes.filter(f => f.arriving <= 0).map(f => ({ ...f, d: Math.hypot(f.x - s.x, f.y - s.y) })).sort((a, b) => a.d - b.d), t = live[0], g = s.crates[0] || s.gifts.find(x => x.crew < 4);
  if (!t) return { mx: 900 - s.x, my: 600 - s.y, ax: 0, ay: 0, dash: false };
  const go = g || (t.d > 260 ? t : null), dx = go ? go.x - s.x : s.x - t.x, dy = go ? go.y - s.y : s.y - t.y, l = Math.hypot(dx, dy) || 1;
  return { mx: dx / l, my: dy / l, ax: t.x - s.x, ay: t.y - s.y, dash: t.d < 360 && Math.random() < skill };
}
