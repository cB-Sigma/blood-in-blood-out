const cv = document.getElementById('c'), g = cv.getContext('2d'), over = document.getElementById('over'), W = 1800, H = 1200, TAU = 6.2832;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
WebAssembly.instantiate(Uint8Array.from(atob(WASM), c => c.charCodeAt(0)), {}).then(({ instance }) => begin(core(instance)))
  .catch(e => { console.error(e); over.innerHTML = '<h1>Flatlined</h1><p>This game needs a browser with WebAssembly. Update your browser, then reload.</p>'; });

// Characters are drawn once into bitmaps.
const pic = {}; for (const [k, who] of Object.entries({ me: 0, Aspirin: 10, Tick: 12, Heparin: 9, Citrate: 14, Dabi: 19, Skeeter: 13, Warfarin: 8, Hirudo: 11, crew0: 3, crew1: 2, crew2: 4, crew3: 1 })) {
  const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-60 -66 120 126" width="360" height="378">${ART[who]()}</svg>`); pic[k] = i; }
const FOES = { Aspirin: ['#dfeeee', 92], Tick: ['#9b8250', 68], Heparin: ['#5cc0c4', 98], Citrate: ['#a9cf6b', 96], Dabi: ['#8fc1e8', 90], Skeeter: ['#8da3ab', 74], Warfarin: ['#cfe6e2', 205], Hirudo: ['#7c9156', 215] };
const FLOOR = [['#4a0d1a', '#3d0914'], ['#1f2c57', '#19244a'], ['#3f1c52', '#341644'], ['#15424a', '#10363d']];
const CREW = ['Clot has your back', 'Rhesus is with you', 'Cap: go go go', 'Old Marrow gives you everything'];

function begin(blood) {
  let s, mode = 'title', best = 0, w, h, dpr, scale, cam = { x: 900, y: 600 }, shake = 0, freeze = 0, acc = 0, last = 0, slow = 1, bits = [], words = [], rings = [], ghosts = [], flash = 0, punch = 0, deadAt = 0, shown = 0, lastDash = -9;
  try { best = +localStorage.getItem('bibo-best') || 0; } catch { }
  const floor = document.createElement('canvas'); floor.width = W / 2; floor.height = H / 2; const fl = floor.getContext('2d'); fl.scale(.5, .5);
  const key = {}, ptr = { x: 0, y: 0, seen: false }, stick = { id: null }; let want = 0, keysAt = -1e9;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; scale = Math.sqrt(w * h / (1020 * 660)); }; addEventListener('resize', size); size();

  function fresh(play) { blood.start(Math.random() * 1e9); s = blood.step({ mx: 0, my: 0, ax: 0, ay: 0, dash: false }); fl.clearRect(0, 0, W, H); bits = []; words = []; rings = []; ghosts = []; cam = { x: s.x, y: s.y }; slow = 1; shown = 0; want = 0; mode = play ? 'play' : 'title'; if (play) { over.hidden = true; Sound.wake(); Sound.play(true); } }
  function title() { fresh(false); over.hidden = false; over.innerHTML = `<h1>Blood In<br>Blood Out</h1><p>You are bleeding out. Every kill puts blood back in.</p><span class="go">Click, tap or press Space</span><p>${matchMedia('(pointer:coarse)').matches ? 'Drag to move. Tap to dash.' : 'Move with the mouse or WASD. Click or Space to dash.'}</p>`; }
  function press() { if (mode === 'title') fresh(true); else if (mode === 'dead') { if (performance.now() - deadAt > 450) fresh(true); } else if (mode === 'pause') { mode = 'play'; over.hidden = true; Sound.play(true); } else want = performance.now(); }
  function pause() { if (mode !== 'play') return; mode = 'pause'; Sound.play(false); over.hidden = false; over.innerHTML = '<h1>Paused</h1><span class="go">Click to go on</span>'; }

  addEventListener('keydown', e => { if (e.target.id === 'mute' && (e.key === ' ' || e.key === 'Enter')) return; const k = e.key.toLowerCase(); if (/^arrow| /.test(k)) e.preventDefault(); if (e.repeat) return; key[k] = 1; if (/^(arrow.*|[wasd])$/.test(k)) keysAt = performance.now(); if (k === 'escape' || k === 'p') return mode === 'pause' ? press() : pause(); if (k === 'm') return mute.click(); if (k === ' ' || k === 'enter' || k === 'shift' || k === 'j') press(); });
  addEventListener('keyup', e => { key[e.key.toLowerCase()] = 0; }); addEventListener('blur', () => { for (const k in key) key[k] = 0; pause(); }); document.addEventListener('visibilitychange', () => document.hidden && pause());
  cv.addEventListener('pointerdown', e => { e.preventDefault(); ptr.x = e.clientX; ptr.y = e.clientY; if (e.pointerType === 'mouse') { ptr.seen = true; return press(); }
    if (mode !== 'play') return press(); if (stick.id === null) Object.assign(stick, { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, at: performance.now(), far: 0 }); else want = performance.now(); });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = true; } else if (e.pointerId === stick.id) { stick.dx = e.clientX - stick.x; stick.dy = e.clientY - stick.y; const l = Math.hypot(stick.dx, stick.dy); stick.far = Math.max(stick.far, l); if (l > 60) { stick.x = e.clientX - stick.dx / l * 60; stick.y = e.clientY - stick.dy / l * 60; } } });
  const lift = e => { if (e.pointerId !== stick.id) return; if (e.type === 'pointerup' && performance.now() - stick.at < 220 && stick.far < 14) want = performance.now(); stick.id = null; }; cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());
  const mute = document.getElementById('mute'); mute.onclick = () => { mute.textContent = Sound.mute() ? 'Sound on' : 'Sound off'; mute.blur(); };

  function input() {
    if (mode === 'title') return bot(s, .25);
    let mx = (key.d || key.arrowright ? 1 : 0) - (key.a || key.arrowleft ? 1 : 0), my = (key.s || key.arrowdown ? 1 : 0) - (key.w || key.arrowup ? 1 : 0), ax = mx, ay = my; const px = (ptr.x - w / 2) / scale + cam.x - s.x, py = (ptr.y - h / 2) / scale + cam.y - s.y;
    if (stick.id !== null) { mx = stick.dx / 45; my = stick.dy / 45; if (Math.hypot(mx, my) < .2) mx = my = 0; ax = mx; ay = my; }
    else if (ptr.seen) { ax = px; ay = py; if (!mx && !my && performance.now() - keysAt > 1500) { const l = Math.hypot(px, py); if (l > 26) { const k = Math.min(1, l / 130); mx = px / l * k; my = py / l * k; } } }
    const dash = want && performance.now() - want < 170; return { mx, my, ax, ay, dash };
  }

  function splat(x, y, c, n, big) {
    fl.globalAlpha = .72; fl.fillStyle = c; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.random() ** 2 * 100 * big, r = (3 + Math.random() * 15) * big * (1 - d / (140 * big)); fl.beginPath(); fl.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, TAU); fl.fill(); } fl.globalAlpha = 1;
    for (let i = 0; i < n && bits.length < 520; i++) { const a = Math.random() * TAU, v = 150 + Math.random() * 620 * big; bits.push({ x, y, vx: Math.cos(a) * v + s.vx * .18, vy: Math.sin(a) * v + s.vy * .18, r: 4 + Math.random() * 9 * big, t: .35 + Math.random() * .4, c }); }
  }
  const word = (x, y, t, c = '#fff', z = 34) => { if (words.length < 24) words.push({ x, y, t, c, z, a: 1 }); };
  function events() {
    let kills = 0; const live = mode !== 'title', bump = n => { shake = Math.min(26, shake + n); };
    for (const e of s.events) switch (e.kind) {
      case 1: { const f = FOES[KINDS[e.n]]; splat(e.x, e.y, '#d3203a', 20, 1.35); splat(e.x, e.y, '#ff4058', 7, .7); splat(e.x, e.y, f[0], 5, .7); rings.push({ x: e.x, y: e.y, r: 20, to: 105, a: 1, c: '#fff' }); kills++; break; }
      case 2: rings.push({ x: e.x, y: e.y, r: 30, to: e.n, a: 1, c: '#ffcf5c', fat: 1 }); splat(e.x, e.y, '#ffcf5c', 16, 1.5); bump(12); if (live) Sound.blast(); break;
      case 3: flash = 1; bump(18); if (live) { Sound.hurt(); freeze = 70; } splat(e.x, e.y, '#ffcf5c', 14, 1.1); break;
      case 4: lastDash = s.time; if (live) Sound.dash(); want = 0; break;
      case 5: word(e.x, e.y - 50, CREW[e.n], '#ffcf5c', 44); rings.push({ x: e.x, y: e.y, r: 20, to: 240, a: 1, c: '#ffcf5c' }); if (live) Sound.gift(); break;
      case 6: if (live) word(cam.x, cam.y - 150, e.n % 8 === 4 ? 'Warfarin' : e.n % 8 === 0 ? 'Hirudo' : `Wave ${e.n}`, '#f8ead8', e.n % 4 ? 70 : 120); break;
      case 7: splat(e.x, e.y, FOES[KINDS[e.n]][0], 60, 2.6); splat(e.x, e.y, '#d3203a', 50, 2.4); bump(26); freeze = 160; slow = .25; if (live) Sound.blast(); word(e.x, e.y, 'Blood out', '#ffcf5c', 110); break;
      case 9: splat(e.x, e.y, '#d3203a', 14, 1.1); bump(8); freeze = Math.max(freeze, 45); if (live) Sound.kill(s.combo); break;
      case 10: rings.push({ x: e.x, y: e.y, r: 40, to: 170, a: 1, c: '#ff8b8b', fat: 1 }); word(e.x, e.y - 60, 'Blocked'); bump(8); break;
      case 8: splat(e.x, e.y, '#ffcf5c', 60, 2); bump(26); if (live) die(); break;
    }
    if (kills) { bump(3 + kills * 2); punch = 1; freeze = Math.max(freeze, live ? Math.min(28 + kills * 14, 90) : 0); if (live) Sound.kill(s.combo); if (kills > 2) word(s.x, s.y - 70, `${kills} at once`, '#ffcf5c', 48); }
    const m = 1 + Math.min(Math.floor(s.combo / 5), 9); if (m > shown && live) { word(s.x, s.y - 100, `${m}× blood`, '#ffcf5c', 60 + m * 6); } shown = m; if (live) Sound.mood(m, s.wave);
  }
  function die() {
    mode = 'dead'; deadAt = performance.now(); Sound.play(false); Sound.die(); const rec = s.score > best; if (rec) { best = s.score; try { localStorage.setItem('bibo-best', best); } catch { } }
    setTimeout(() => { if (mode !== 'dead') return; over.hidden = false; over.innerHTML = `<h1>Blood out</h1><div id="big">${s.score.toLocaleString()}</div><p>${rec ? 'New best. ' : `Best ${best.toLocaleString()}. `}${s.kills} kills, wave ${s.wave}, ${Math.round(s.time)} seconds.</p><span class="go">Go again</span>`; }, 380);
  }

  function frame(now) {
    requestAnimationFrame(frame); const real = Math.min(.05, (now - last) / 1000 || 0); last = now; if (mode === 'pause') return;
    slow += (1 - slow) * Math.min(1, real * 3);
    if (freeze > 0) freeze -= real * 1000; else if (mode !== 'dead') { acc += real * slow; let n = 0; while (acc >= 1 / 60 && n++ < 4 && freeze <= 0) { acc -= 1 / 60; s = blood.step(input()); events(); if (s.dash > 0) ghosts.push({ x: s.x, y: s.y, a: .7, r: Math.atan2(s.vy, s.vx) }); if (s.dead) { if (mode === 'title') fresh(false); break; } } if (n > 4) acc = 0; }
    const k = 1 - Math.exp(-real * 9); cam.x += (s.x + s.vx * .07 - cam.x) * k; cam.y += (s.y + s.vy * .07 - cam.y) * k;
    const hw = w / 2 / scale - 70, hh = h / 2 / scale - 70; cam.x = hw * 2 > W ? W / 2 : Math.max(hw, Math.min(W - hw, cam.x)); cam.y = hh * 2 > H ? H / 2 : Math.max(hh, Math.min(H - hh, cam.y));
    shake *= Math.exp(-real * 9); flash = Math.max(0, flash - real * 3); punch = Math.max(0, punch - real * 6); draw(now, real);
  }
  function sprite(i, x, y, z, rot = 0, sx = 1, sy = 1, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(sx, sy); g.drawImage(i, -z / 2, -z * .525, z, z * 1.05); g.restore(); }
  const disc = (x, y, r, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; };
  const text = (t, x, y, z, c, f = "'Pirata One',serif", al = 'center') => { g.font = `${z}px ${f}`; g.textAlign = al; g.lineJoin = 'round'; g.lineWidth = z / 6; g.strokeStyle = '#26040a'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
  const HEART = new Path2D('M0-150C-80-300-430-280-430 0-430 260-160 380 0 500 160 380 430 260 430 0 430-280 80-300 0-150Z');

  function draw(now, dt) {
    const t = now / 1000, c = FLOOR[s.wave ? Math.floor((s.wave - 1) / 4) % 4 : 0], q = calm ? 0 : shake, z = scale * (1 + (calm ? 0 : punch * .012)) * dpr;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#26040a'; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(z, 0, 0, z, cv.width / 2 - (cam.x + (Math.random() - .5) * q * 1.6) * z, cv.height / 2 - (cam.y + (Math.random() - .5) * q * 1.6) * z);
    g.fillStyle = '#7d1c2b'; g.beginPath(); g.roundRect(-34, -34, W + 68, H + 68, 60); g.fill(); g.fillStyle = c[0]; g.beginPath(); g.roundRect(0, 0, W, H, 36); g.fill();
    g.fillStyle = c[1]; for (let y = 0; y < 6; y++) for (let x = y % 2; x < 9; x += 2) { g.beginPath(); g.roundRect(x * 200 + 8, y * 200 + 8, 184, 184, 26); g.fill(); }
    const beat = 1 + .025 * Math.max(0, Math.sin(t * 13)); g.save(); g.translate(900, 540); g.scale(beat, beat); g.lineWidth = 16; g.strokeStyle = '#ffffff22'; g.stroke(HEART); g.restore();
    g.globalAlpha = .9; g.drawImage(floor, 0, 0, W, H); g.globalAlpha = 1;
    for (const f of s.foes) if (f.arriving > 0) { const r = FOES[KINDS[f.kind]][1] / 2; disc(f.x, f.y, r, '#26040a', .35); g.strokeStyle = '#ff5a4d'; g.lineWidth = 5; g.beginPath(); g.arc(f.x, f.y, r + f.arriving * 70, 0, TAU); g.stroke(); }
    for (const p of s.gifts) { const a = p.life < 2.5 && Math.sin(t * 22) > 0 ? .35 : 1; disc(p.x, p.y, 62 + Math.sin(t * 7) * 6, '#ffcf5c', .3 * a); sprite(pic['crew' + p.crew], p.x, p.y + Math.sin(t * 5) * 6, 92, 0, 1, 1, a); }
    for (const f of s.foes) { if (f.arriving > 0) continue; const n = KINDS[f.kind], z = FOES[n][1], b = Math.sin(t * 11 + f.x * .05) * .06, up = f.mood === 1 && (n === 'Heparin' || n === 'Warfarin'), j = up ? (Math.random() - .5) * 9 : 0;
      disc(f.x, f.y + z * .42, z * .34, '#26040a', .3); if (n === 'Dabi') disc(f.x, f.y, z * .62 + Math.sin(t * 9) * 4, '#ffcf5c', .28); if (up) disc(f.x, f.y, z * .66, '#ff2d2d', .5); sprite(pic[n], f.x + j, f.y, z, Math.sin(t * 9 + f.y) * .08, 1 + b, 1 - b);
      if (f.kind > 5) { const m = 6 + Math.ceil(s.wave / 4) * 4, all = Math.max(f.hp, m); g.fillStyle = '#26040a'; g.fillRect(f.x - 80, f.y - z * .66, 160, 14); g.fillStyle = '#ff5a4d'; g.fillRect(f.x - 77, f.y - z * .66 + 3, 154 * f.hp / all, 8); } }
    for (const o of s.shots) if (o.life < 0) disc(o.x, o.y, 60, '#fff', .8); else { disc(o.x, o.y, 17, '#26040a'); disc(o.x, o.y, 13, '#fff'); disc(o.x, o.y, 7, '#ff5a4d'); }
    ghosts = ghosts.filter(o => (o.a -= dt * 3.2) > 0); for (const o of ghosts) disc(o.x, o.y, 34 * o.a + 6, '#ffcf5c', o.a * .7);
    if (!s.dead) {
      const hot = s.wait <= 0, spin = s.dash > 0; if (hot && mode === 'play') { g.strokeStyle = '#ffcf5c'; g.lineWidth = 5; g.globalAlpha = .8; g.beginPath(); g.arc(s.x, s.y, 56, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      disc(s.x, s.y + 38, 28, '#26040a', .35); const tilt = Math.max(-.35, Math.min(.35, s.vx / 1500)); sprite(pic.me, s.x, s.y, 92 * (.72 + s.blood / 360), spin ? Math.atan2(s.vy, s.vx) + Math.PI / 2 : tilt, spin ? .72 : 1, spin ? 1.45 : 1, s.safe > .15 && Math.sin(t * 40) > 0 && !spin ? .45 : 1);
      for (let i = 0; i < s.shield; i++) { g.strokeStyle = '#ff8b8b'; g.lineWidth = 7; g.beginPath(); g.arc(s.x, s.y, 66 + i * 11, t * 2 + i, t * 2 + i + 4.4); g.stroke(); }
      if (s.rhesus > 0 && s.orbit) sprite(pic.crew1, s.orbit[0], s.orbit[1], 92, t * 9);
    }
    bits = bits.filter(b => (b.t -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .94; b.vy *= .94; disc(b.x, b.y, b.r * Math.min(1, b.t * 4), b.c); }
    rings = rings.filter(r => (r.a -= dt * 3.4) > 0); for (const r of rings) { g.globalAlpha = r.a; g.strokeStyle = r.c; g.lineWidth = (r.fat ? 26 : 9) * r.a; g.beginPath(); g.arc(r.x, r.y, r.r + (r.to - r.r) * (1 - r.a ** 2), 0, TAU); g.stroke(); } g.globalAlpha = 1;
    words = words.filter(o => (o.a -= dt * 1.1) > 0); for (const o of words) { o.y -= dt * 46; g.globalAlpha = Math.min(1, o.a * 2.5); text(o.t, o.x, o.y, o.z * (1 + Math.max(0, o.a - .85) * 4), o.c); } g.globalAlpha = 1;

    g.setTransform(dpr, 0, 0, dpr, 0, 0); const low = s.blood < 32 && mode === 'play' ? .35 + .3 * Math.sin(t * 12) : 0, v = Math.max(low, flash * .7);
    if (v > 0) { const r = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .65); r.addColorStop(0, '#d3203a00'); r.addColorStop(1, '#ff1030'); g.globalAlpha = v; g.fillStyle = r; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    if (mode !== 'play' && !over.hidden) { g.globalAlpha = .5; g.fillStyle = '#26040a'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } if (mode === 'title') return;
    const bw = Math.min(520, w - 32), x = (w - bw) / 2; g.fillStyle = '#26040a'; g.beginPath(); g.roundRect(x - 4, 12, bw + 8, 32, 16); g.fill(); const fill = Math.max(0, bw * s.blood / 100); if (fill > 2) { g.fillStyle = s.blood < 32 ? '#ff5a4d' : '#d3203a'; g.beginPath(); g.roundRect(x, 16, fill, 24, 12); g.fill(); g.fillStyle = '#ffffff44'; g.beginPath(); g.roundRect(x + 8, 19, Math.max(0, fill - 16), 6, 3); g.fill(); }
    text('blood', w / 2, 34, 17, '#f8ead8', '700 17px Barlow,sans-serif'.slice(9)); text(s.score.toLocaleString(), 16, 84, 44, '#f8ead8', undefined, 'left'); if (s.combo > 1) { const m = 1 + Math.min(Math.floor(s.combo / 5), 9); text(`${m}×`, w - 16, 90, 44 + punch * 14, '#ffcf5c', 'Barlow,sans-serif', 'right'); text(`${s.combo} kills`, w - 16, 114, 18, '#f8ead8', 'Barlow,sans-serif', 'right'); g.fillStyle = '#ffcf5c'; g.fillRect(w - 16 - 90 * Math.max(0, s.comboLeft) / 2.4, 122, 90 * Math.max(0, s.comboLeft) / 2.4, 5); }
    if (mode === 'play' && s.kills < 3 && s.time < 9) text('Dash through them', w / 2, h * .76, Math.min(46, w / 9), '#ffcf5c');
    if (stick.id !== null) { disc(stick.x, stick.y, 54, '#fff', .12); disc(stick.x + Math.max(-60, Math.min(60, stick.dx)), stick.y + Math.max(-60, Math.min(60, stick.dy)), 24, '#ffcf5c', .6); }
  }
  title(); requestAnimationFrame(frame);
}
