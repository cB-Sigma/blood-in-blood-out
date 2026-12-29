// Every sound is made here from oscillators and noise. No recordings, no files.
// Music: one groove per place and one for bosses. Layers come in with the combo, the tempo creeps up,
// and as you bleed out the whole band sinks underwater until all you hear is your own heart.
const Sound = (() => {
  let c, out, sfx, band, wet, low, noise, next = 0, step = 0, mode = 0, playing = false, beatAt = 0; const last = {};
  const now = { theme: 0, mult: 1, blood: 100 };
  const N = null, SEMI = n => 2 ** (n / 12);
  // Drums: x is a hit. Bass and lead: semitones over the root, one entry per sixteenth.
  const THEMES = [
    { bpm: 104, root: 43.65, bars: [0, 0, 5, 3], kick: 'x..x..x...x.....', snare: '....x.......x..x', hat: 'x.xxx.x.x.xxx.x.', bass: [0, N, N, 0, N, N, 12, N, 10, N, 7, N, N, 3, 5, N], lead: [24, N, N, 22, N, 19, N, N, 17, N, 19, N, N, N, N, N], voice: 'whine', chop: '..x...x...x...x.' },
    { bpm: 122, root: 41.2, bars: [0, 0, 1, 0], kick: 'x...x...x..xx...', snare: '....x.......x...', hat: '..x...x...x...xx', bass: [0, 0, N, 0, N, 0, N, 1, 0, 0, N, 0, N, 3, 1, N], lead: [N, N, 12, N, N, 13, N, N, 12, N, N, N, 7, N, 8, N], voice: 'horn', chop: '....x.......x...' },
    { bpm: 130, root: 38.9, bars: [0, 3, 1, 0], kick: 'x..x..x.x..x..x.', snare: '....x..x....x...', hat: 'xxxxxxxxxxxxxxxx', bass: [0, N, 0, 12, N, 0, N, 0, 0, N, 0, 13, N, 0, 10, N], lead: [24, N, 25, N, 24, N, 19, N, 24, N, 25, N, 27, N, 25, N], voice: 'bell', chop: 'x.......x.......' },
    { bpm: 112, root: 49, bars: [0, 5, 7, 0], kick: 'x...x...x...x...', snare: '......x.......x.', hat: 'x.xxx.xxx.xxx.xx', bass: [0, N, N, N, 7, N, N, N, 12, N, N, N, 7, N, 5, N], lead: [12, N, 15, N, 19, N, N, 17, N, 15, N, 14, 15, N, N, N], voice: 'horn', chop: '..x...x...x...x.' },
    { bpm: 142, root: 36.7, bars: [0, 0, 1, 3], kick: 'x.x...x.x.x...xx', snare: '....x.......x.x.', hat: 'x.x.x.x.x.x.x.x.', bass: [0, 0, 12, 0, 0, 1, 0, 0, 12, 0, 0, 3, 0, 1, 0, 6], lead: [24, N, N, 25, N, N, 24, N, 30, N, N, 27, N, 25, N, N], voice: 'horn', chop: 'x..x..x.x..x..x.' },
  ];
  const env = (g, t, len, atk = .003) => { const a = c.createGain(); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + atk); a.gain.exponentialRampToValueAtTime(.001, t + Math.max(len, atk + .01)); return a; };
  const tone = (f, t, len, g, type = 'sine', to = f, dest = sfx, atk) => { const o = c.createOscillator(), a = env(g, t, len, atk); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); o.connect(a).connect(dest); o.start(t); o.stop(t + len + .02); return o; };
  const hiss = (t, len, g, f, q = 1, dest = sfx, type = 'bandpass', to = f) => { const s = c.createBufferSource(), a = env(dest === sfx ? g * 3.4 : g, t, len), b = c.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + len); b.Q.value = q; s.connect(b).connect(a).connect(dest); s.start(t, Math.random() * .4, len + .02); };
  const metal = (f, t, len, g) => { for (const [m, k] of [[1, 1], [1.51, .7], [2.27, .55], [3.13, .4], [4.4, .25]]) tone(f * m, t, len * (1.2 - m * .14), g * k, 'triangle', f * m, sfx); };
  function pluck(f, t, len, g, open) { const o = c.createOscillator(), b = c.createBiquadFilter(), a = env(g, t, len); o.type = 'sawtooth'; o.frequency.value = f; b.type = 'lowpass'; b.Q.value = 7; b.frequency.setValueAtTime(open, t); b.frequency.exponentialRampToValueAtTime(110, t + len); o.connect(b).connect(a).connect(band); o.start(t); o.stop(t + len + .02); tone(f, t, len, g * .8, 'sine', f, band); }
  function sing(voice, f, t, len, g) {
    if (voice === 'whine') { const o = c.createOscillator(), v = c.createOscillator(), d = c.createGain(), a = env(g, t, len * 1.8, .04); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .94, t); o.frequency.exponentialRampToValueAtTime(f, t + .07); v.frequency.value = 6; d.gain.value = f * .012; const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = 2400; v.connect(d).connect(o.frequency); o.connect(b).connect(a); a.connect(band); a.connect(wet); for (const x of [o, v]) { x.start(t); x.stop(t + len * 1.8 + .02); } }
    else if (voice === 'horn') for (const d of [.995, 1.005]) { const o = tone(f * d, t, len * 1.3, g * .7, 'sawtooth', f * d, wet, .02); o.frequency.value = f * d; tone(f * d, t, len * 1.2, g * .5, 'square', f * d, band, .015); }
    else { tone(f, t, len * 3, g, 'triangle', f, wet); tone(f * 2.01, t, len, g * .4, 'sine', f * 2.01, band); }
  }
  function sixteenth(t, i, T, len) {
    const bar = T.bars[(i >> 4) % 4], s = i % 16, on = p => p[s] === 'x', m = now.mult;
    if (on(T.kick)) { tone(155, t, .24, .95, 'sine', 43, band); hiss(t, .012, .35, 3500, 1, band); }
    if (on(T.snare)) { hiss(t, .15, .5, 1900, .6, band); tone(210, t, .09, .3, 'triangle', 140, band); if (m > 2) hiss(t, .09, .3, 1100, 2, wet); }
    if (m > 1 && on(T.hat)) hiss(t, s % 4 === 2 ? .07 : .03, .17, 9000, 1, band, 'highpass');
    if (T.bass[s] !== N) pluck(T.root * SEMI(T.bass[s] + bar), t, len * 1.7, .34, 380 + m * 130);
    if (m > 1 && on(T.chop)) for (const n of [24, 27, 31]) tone(T.root * SEMI(n + bar), t, .11, .055, 'sawtooth', T.root * SEMI(n + bar), band);
    if (m > 3 && T.lead[s] !== N && (i >> 6) % 2 === 0) sing(T.voice, T.root * 2 * SEMI(T.lead[s] + bar), t, len * 1.6, .1);
    if (m > 6 && s % 2) hiss(t, .03, .11, 6500, 3, band);
    if (s === 0 && (i >> 4) % 8 === 0) hiss(t, .9, .2, 7000, .4, wet, 'highpass');
  }
  function schedule(until) {
    if (!playing || !c) return; const T = THEMES[now.theme]; if (next < c.currentTime) next = c.currentTime + .04;
    while (next < until) { const len = 60 / (T.bpm * (1 + Math.min(now.mult, 10) * .009)) / 4; sixteenth(next, step, T, len); step++; next += len; }
    // Your own pulse, louder and faster the less you have left.
    if (now.blood < 45) { const need = 1 - now.blood / 45; if (beatAt < c.currentTime) beatAt = c.currentTime + .05; while (beatAt < until) { tone(74, beatAt, .13, .5 + need * .5, 'sine', 40); tone(62, beatAt + .17, .16, .35 + need * .4, 'sine', 34); beatAt += 1 - need * .55; } }
  }
  const go = (key, gap, f) => { if (!c || mode === 2) return; const t = c.currentTime; if (t - (last[key] ?? -9) < gap) return; last[key] = t; f(t + .001); };
  const levels = () => { if (c) { out.gain.value = mode === 2 ? 0 : .8; band.gain.value = mode ? 0 : .4; } };
  function build(ctx) {
    c = ctx; const k = c.createDynamicsCompressor(), lim = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; lim.threshold.value = -4; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .08;
    out = c.createGain(); const trim = c.createGain(); trim.gain.value = .62; const soft = c.createWaveShaper(), curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) curve[i] = Math.tanh((i / 1024 - 1) * 1.25) * .9; soft.curve = curve; k.connect(lim).connect(trim).connect(soft).connect(out).connect(c.destination); sfx = c.createGain(); sfx.gain.value = 1.9; sfx.connect(k); band = c.createGain(); low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 18000; band.connect(low).connect(k);
    noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // A concrete room.
    const len = c.sampleRate * 1.3 | 0, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const r = ir.getChannelData(ch); for (let i = 0; i < len; i++) r[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; } const rev = c.createConvolver(); rev.buffer = ir; wet = c.createGain(); wet.gain.value = .55; wet.connect(rev).connect(band); levels();
  }
  const S = {
    wake() { if (!c) { build(new (window.AudioContext || window.webkitAudioContext)()); setInterval(() => schedule(c.currentTime + .16), 40); } c.resume(); },
    offline(ctx, theme, mult, blood, secs) { build(ctx); playing = true; Object.assign(now, { theme, mult, blood }); schedule(secs); },
    play(v) { playing = v; if (v) { step = 0; next = 0; } },
    state(place, boss, mult, blood) { const th = boss ? 4 : place; if (th !== now.theme) { now.theme = th; step = 0; } now.mult = mult; now.blood = blood; if (c) low.frequency.setTargetAtTime(blood > 45 ? 18000 : 260 + (blood / 45) ** 2 * 7000, c.currentTime, .15); },
    get label() { return ['Sound on', 'Music off', 'Sound off'][mode]; }, get mode() { return mode; }, set mode(m) { mode = m % 3; levels(); },
    alarm(n = 4) { go('alarm', .5, t => { const a = c.createGain(), len = n * .42; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(.12, t + .03); a.gain.setValueAtTime(.12, t + len - .15); a.gain.linearRampToValueAtTime(.0001, t + len); a.connect(sfx); for (const d of [1, 1.012]) { const o = c.createOscillator(); o.type = 'sawtooth'; for (let i = 0; i < n; i++) { o.frequency.setValueAtTime(470 * d, t + i * .42); o.frequency.linearRampToValueAtTime(780 * d, t + i * .42 + .32); } o.connect(a); o.start(t); o.stop(t + len); } }); },
    door() { go('door', .07, t => { hiss(t, .16, .35, 2600, 5, sfx, 'bandpass', 900); metal(170, t + .13, .7, .22); hiss(t + .13, .12, .45, 420, .7); tone(88, t + .13, .25, .5, 'sine', 40); }); },
    boss() { go('boss', 1, t => { for (const f of [73, 77.8, 110]) tone(f, t, 1.5, .24, 'sawtooth', f * .97, sfx, .03); tone(60, t, .9, .9, 'sine', 28); metal(98, t, 1.4, .13); }); },
    grito() { go('grito', 1, t => { const o = c.createOscillator(), v = c.createOscillator(), d = c.createGain(), a = env(.5, t, 1.3, .06); o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t); o.frequency.linearRampToValueAtTime(920, t + .22); o.frequency.linearRampToValueAtTime(780, t + .7); o.frequency.exponentialRampToValueAtTime(330, t + 1.3); v.frequency.value = 9; d.gain.value = 42; v.connect(d).connect(o.frequency); for (const [f, g] of [[850, 1], [1250, .7], [2700, .3]]) { const b = c.createBiquadFilter(), l = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 7; l.gain.value = g; o.connect(b).connect(l).connect(a); } a.connect(sfx); for (const x of [o, v]) { x.start(t); x.stop(t + 1.35); } }); },
    wave() { go('wave', .4, t => [0, 7, 12].forEach((n, i) => tone(196 * SEMI(n), t + i * .07, .22, .16, 'square', 196 * SEMI(n)))); },
    kill(n) { go('kill', .028, t => { const f = 196 * SEMI([0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24][Math.min(n, 60) % 11] + 12 * Math.min(n / 22 | 0, 1)); hiss(t, .1, .75, 750, .7, sfx, 'bandpass', 260); hiss(t + .015, .05, .35, 3200, 1.5); tone(170, t, .09, .5, 'sine', 48); tone(f, t, .13, .22, 'triangle'); }); },
    slash() { go('slash', .05, t => { hiss(t, .13, .55, 6800, 2, sfx, 'bandpass', 1900); tone(2600, t, .16, .035, 'triangle', 2450); }); }, stab() { go('stab', .06, t => { hiss(t, .06, .3, 3800, 3); tone(140, t, .06, .3, 'sine', 60); }); },
    dash() { go('dash', .05, t => hiss(t, .15, .3, 700, .8, sfx, 'bandpass', 2600)); },
    blast() { go('blast', .06, t => { hiss(t, .55, 1.1, 1400, .4, sfx, 'lowpass', 90); tone(130, t, .5, 1, 'sine', 24); hiss(t, .03, .8, 4000, .7); }); },
    hurt() { go('hurt', .1, t => { tone(300, t, .22, .4, 'sawtooth', 70); hiss(t, .12, .7, 520, .8); tone(95, t, .2, .8, 'sine', 38); }); }, gift() { go('gift', .1, t => [0, 4, 7, 11, 14].forEach((n, i) => tone(440 * SEMI(n), t + i * .045, .2, .15, 'triangle'))); },
    gun(k) { go('gun', .045, t => { if (k === 2) { hiss(t, .42, 1.2, 2600, .4, sfx, 'lowpass', 150); tone(150, t, .26, 1, 'sine', 30); hiss(t, .025, 1, 5000, .5); hiss(t + .25, .05, .4, 2400, 5); hiss(t + .34, .05, .45, 1700, 5); } else if (k === 3) { hiss(t, .08, .6, 2300, .6, sfx, 'lowpass', 400); tone(190, t, .06, .5, 'sine', 62); hiss(t, .012, .5, 6000, .7); } else hiss(t, .2, .4, 900, 1.2, sfx, 'bandpass', 2200); }); },
    fire() { go('fire', .1, t => { for (let i = 0; i < 5; i++) tone(2100 + Math.random() * 2600, t + i * .012, .1, .07, 'triangle'); hiss(t + .03, 1.1, .7, 260, .5, sfx, 'lowpass', 900); }); }, cock() { go('cock', .1, t => { hiss(t, .04, .6, 2600, 5); hiss(t + .1, .05, .75, 1800, 5); metal(620, t + .1, .09, .05); }); },
    slap() { go('slap', .05, t => { hiss(t, .045, 1.1, 1900, .9); tone(460, t, .05, .4, 'square', 150); }); }, clang() { go('clang', .09, t => { metal(310, t, .3, .14); tone(80, t, .16, .6, 'sine', 38); }); },
    horn() { go('horn', .8, t => [[392, 0], [392, .1], [392, .2], [523, .3], [659, .52], [392, .72], [392, .82], [392, .92], [523, 1.02], [659, 1.24]].forEach(([f, d]) => { for (const m of [1, 1.26]) tone(f * m, t + d, .13, .13, 'square', f * m); })); },
    siren() { go('siren', 1, t => { const o = c.createOscillator(), a = c.createGain(); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(.09, t + .1); a.gain.setValueAtTime(.09, t + 2.8); a.gain.linearRampToValueAtTime(.0001, t + 3.4); o.type = 'sawtooth'; for (let i = 0; i < 5; i++) { o.frequency.setValueAtTime(600, t + i * .64); o.frequency.linearRampToValueAtTime(1150, t + i * .64 + .32); o.frequency.linearRampToValueAtTime(600, t + i * .64 + .64); } const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 1200; b.Q.value = .8; o.connect(b).connect(a).connect(sfx); o.start(t); o.stop(t + 3.4); }); },
    zap() { go('zap', .05, t => { hiss(t, .18, .8, 3000, .6, sfx, 'bandpass', 500); tone(1100, t, .16, .25, 'sawtooth', 90); }); }, bells() { go('bells', 1, t => { for (let i = 0; i < 28; i++) tone(523 * SEMI([0, 4, 7, 12, 7, 4, 9, 5][i % 8]), t + i * .24, .4, .11, 'triangle', 523 * SEMI([0, 4, 7, 12, 7, 4, 9, 5][i % 8]), sfx); }); }, power() { go('power', 1, t => { tone(220, t, 1.1, .45, 'sawtooth', 24); metal(140, t, .5, .15); }); },
    die() { go('die', 1, t => { tone(330, t, 1.3, .4, 'sawtooth', 28); hiss(t, .9, .7, 900, .5, sfx, 'lowpass', 80); tone(74, t + .5, .16, .8, 'sine', 40); tone(62, t + .7, .2, .6, 'sine', 34); tone(74, t + 1.5, .2, .5, 'sine', 36); }); },
  };
  return S;
})();
// Phones that can vibrate. iPhones do not let web pages do it.
const Buzz = { on: true, last: 0, can: typeof navigator.vibrate === 'function' && matchMedia('(pointer:coarse)').matches, go(p, gap = 0) { const t = performance.now(); if (!this.on || !this.can || t - this.last < gap) return; this.last = t; try { navigator.vibrate(p); } catch { } } };
