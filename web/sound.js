// All sound is made here, from oscillators and noise. The beat follows the wave and the combo.
const Sound = (() => {
  let c, out, noise, next = 0, beat = 0, on = true, heat = 0, bpm = 124, playing = false;
  const tone = (f, t, len, g, type = 'sine', to = f) => { const o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(a).connect(out); o.start(t); o.stop(t + len); };
  const hiss = (t, len, g, f, q = 1) => { const s = c.createBufferSource(), a = c.createGain(), b = c.createBiquadFilter(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(b).connect(a).connect(out); s.start(t, Math.random() * .5, len); };
  const RIFF = [41.2, 41.2, 82.4, 41.2, 49, 41.2, 61.7, 55], UP = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24];
  function schedule() {
    if (!playing) return;
    if (next < c.currentTime) next = c.currentTime + .03;
    while (next < c.currentTime + .14) {
      const step = beat % 16;
      if (step % 4 === 0) tone(150, next, .2, .7, 'sine', 42);
      if (step % 4 === 3 && step > 8) tone(110, next, .12, .35, 'sine', 45);
      if (step % 2 === 0) tone(RIFF[(step >> 1) % 8] * (heat > 6 && step % 4 === 2 ? 2 : 1), next, .16, .2, 'sawtooth');
      if (heat > 1 && step % 4 === 2) hiss(next, .05, .22, 8000);
      if (heat > 3 && step % 8 === 4) hiss(next, .16, .4, 1800, .7);
      if (heat > 5) tone(164.8 * 2 ** (UP[(beat * 3) % 7] / 12), next, .09, .07, 'square');
      beat++; next += 60 / bpm / 4;
    }
  }
  return {
    wake() { if (!c) { c = new (window.AudioContext || window.webkitAudioContext)(); const k = c.createDynamicsCompressor(); out = c.createGain(); out.gain.value = on ? .5 : 0; out.connect(k).connect(c.destination); noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; setInterval(schedule, 40); } c.resume(); },
    play(v) { playing = v; }, mood(mult, wave) { heat = mult + Math.min(wave / 3, 3); bpm = 124 + Math.min(wave * 3, 36) + mult * 2; },
    mute() { on = !on; if (out) out.gain.value = on ? .5 : 0; return on; }, get on() { return on; },
    kill(n) { if (!c) return; const t = c.currentTime; tone(220 * 2 ** (UP[Math.min(n, 60) % 11] / 12 + Math.min(n / 11 | 0, 2)), t, .14, .22, 'triangle'); hiss(t, .09, .5, 900, .6); tone(180, t, .08, .4, 'square', 50); },
    dash() { c && hiss(c.currentTime, .12, .3, 2600, .8); }, blast() { if (!c) return; const t = c.currentTime; hiss(t, .4, 1, 300, .4); tone(120, t, .4, .8, 'sine', 28); },
    hurt() { if (!c) return; tone(240, c.currentTime, .25, .5, 'sawtooth', 60); }, gift() { if (!c) return; [0, 4, 7, 12].forEach((n, i) => tone(440 * 2 ** (n / 12), c.currentTime + i * .05, .15, .2, 'triangle')); },
    slash() { if (!c) return; const t = c.currentTime; hiss(t, .1, .5, 5200, 2.5); tone(1900, t, .07, .06, 'sawtooth', 700); }, stab() { c && hiss(c.currentTime, .06, .18, 3800, 3); },
    gun(k) { if (!c) return; const t = c.currentTime; if (k === 2) { hiss(t, .28, 1.1, 700, .4); tone(160, t, .22, .8, 'square', 35); hiss(t + .24, .05, .3, 3000, 3); } else if (k === 3) { hiss(t, .06, .5, 1600, .7); tone(210, t, .05, .3, 'square', 80); } else { hiss(t, .16, .4, 1500, 1.5); } },
    fire() { if (!c) return; const t = c.currentTime; hiss(t, .1, .6, 5000, 2); hiss(t + .05, .8, .6, 500, .5); }, cock() { if (!c) return; const t = c.currentTime; hiss(t, .04, .5, 2600, 4); hiss(t + .1, .05, .6, 1900, 4); }, slap() { if (!c) return; hiss(c.currentTime, .05, 1, 2100, 1); tone(420, c.currentTime, .05, .4, 'square', 160); },
    horn() { if (!c) return; [[392, 0], [392, .1], [392, .2], [523, .3], [659, .52], [392, .72], [392, .82], [392, .92], [523, 1.02], [659, 1.24]].forEach(([f, d]) => { tone(f, c.currentTime + d, .11, .2, 'square', f); tone(f * 1.26, c.currentTime + d, .11, .12, 'square', f * 1.26); }); },
    siren() { if (!c) return; for (let i = 0; i < 5; i++) { tone(620, c.currentTime + i * .6, .3, .14, 'sawtooth', 1050); tone(1050, c.currentTime + i * .6 + .3, .3, .14, 'sawtooth', 620); } }, zap() { if (!c) return; hiss(c.currentTime, .18, .8, 1200, .6); tone(900, c.currentTime, .16, .3, 'sawtooth', 90); },
    bells() { if (!c) return; for (let i = 0; i < 28; i++) tone(523 * 2 ** ([0, 4, 7, 12, 7, 4, 9, 5][i % 8] / 12), c.currentTime + i * .24, .3, .13, 'triangle'); }, power() { c && tone(200, c.currentTime, .9, .5, 'sawtooth', 25); },
    die() { if (!c) return; tone(300, c.currentTime, 1.1, .6, 'sawtooth', 30); hiss(c.currentTime, .7, .6, 400, .5); },
  };
})();
