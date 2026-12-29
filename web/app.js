const cv = document.getElementById('c'), g = cv.getContext('2d'), over = document.getElementById('over'), W = 1800, H = 1200, TAU = 6.2832;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
WebAssembly.instantiate(Uint8Array.from(atob(WASM), c => c.charCodeAt(0)), {}).then(({ instance }) => begin(core(instance)))
  .catch(e => { console.error(e); over.innerHTML = '<h1>Flatlined</h1><p>This game needs a browser with WebAssembly. Update your browser, then reload.</p>'; });

// Characters are drawn once into bitmaps.
const pic = {}, load = (k, svg) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg); pic[k] = i; };
for (const k of Object.keys(ART)) load(k, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-66 -66 132 138.6" width="396" height="416">${ART[k]()}</svg>`); load('car', CAR); GEAR.forEach((g, i) => g && load('gear' + i, g));
const ARMS = ['Shiv', 'Machete', 'Shotgun', 'Tommy gun', 'Padlock in a sock', 'Pruno bombs', 'Dumbbell', 'La Chancla'];
const face = (k, z = 74) => `<svg viewBox="-58 -62 116 122" width="${z}" height="${z}" aria-hidden="true">${ART[k]()}</svg>`;
// Colour of what comes out, and size on screen.
const FOES = { Aspirin: ['#f3e0d6', 100], Tick: ['#9b8250', 74], Heparin: ['#cfa050', 110], Citrate: ['#7f9164', 106], Dabi: ['#f08a2c', 100], Skeeter: ['#8da3ab', 82], Warfarin: ['#f1d6c8', 220], Hirudo: ['#f1d6c8', 225], Inmate: ['#f0752a', 102], Lifter: ['#eaa79b', 176], Cop: ['#f5f8fc', 112], Gunner: ['#f3e0d6', 106] };
const PLAIN = { Tick: 12, Skeeter: 13, Citrate: 'thrower', Dabi: 'pruno', Inmate: 'inmate', Lifter: 'lifter', Cop: 'cop', Gunner: 'gunner' };
const FLOOR = [['#3a3440', '#332d39'], ['#5b4a42', '#53433c'], ['#3d2630', '#361f29'], ['#6e3226', '#642c21']];
const CREW = ['geronimo', 'magic', 'chuey', 'montana', 'popeye'], TWISTS = [0, 'Lowrider', 'Lights out', 'Police raid', 'Vanguard march', 'Día de los Muertos', 'Jailbreak'];

function begin(blood) {
  let s, mode = 'title', best = 0, w, h, dpr, scale, cam = { x: 900, y: 600 }, shake = 0, freeze = 0, acc = 0, last = 0, slow = 1, bits = [], words = [], rings = [], ghosts = [], flash = 0, punch = 0, deadAt = 0, shown = 0, bodies = [], cuts = [], zaps = [], open = {}, boss = 0, place = 0, arc = null, stab = 0, flare = null, shells = [], saidAt = -9, lowAt = -99, aimA = 0, carHeard = 0;
  try { best = +localStorage.getItem('bibo-best') || 0; } catch { }
  const floor = document.createElement('canvas'); floor.width = W / 2; floor.height = H / 2; const fl = floor.getContext('2d'); fl.scale(.5, .5);
  const key = {}, ptr = { x: 0, y: 0, seen: false }, stick = { id: null }; let want = 0, keysAt = -1e9;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; scale = Math.sqrt(w * h / (1020 * 660)); }; addEventListener('resize', size); size();

  function fresh(play) { blood.start(Math.random() * 1e9); s = blood.step({ mx: 0, my: 0, ax: 0, ay: 0, dash: false }); fl.clearRect(0, 0, W, H); bodies = []; cuts = []; zaps = []; open = {}; boss = 0; arc = null; stab = 0; flare = null; shells = []; saidAt = lowAt = -99; setPlace(0); hush(); bits = []; words = []; rings = []; ghosts = []; cam = { x: s.x, y: s.y }; slow = 1; shown = 0; want = 0; mode = play ? 'play' : 'title'; if (play) { over.hidden = true; Sound.wake(); banner = null; Sound.play(true); setTimeout(() => mode === 'play' && s.time < 2 && talk('start', 1), 250); } }
  function title() { fresh(false); over.hidden = false; over.innerHTML = `<h1>Blood In<br>Blood Out</h1><div>${face('paco', 92)}${face('miklo', 118)}${face('cruz', 92)}</div><p>You are bleeding out. Every kill puts blood back in.</p><span class="go">Click, tap or press Space</span><p>${matchMedia('(pointer:coarse)').matches ? 'Drag to move. Tap to slash.' : 'Move with the mouse or WASD. Click or Space to slash.'}</p>`; }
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
    if (Math.hypot(ax, ay) > .2) aimA = Math.atan2(ay, ax); const dash = want && performance.now() - want < 170; return { mx, my, ax, ay, dash };
  }

  function splat(x, y, c, n, big) {
    fl.globalAlpha = .72; fl.fillStyle = c; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.random() ** 2 * 100 * big, r = (3 + Math.random() * 15) * big * (1 - d / (140 * big)); fl.beginPath(); fl.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, TAU); fl.fill(); } fl.globalAlpha = 1;
    for (let i = 0; i < n && bits.length < 520; i++) { const a = Math.random() * TAU, v = 150 + Math.random() * 620 * big; bits.push({ x, y, vx: Math.cos(a) * v + s.vx * .18, vy: Math.sin(a) * v + s.vy * .18, r: 4 + Math.random() * 9 * big, t: .35 + Math.random() * .4, c }); }
  }
  const box = document.getElementById('say'); let boxT = 0;
  function hush() { box.hidden = true; }
  function talk(key, chance = 1, force = false) {
    const lines = TALK[key]; if (mode !== 'play' || !lines || Math.random() > chance || (!force && performance.now() - saidAt < 2600)) return;
    const [who, line] = lines[Math.floor(Math.random() * lines.length)]; saidAt = performance.now(); box.innerHTML = `${face(who)}<p><b>${NAMES[who]}</b>${line}</p>`; box.hidden = false; clearTimeout(boxT); boxT = setTimeout(hush, 2500);
  }
  function cut(x, y, a, len = 150) { if (cuts.length < 40) cuts.push({ x, y, a, len, t: .2 }); }
  function chop(f, x, y, k) { if (bodies.length < 40) { const a = Math.atan2(s.vy, s.vx) + (Math.random() - .5) * .9; bodies.push({ i: k, x, y, z: FOES[KINDS[f]][1], a, t: .55 }); cut(x, y, a, FOES[KINDS[f]][1] * 1.9); } }
  function skin(kind) { const n = KINDS[kind]; if (kind === 6 || kind === 7) return 'boss' + boss; if (s.twist === 5) return 'skullfoe'; return n === 'Aspirin' ? (place ? 'van' : 'puntos') : n === 'Heparin' ? (place ? 'biker' : 'runner') : PLAIN[n]; }
  let banner = null; const shout = (t, c, big) => { banner = { t, c, big, a: 1.5 }; }, mop = k => { fl.globalCompositeOperation = 'destination-out'; fl.globalAlpha = k; fl.fillRect(0, 0, W, H); fl.globalAlpha = 1; fl.globalCompositeOperation = 'source-over'; };
  const word = (x, y, t, c = '#fff', z = 34) => { if (words.length < 24) words.push({ x, y, t, c, z, a: 1 }); };
  function events() {
    let kills = 0; const live = mode !== 'title', bump = n => { shake = Math.min(26, shake + n); };
    for (const e of s.events) switch (e.kind) {
      case 1: { const f = FOES[KINDS[e.n]]; chop(e.n, e.x, e.y, skin(e.n)); splat(e.x, e.y, '#d3203a', 20, 1.35); splat(e.x, e.y, '#ff4058', 7, .7); splat(e.x, e.y, f[0], 5, .7); rings.push({ x: e.x, y: e.y, r: 20, to: 105, a: 1, c: '#fff' }); kills++; break; }
      case 2: rings.push({ x: e.x, y: e.y, r: 30, to: e.n, a: 1, c: '#ffcf5c', fat: 1 }); splat(e.x, e.y, '#f08a2c', 7, 1.2); splat(e.x, e.y, '#d3203a', 10, 1.5); bump(12); if (live) Sound.blast(); break;
      case 3: flash = 1; bump(18); if (live) { Sound.hurt(); freeze = 70; } splat(e.x, e.y, '#d3203a', 18, 1.1); stab = 1; for (let i = 0; i < 3; i++) cut(e.x + (Math.random() - .5) * 50, e.y + (Math.random() - .5) * 50, Math.random() * TAU, 130); talk(place ? 'hurt' : 'hurt0', .3); break;
      case 4: arc = { a: Math.atan2(s.vy, s.vx), t: .2, side: arc && arc.side > 0 ? -1 : 1 }; if (live) { Sound.dash(); Sound.slash(); } want = 0; break;
      case 5: if (e.n < 4) { talk('gift' + e.n, 1, true); } rings.push({ x: e.x, y: e.y, r: 20, to: 240, a: 1, c: '#ffcf5c' }); if (live) Sound.gift(); break;
      case 6: { const b = e.n % 4 === 0, p = Math.floor((e.n - 1) / 4) % 4; if (b) boss = p; if ((e.n - 1) % 4 === 0) setPlace(p); mop((e.n - 1) % 4 === 0 ? 1 : .45); if (live) { shout(b ? NAMES['boss' + p] : (e.n - 1) % 4 === 0 ? PLACES[p] : `Wave ${e.n}`, b ? '#ff5a4d' : '#f8ead8', b || (e.n - 1) % 4 === 0); if (b) talk('boss' + p, 1, true); else if (e.n > 1 && (e.n - 1) % 4 === 0) talk('place' + p, 1, true); } break; }
      case 12: if (live) { shout(e.n === 4 && !place ? 'Tres Puntos march' : TWISTS[e.n], '#ffcf5c', true); talk(e.n === 4 && !place ? 'march0' : 'twist' + e.n, 1, true); if (e.n === 1) { Sound.horn(); carHeard = s.car.v; } if (e.n === 2) Sound.power(); if (e.n === 3 || e.n === 6) Sound.siren(); if (e.n === 5) Sound.bells(); if (e.n === 4) Sound.blast(); } break;
      case 13: flash = 1; bump(26); freeze = 260; slow = .2; shout('Not yet', '#ffcf5c', true); if (live) { Sound.blast(); talk('leg', 1, true); } break;
      case 14: zaps.push({ row: e.x < 0, at: e.x < 0 ? e.y : e.x, t: .22 }); bump(9); if (live) Sound.zap(); break;
      case 15: flash = 1; bump(16); if (live) { shout('Popeye sold you out', '#ff5a4d', true); Sound.hurt(); talk('sold', 1, true); } break;
      case 16: word(e.x, e.y - 60, 'Run over', '#ff5a4d', 60); if (live) Sound.blast(); break;
      case 17: chop(e.n, e.x, e.y, skin(e.n)); splat(e.x, e.y, '#d3203a', 8, .8); if (live) Sound.stab(); break;
      case 18: open[(e.y > 0 ? 7 : 0) + e.n] = s.time; bump(5); if (live) Sound.stab(); break;
      case 20: rings.push({ x: e.x, y: e.y, r: 20, to: 200, a: 1, c: '#ffcf5c', fat: 1 }); if (live) { shout(ARMS[e.n], '#ffcf5c', e.n === 7); Sound.cock(); talk('gun' + e.n, 1, true); } break;
      case 21: { const a = Math.atan2(e.y - s.y, e.x - s.x); aimA = a; flare = { a, t: .07, k: e.n }; if (e.n === 2) { bump(11); punch = 1; } else if (e.n === 3) bump(2.2); if (e.n < 4) shells.push({ x: s.x, y: s.y, vx: -Math.sin(a) * 260 + (Math.random() - .5) * 120, vy: Math.cos(a) * 260 + (Math.random() - .5) * 120, t: .7, r: Math.random() * 6, big: e.n === 2 }); if (live) Sound.gun(e.n); break; }
      case 22: word(s.x, s.y - 70, 'Empty', '#f8ead8', 34); if (live) { Sound.cock(); talk('empty', .35); } break;
      case 23: splat(e.x, e.y, '#f08a2c', 9, 1.1); bump(8); if (live) Sound.fire(); break;
      case 24: if (live) talk('aims', .25); break;
      case 19: word(e.x, e.y - 80, 'You looking at me?', '#f8ead8', 36); bump(6); break;
      case 7: splat(e.x, e.y, FOES[KINDS[e.n]][0], 60, 2.6); splat(e.x, e.y, '#d3203a', 50, 2.4); bump(26); freeze = 160; slow = .25; if (live) Sound.blast(); if (live) shout('Blood out', '#ffcf5c', true); chop(e.n, e.x, e.y, 'boss' + boss); if (live) talk('down' + boss, 1, true); break;
      case 9: splat(e.x, e.y, '#d3203a', 14, 1.1); cut(e.x, e.y, Math.atan2(s.vy, s.vx) + (Math.random() - .5), 210); if (live) Sound.slash(); bump(8); freeze = Math.max(freeze, 45); if (live) Sound.kill(s.combo); break;
      case 10: rings.push({ x: e.x, y: e.y, r: 40, to: 170, a: 1, c: '#ff8b8b', fat: 1 }); word(e.x, e.y - 60, 'Blocked'); bump(8); break;
      case 8: splat(e.x, e.y, '#ffcf5c', 60, 2); bump(26); if (live) die(); break;
    }
    if (kills) { bump(3 + kills * 2); punch = 1; freeze = Math.max(freeze, live ? (s.weapon === 3 || s.fires.length || s.slugs.length ? 12 : Math.min(28 + kills * 14, 90)) : 0); if (live) { Sound.kill(s.combo); if (s.slugs.some(o => o.kind === 2)) Sound.slap(); } if (kills > 4) word(s.x, s.y - 80, `${kills} at once`, '#ffcf5c', 46); }
    const m = 1 + Math.min(Math.floor(s.combo / 5), 9); if (m > shown && m >= 4) talk('hot', .5); shown = m; if (s.blood < 26 && s.time - lowAt > 12 && live) { lowAt = s.time; talk('low', .8); } if (s.twist === 1 && live && s.car.v !== carHeard) { carHeard = s.car.v; Sound.horn(); } if (live) Sound.mood(m, s.wave);
  }
  function die() {
    mode = 'dead'; hush(); deadAt = performance.now(); Sound.play(false); Sound.die(); const rec = s.score > best; if (rec) { best = s.score; try { localStorage.setItem('bibo-best', best); } catch { } }
    setTimeout(() => { if (mode !== 'dead') return; over.hidden = false; over.innerHTML = `${face('miklo', 96)}<h1>Blood out</h1><div id="big">${s.score.toLocaleString()}</div><p>${rec ? 'New best. ' : `Best ${best.toLocaleString()}. `}${s.kills} kills, wave ${s.wave}, ${Math.round(s.time)} seconds.<br>${LAST[Math.floor(Math.random() * LAST.length)]}</p><span class="go">Go again</span>`; }, 380);
  }

  function frame(now) {
    requestAnimationFrame(frame); const real = Math.min(.05, (now - last) / 1000 || 0); last = now; if (mode === 'pause') return;
    slow += (1 - slow) * Math.min(1, real * 3);
    if (freeze > 0) freeze -= real * 1000; else if (mode !== 'dead') { acc += real * slow; let n = 0; while (acc >= 1 / 60 && n++ < 4 && freeze <= 0) { acc -= 1 / 60; s = blood.step(input()); events(); if (s.dash > 0) ghosts.push({ x: s.x, y: s.y, a: .7, r: Math.atan2(s.vy, s.vx) }); if (s.dead) { if (mode === 'title') fresh(false); break; } } if (n > 4) acc = 0; }
    const k = 1 - Math.exp(-real * 9); cam.x += (s.x + s.vx * .07 - cam.x) * k; cam.y += (s.y + s.vy * .07 - cam.y) * k;
    const hw = w / 2 / scale - 70, hh = h / 2 / scale - 170; cam.x = hw * 2 > W ? W / 2 : Math.max(hw, Math.min(W - hw, cam.x)); cam.y = hh * 2 > H ? H / 2 : Math.max(hh, Math.min(H - hh, cam.y));
    shake *= Math.exp(-real * 9); flash = Math.max(0, flash - real * 3); punch = Math.max(0, punch - real * 6); draw(now, real);
  }
  function sprite(i, x, y, z, rot = 0, sx = 1, sy = 1, a = 1) { g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(sx, sy); g.drawImage(i, -z / 2, -z * .525, z, z * 1.05); g.restore(); }
  const disc = (x, y, r, c, a = 1) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; };
  const text = (t, x, y, z, c, f = "'Pirata One',serif", al = 'center') => { g.font = `${z}px ${f}`; g.textAlign = al; g.lineJoin = 'round'; g.lineWidth = z / 6; g.strokeStyle = '#26040a'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); };
  const back = document.createElement('canvas'); back.width = W; back.height = H; const bg = back.getContext('2d');
  // Each place is painted once onto the floor.
  function setPlace(p) {
    place = p; const c = FLOOR[p], b = bg, line = (w, col, f, dash = []) => { b.lineWidth = w; b.strokeStyle = col; b.setLineDash(dash); b.beginPath(); f(); b.stroke(); b.setLineDash([]); }; b.globalAlpha = 1; b.fillStyle = c[0]; b.fillRect(0, 0, W, H); b.fillStyle = c[1];
    for (let i = 0; i < 260; i++) { b.beginPath(); b.arc((i * 733) % W, (i * 397) % H, 4 + i % 17, 0, TAU); b.fill(); }
    const label = (t, x, y, z, col) => { b.font = `${z}px 'Pirata One',serif`; b.textAlign = 'center'; b.fillStyle = col; b.fillText(t, x, y); };
    if (p === 0) { line(12, '#d9a93e', () => { b.moveTo(0, 860); b.lineTo(W, 860); }, [90, 60]); line(8, '#ffffff33', () => { b.moveTo(0, 640); b.lineTo(W, 640); b.moveTo(0, 1080); b.lineTo(W, 1080); });
      b.fillStyle = '#00000040'; b.beginPath(); b.ellipse(930, 400, 230, 190, 0, 0, TAU); b.fill(); for (const [x, y, z, col] of [[900, 360, 200, '#1f4a30'], [810, 300, 120, '#2a6440'], [990, 290, 130, '#2a6440'], [900, 230, 120, '#357a4e'], [870, 400, 110, '#357a4e'], [990, 410, 90, '#2a6440']]) { b.fillStyle = col; b.beginPath(); for (let a = 0; a < 40; a++) { const q = z * (a % 2 ? .86 : 1); b.lineTo(x + Math.cos(a / 40 * TAU) * q, y + Math.sin(a / 40 * TAU) * q); } b.fill(); } label('El Pino', 900, 370, 74, '#ffffffb0'); label('Vatos Locos', 360, 1000, 120, '#ffffff1c'); label('East Los', 1450, 1000, 120, '#ffffff1c'); }
    if (p === 1) { line(10, '#ffffff40', () => { b.rect(250, 180, 1300, 840); b.moveTo(900, 180); b.lineTo(900, 1020); b.moveTo(1050, 600); b.arc(900, 600, 150, 0, TAU); b.rect(250, 440, 260, 320); b.rect(1290, 440, 260, 320); }); label('San Quentin', 900, 330, 130, '#ffffff22'); label('La Onda', 900, 950, 130, '#ffffff1c'); }
    if (p === 2) { line(6, '#0000004d', () => { for (let x = 0; x <= W; x += 150) { b.moveTo(x, 0); b.lineTo(x, H); } for (let y = 0; y <= H; y += 150) { b.moveTo(0, y); b.lineTo(W, y); } }); line(16, '#d9a93e88', () => { b.moveTo(0, 190); b.lineTo(W, 190); b.moveTo(0, 1010); b.lineTo(W, 1010); }, [40, 30]); label('Blood in', 480, 640, 170, '#d3203a44'); label('Blood out', 1320, 640, 170, '#d3203a44'); }
    if (p === 3) { b.globalAlpha = .5; const sky = b.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#e2773a'); sky.addColorStop(.6, '#b33a4a'); sky.addColorStop(1, '#274f80'); b.fillStyle = sky; b.fillRect(60, 60, W - 120, H - 120); b.fillStyle = '#ffcf5c'; b.beginPath(); b.arc(900, 560, 330, 0, TAU); b.fill(); b.globalAlpha = .42; for (const [k, x, y, z] of [['paco', 420, 640, 520], ['cruz', 1380, 640, 520], ['miklo', 900, 600, 640]]) b.drawImage(pic[k], x - z / 2, y - z / 2, z, z * 1.05); b.globalAlpha = 1; }
  }
  const DOOR = i => 150 + i * 250;
  function cells(t) {
    for (const top of [true, false]) { const y0 = top ? -150 : H; g.fillStyle = '#191116'; g.fillRect(-34, y0, W + 68, 150); g.fillStyle = place ? '#4a3a3c' : '#6b3f35'; g.fillRect(-34, y0, W + 68, 150);
      for (let i = 0; i < 7; i++) { const x = DOOR(i), at = open[(top ? 0 : 7) + i], ago = at === undefined ? 99 : s.time - at, slide = ago < 5 ? Math.min(1, ago * 6) : 0, near = Math.max(0, 1 - Math.hypot(x - s.x, y0 + 75 - s.y) / 700), alarm = s.twist === 6;
        g.fillStyle = '#0f090c'; g.fillRect(x - 92, y0 + 10, 184, 130); const rattle = (near > .2 || alarm) ? Math.sin(t * 38 + i) * (alarm ? 5 : 3 * near) : 0;
        if (!slide) for (const k of [-46, 46]) sprite(pic[place ? 'inmate' : (i + (k > 0)) % 2 ? 'puntos' : 'inmate'], x + k + rattle, y0 + 82 + Math.sin(t * 6 + i + k) * 4, 92);
        g.save(); g.beginPath(); g.rect(x - 92, y0 + 10, 184, 130); g.clip(); g.fillStyle = alarm && Math.sin(t * 16) > 0 ? '#ff6a5c' : '#a7a3a8'; for (let b = -84; b <= 84; b += 24) g.fillRect(x + b + rattle * .5 - slide * 190, y0 + 8, 8, 134); g.fillRect(x - 92 - slide * 190, y0 + 66, 184, 8); g.restore(); } }
  }
  function shiv(x, y, a, z = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, z); g.lineWidth = 4; g.strokeStyle = '#22060a'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(8, -6); g.lineTo(46, -3); g.lineTo(58, 2); g.lineTo(8, 7); g.closePath(); g.stroke(); g.fillStyle = '#e8eef2'; g.fill(); g.fillStyle = '#fff'; g.fillRect(12, -4, 30, 3); g.beginPath(); g.roundRect(-20, -7, 30, 14, 5); g.stroke(); g.fillStyle = '#8b8f98'; g.fill(); g.fillStyle = '#6a6e77'; g.fillRect(-12, -7, 5, 14); g.fillRect(0, -7, 5, 14); g.restore(); }
  function gear(k, x, y, a, z = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(z, Math.abs(a) > 1.57 ? -z : z); g.drawImage(pic['gear' + k], -34, -44, 168, 88); g.restore(); }
  const HEART = new Path2D('M0-150C-80-300-430-280-430 0-430 260-160 380 0 500 160 380 430 260 430 0 430-280 80-300 0-150Z');

  function draw(now, dt) {
    const t = now / 1000, q = calm ? 0 : shake, z = scale * (1 + (calm ? 0 : punch * .012)) * dpr;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#26040a'; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(z, 0, 0, z, cv.width / 2 - (cam.x + (Math.random() - .5) * q * 1.6) * z, cv.height / 2 - (cam.y + (Math.random() - .5) * q * 1.6) * z);
    cells(t); g.fillStyle = '#7d1c2b'; g.fillRect(-34, -14, W + 68, H + 28); g.drawImage(back, 0, 0); if (s.twist === 5) { g.fillStyle = '#5a1f7a77'; g.fillRect(0, 0, W, H); }
    g.globalAlpha = .9; g.drawImage(floor, 0, 0, W, H); g.globalAlpha = 1;
    for (const o of s.fires) { const k = Math.min(1, o.life * 2); disc(o.x, o.y, 112, '#ff5a1e', .3 * k); for (let i = 0; i < 13; i++) { const a = i * 2.4, d = 14 + (i * 37) % 88, up = (t * 1.7 + i * .37) % 1; disc(o.x + Math.cos(a) * d, o.y + Math.sin(a) * d * .8 - up * 46, (30 - i) * (1 - up) * k + 2, i % 3 ? '#ff8a2c' : '#ffcf5c', .85 * k); } }
    for (const o of s.crates) { const a = o.life < 2.5 && Math.sin(t * 22) > 0 ? .35 : 1, b = Math.sin(t * 5) * 7; disc(o.x, o.y, 74 + Math.sin(t * 8) * 6, '#fff', .2 * a); g.globalAlpha = a; g.strokeStyle = '#ffcf5c'; g.lineWidth = 6; g.setLineDash([22, 14]); g.lineDashOffset = -t * 60; g.beginPath(); g.arc(o.x, o.y, 72, 0, TAU); g.stroke(); g.setLineDash([]); g.save(); g.translate(o.x, o.y + b); g.rotate(-.35); g.drawImage(pic['gear' + o.weapon], -72, -38, 144, 75); g.restore(); g.globalAlpha = 1; }
    for (const f of s.foes) if (f.kind === 11 && f.mood === 1) { const a = Math.atan2(s.y - f.y, s.x - f.x); g.globalAlpha = .45 + .3 * Math.sin(t * 40); g.strokeStyle = '#ff2d2d'; g.lineWidth = 4; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x + Math.cos(a) * 2200, f.y + Math.sin(a) * 2200); g.stroke(); g.globalAlpha = 1; }
    for (const f of s.foes) if (f.arriving > 0) { const r = FOES[KINDS[f.kind]][1] / 2; disc(f.x, f.y, r, '#26040a', .35); g.strokeStyle = '#ff5a4d'; g.lineWidth = 5; g.beginPath(); g.arc(f.x, f.y, r + f.arriving * 70, 0, TAU); g.stroke(); }
    for (const p of s.gifts) { const a = p.life < 2.5 && Math.sin(t * 22) > 0 ? .35 : 1; disc(p.x, p.y, 62 + Math.sin(t * 7) * 6, '#ffcf5c', .3 * a); sprite(pic[CREW[p.crew]], p.x, p.y + Math.sin(t * 5) * 6, 92, 0, 1, 1, a); }
    bodies = bodies.filter(o => (o.t -= dt) > 0); for (const o of bodies) for (const d of [-1, 1]) { const u = .55 - o.t; g.save(); g.globalAlpha = Math.min(1, o.t * 3); g.translate(o.x + Math.cos(o.a + d * 1.57) * u * 190, o.y + Math.sin(o.a + d * 1.57) * u * 190); g.rotate(o.a + d * u * 2.2); g.beginPath(); g.rect(-o.z, d < 0 ? -o.z : 0, o.z * 2, o.z); g.clip(); g.rotate(-o.a); g.drawImage(pic[o.i], -o.z / 2, -o.z * .525, o.z, o.z * 1.05); g.restore(); }
    for (const f of s.foes) { if (f.arriving > 0) continue; const n = KINDS[f.kind], big = f.kind === 6 || f.kind === 7, z = FOES[n][1], bench = n === 'Lifter' && f.mood === 3, b = bench ? 0 : Math.sin(t * 11 + f.x * .05) * .06, up = f.mood === 1 && (n === 'Heparin' || n === 'Warfarin'), j = up ? (Math.random() - .5) * 9 : 0, dx = s.x - f.x, dy = s.y - f.y, near = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      disc(f.x, f.y + z * .4, z * .32, '#26040a', .35); if (n === 'Dabi') disc(f.x, f.y, z * .62 + Math.sin(t * 9) * 4, '#ffcf5c', .3); if (up) disc(f.x, f.y, z * .66, '#ff2d2d', .5);
      if (bench) { g.fillStyle = '#26040a'; g.fillRect(f.x - 62, f.y + 28, 124, 20); g.fillStyle = '#a3182c'; g.fillRect(f.x - 58, f.y + 30, 116, 13); }
      sprite(pic[skin(f.kind)], f.x + j, f.y, z, bench ? 0 : Math.sin(t * 9 + f.y) * .08, 1 + b, 1 - b);
      if (bench) { const ly = f.y - 62 - Math.abs(Math.sin(t * 3 + f.y)) * 34; for (const [col, wid] of [['#8a4640', 25], ['#eaa79b', 19]]) { g.strokeStyle = col; g.lineWidth = wid; g.lineCap = 'round'; g.beginPath(); g.moveTo(f.x - 56, f.y + 2); g.lineTo(f.x - 48, ly); g.moveTo(f.x + 56, f.y + 2); g.lineTo(f.x + 48, ly); g.stroke(); } g.fillStyle = '#dfe5ea'; g.fillRect(f.x - 104, ly - 4, 208, 8); for (const d of [-1, 1]) { g.fillStyle = '#17171d'; g.fillRect(f.x + d * 84 - 8, ly - 32, 16, 64); g.fillRect(f.x + d * 101 - 6, ly - 22, 12, 44); } }
      // Anyone close enough pulls a shiv and stabs. Cops swing a baton instead.
      if (near < 210 && !bench && n !== 'Tick' && n !== 'Skeeter' && n !== 'Dabi' && s.twist !== 5) { const thrust = Math.max(0, Math.sin(t * 15 + f.x)) * (near < 150 ? 26 : 9), rr = z * .36 + thrust; if (n === 'Cop') { const sw = a + Math.sin(t * 13 + f.x) * .9; g.strokeStyle = '#17171d'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(f.x + Math.cos(sw) * 34, f.y + Math.sin(sw) * 34); g.lineTo(f.x + Math.cos(sw) * 88, f.y + Math.sin(sw) * 88); g.stroke(); } else if (n === 'Heparin' && place) gear(1, f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr + 8, a, .8); else if (n !== 'Gunner') shiv(f.x + Math.cos(a) * rr, f.y + Math.sin(a) * rr + 8, a, big ? 1.7 : n === 'Lifter' ? 1.2 : .9); }
      if (n === 'Gunner') gear(2, f.x + Math.cos(a) * 34, f.y + Math.sin(a) * 34 + 10, a, .62);
      if (n === 'Lifter' || (n === 'Cop' && f.hp > 1)) for (let i = 0; i < f.hp; i++) disc(f.x + (i - (f.hp - 1) / 2) * 18, f.y - z * .56, 7, '#ff5a4d');
      if (big) { const all = Math.max(f.hp, 6 + Math.ceil(s.wave / 4) * 4); g.fillStyle = '#26040a'; g.fillRect(f.x - 100, f.y - z * .62, 200, 16); g.fillStyle = '#ff5a4d'; g.fillRect(f.x - 97, f.y - z * .62 + 3, 194 * f.hp / all, 10); text(NAMES['boss' + boss], f.x, f.y - z * .66, 38, '#f8ead8'); } }
    if (s.twist === 1) { const c = s.car; if (c.wait > 0) { g.globalAlpha = .3 + .25 * Math.sin(t * 20); g.fillStyle = '#ffcf5c'; g.fillRect(0, c.y - 72, W, 144); g.globalAlpha = 1; for (let i = 0; i < 6; i++) { const ax = ((i * 320 + t * 900 * Math.sign(c.v)) % W + W) % W, d = Math.sign(c.v); g.fillStyle = '#26040a'; g.beginPath(); g.moveTo(ax + d * 40, c.y); g.lineTo(ax - d * 20, c.y - 40); g.lineTo(ax - d * 20, c.y + 40); g.fill(); } } else { g.save(); g.translate(c.x, c.y - Math.abs(Math.sin(t * 16)) * 14); g.scale(c.v < 0 ? -1 : 1, 1); g.drawImage(pic.car, -235, -125, 470, 215); g.restore(); shake = Math.max(shake, 7); } }
    for (const m of s.beams) { const c = Math.sin(t * 26) > 0 ? '#ff2d4a' : '#3b7bff'; g.globalAlpha = .22 + (.85 - m.clock) * .3; g.fillStyle = c; if (m.row) g.fillRect(0, m.at - 48, W, 96); else g.fillRect(m.at - 48, 0, 96, H); g.globalAlpha = 1; }
    zaps = zaps.filter(o => (o.t -= dt) > 0); for (const o of zaps) { const z = 58 * o.t / .22; g.fillStyle = '#fff'; if (o.row) g.fillRect(0, o.at - z, W, z * 2); else g.fillRect(o.at - z, 0, z * 2, H); }
    for (const o of s.shots) if (o.life < 0) disc(o.x, o.y, 60, '#fff', .8); else { disc(o.x, o.y, 17, '#26040a'); disc(o.x, o.y, 13, '#fff'); disc(o.x, o.y, 7, '#ff5a4d'); }
    ghosts = ghosts.filter(o => (o.a -= dt * 3.2) > 0); for (const o of ghosts) disc(o.x, o.y, 34 * o.a + 6, '#ffcf5c', o.a * .7);
    if (!s.dead) {
      const hot = s.wait <= 0, spin = s.dash > 0; if (hot && mode === 'play') { g.strokeStyle = '#ffcf5c'; g.lineWidth = 5; g.globalAlpha = .8; g.beginPath(); g.arc(s.x, s.y, 56, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      disc(s.x, s.y + 50, 30, '#26040a', .35); const z = 104 * (.76 + s.blood / 420), tilt = Math.max(-.3, Math.min(.3, s.vx / 1600)), blink = s.safe > .15 && Math.sin(t * 40) > 0 && !spin ? .45 : 1, step = Math.hypot(s.vx, s.vy) > 60 ? Math.sin(t * 22) * 9 : 0;
      if (!spin) for (const d of [-1, 1]) { const steel = s.leg && d > 0, lx = s.x + d * 14, ly = s.y + z * .34; g.lineCap = steel ? 'butt' : 'round'; g.strokeStyle = '#22060a'; g.lineWidth = steel ? 11 : 15; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + d * step * .5, ly + 25); g.stroke(); g.strokeStyle = steel ? '#cfd8de' : '#c4a05c'; g.lineWidth = steel ? 6 : 9; g.stroke(); }
      if (spin) sprite(pic[s.twist === 5 ? 'skullme' : 'miklo'], s.x, s.y, z, Math.atan2(s.vy, s.vx) + Math.PI / 2, .8, 1.3); else sprite(pic[s.twist === 5 ? 'skullme' : 'miklo'], s.x, s.y, z, tilt, 1, 1, blink);
      const ha = arc ? arc.a + arc.side * (arc.t / .2 - .5) * 2.6 : aimA; const hx = s.x + Math.cos(ha) * 44, hy = s.y + Math.sin(ha) * 44 + 10; if (!s.weapon || s.weapon === 4) shiv(hx, hy, ha, 1.15); else { const kick = flare ? 14 : 0; gear(s.weapon, hx - Math.cos(ha) * kick, hy - Math.sin(ha) * kick, ha, s.weapon === 1 ? 1.05 : .82); }
      if (flare) { if (flare.k < 4) { const z = flare.k === 2 ? 1.5 : .85, fx = s.x + Math.cos(flare.a) * 138, fy = s.y + Math.sin(flare.a) * 138 + 6; g.save(); g.translate(fx, fy); g.rotate(flare.a); g.scale(z, z); g.fillStyle = '#ffcf5c'; g.beginPath(); for (const [x, y] of [[-14, -10], [22, -34], [20, -12], [74, 0], [20, 12], [22, 34], [-14, 10]]) g.lineTo(x, y); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(12, 0, 26, 9, 0, 0, TAU); g.fill(); g.restore(); } if ((flare.t -= dt) <= 0) flare = null; }
      if (s.weapon === 4) for (const d of [1, -1]) { const lx = s.x + (s.orbit[0] - s.x) * 1.32 * d, ly = s.y + (s.orbit[1] - s.y) * 1.32 * d; g.strokeStyle = '#22060a'; g.lineWidth = 15; g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(lx, ly); g.stroke(); g.strokeStyle = '#f5f1e6'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#22060a'; g.fillRect(lx - 25, ly - 21, 50, 42); g.fillStyle = '#e0a92e'; g.fillRect(lx - 21, ly - 17, 42, 34); disc(lx, ly, 5, '#22060a'); }
      if (arc) { const k = arc.t / .2; g.save(); g.translate(s.x, s.y); g.rotate(arc.a); g.scale(1, arc.side); g.globalAlpha = k * .8; g.fillStyle = '#fff'; g.beginPath(); const R = s.weapon === 1 ? 205 : 128; g.arc(0, 0, R, -1.35, 1.35); g.quadraticCurveTo(R * .72, 0, R * Math.cos(1.35), -R * Math.sin(1.35)); g.fill(); g.restore(); g.globalAlpha = 1; if ((arc.t -= dt) <= 0) arc = null; }
      for (let i = 0; i < s.shield; i++) { g.strokeStyle = '#ff8b8b'; g.lineWidth = 7; g.beginPath(); g.arc(s.x, s.y, 66 + i * 11, t * 2 + i, t * 2 + i + 4.4); g.stroke(); }
      if (s.rhesus > 0 && s.orbit) { sprite(pic.magic, s.orbit[0], s.orbit[1], 96, 0); const a = Math.atan2(s.orbit[1] - s.y, s.orbit[0] - s.x) + 1.4; shiv(s.orbit[0] + Math.cos(a) * 44, s.orbit[1] + Math.sin(a) * 44, a, 1.1); }
    }
    for (const o of s.slugs) { const a = Math.atan2(o.vy, o.vx); if (o.kind === 0) { g.strokeStyle = '#ffcf5c'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(o.x - Math.cos(a) * 46, o.y - Math.sin(a) * 46); g.lineTo(o.x, o.y); g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.stroke(); } else { disc(o.x, o.y + 26, 26, '#26040a', .3); g.save(); g.translate(o.x, o.y); g.rotate(t * (o.kind === 1 ? 12 : 24)); const z = o.kind === 3 ? .7 : 1; g.scale(z, z); g.drawImage(pic['gear' + (o.kind === 1 ? 6 : o.kind === 2 ? 7 : 5)], -82, -44, 168, 88); g.restore(); if (o.kind === 2) ghosts.push({ x: o.x, y: o.y, a: .35 }); } }
    shells = shells.filter(o => (o.t -= dt) > 0); for (const o of shells) { o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= .95; o.vy *= .95; g.save(); g.translate(o.x, o.y); g.rotate(o.r + o.t * 18); g.fillStyle = o.big ? '#d3203a' : '#e0a92e'; g.fillRect(-7, -4, o.big ? 18 : 12, o.big ? 9 : 6); g.restore(); }
    bits = bits.filter(b => (b.t -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .94; b.vy *= .94; disc(b.x, b.y, b.r * Math.min(1, b.t * 4), b.c); }
    rings = rings.filter(r => (r.a -= dt * 3.4) > 0); for (const r of rings) { g.globalAlpha = r.a; g.strokeStyle = r.c; g.lineWidth = (r.fat ? 26 : 9) * r.a; g.beginPath(); g.arc(r.x, r.y, r.r + (r.to - r.r) * (1 - r.a ** 2), 0, TAU); g.stroke(); } g.globalAlpha = 1;
    cuts = cuts.filter(o => (o.t -= dt) > 0); for (const o of cuts) { const k = o.t / .2, l = o.len / 2; g.save(); g.translate(o.x, o.y); g.rotate(o.a); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -13 * k, l, 0); g.quadraticCurveTo(0, 13 * k, -l, 0); g.fill(); g.restore(); }
    if (s.twist === 5) for (let i = 0; i < 26; i++) { const px = cam.x + ((i * 97 + t * 60) % 1100) - 550, py = cam.y + ((i * 173 + t * (120 + i * 5)) % 900) - 450; g.save(); g.translate(px, py); g.rotate(t * 2 + i); g.fillStyle = i % 3 ? '#ff9d2e' : '#ffcf5c'; g.beginPath(); g.ellipse(0, 0, 11, 6, 0, 0, TAU); g.fill(); g.restore(); }
    words = words.filter(o => (o.a -= dt * 1.1) > 0); for (const o of words) { o.y -= dt * 46; g.globalAlpha = Math.min(1, o.a * 2.5); text(o.t, o.x, o.y, o.z * (1 + Math.max(0, o.a - .85) * 4), o.c); } g.globalAlpha = 1;

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (s.twist === 2) { const k = Math.min(1, s.twistLeft * 2), px = (s.x - cam.x) * scale + w / 2, py = (s.y - cam.y) * scale + h / 2, r = g.createRadialGradient(px, py, 70 * scale, px, py, 330 * scale); r.addColorStop(0, '#08010400'); r.addColorStop(1, '#080104'); g.globalAlpha = .96 * k; g.fillStyle = r; g.fillRect(0, 0, w, h); g.globalAlpha = 1; for (const f of s.foes) if (f.arriving <= 0) for (const d of [-8, 8]) disc((f.x + d - cam.x) * scale + w / 2, (f.y - 6 - cam.y) * scale + h / 2, 3.2, '#ff5a4d', k); }
    if (s.twist === 3 || (s.twist === 6 && s.twistLeft > 3)) { g.globalAlpha = .16; g.fillStyle = s.twist === 6 || Math.sin(t * 9) > 0 ? '#ff2d4a' : '#2f6bff'; if (s.twist === 3 || Math.sin(t * 14) > 0) g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    const low = s.blood < 32 && mode === 'play' ? .35 + .3 * Math.sin(t * 12) : 0, v = Math.max(low, flash * .7);
    if (v > 0) { const r = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .65); r.addColorStop(0, '#d3203a00'); r.addColorStop(1, '#ff1030'); g.globalAlpha = v; g.fillStyle = r; g.fillRect(0, 0, w, h); g.globalAlpha = 1; }
    if (mode !== 'play' && !over.hidden) { g.globalAlpha = .5; g.fillStyle = '#26040a'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; } if (mode === 'title') return;
    const bw = Math.min(520, w - 32), x = (w - bw) / 2; g.fillStyle = '#26040a'; g.beginPath(); g.roundRect(x - 4, 12, bw + 8, 32, 16); g.fill(); const fill = Math.max(0, bw * s.blood / 100); if (fill > 2) { g.fillStyle = s.blood < 32 ? '#ff5a4d' : '#d3203a'; g.beginPath(); g.roundRect(x, 16, fill, 24, 12); g.fill(); g.fillStyle = '#ffffff44'; g.beginPath(); g.roundRect(x + 8, 19, Math.max(0, fill - 16), 6, 3); g.fill(); }
    text('blood', w / 2, 34, 17, '#f8ead8', '700 17px Barlow,sans-serif'.slice(9)); text(s.score.toLocaleString(), 16, 84, 44, '#f8ead8', undefined, 'left'); if (s.combo > 1) { const m = 1 + Math.min(Math.floor(s.combo / 5), 9); text(`${m}×`, w - 16, 90, 44 + punch * 14, '#ffcf5c', 'Barlow,sans-serif', 'right'); text(`${s.combo} kills`, w - 16, 114, 18, '#f8ead8', 'Barlow,sans-serif', 'right'); g.fillStyle = '#ffcf5c'; g.fillRect(w - 16 - 90 * Math.max(0, s.comboLeft) / 2.4, 122, 90 * Math.max(0, s.comboLeft) / 2.4, 5); }
    if (s.weapon) { const bw2 = Math.min(230, w * .5), bx = (w - bw2) / 2; text(ARMS[s.weapon], w / 2, 66, 17, '#ffcf5c', 'Barlow,sans-serif'); g.fillStyle = '#26040a'; g.fillRect(bx, 73, bw2, 9); g.fillStyle = '#ffcf5c'; g.fillRect(bx + 2, 75, (bw2 - 4) * Math.max(0, s.ammo) / s.full, 5); }
    if (banner && (banner.a -= dt) > 0) { const k = Math.min(1, banner.a * 3), z = Math.min(banner.big ? 96 : 60, w / (banner.t.length * .42)) * (1 + Math.max(0, banner.a - 1.35) * 4); g.globalAlpha = k; text(banner.t, w / 2, Math.max(h * .27, 190), z, banner.c); g.globalAlpha = 1; }
    if (mode === 'play' && s.kills < 3 && s.time < 9) text('Dash to cut them', w / 2, h * .76, Math.min(46, w / 9), '#ffcf5c');
    if (stick.id !== null) { disc(stick.x, stick.y, 54, '#fff', .12); disc(stick.x + Math.max(-60, Math.min(60, stick.dx)), stick.y + Math.max(-60, Math.min(60, stick.dy)), 24, '#ffcf5c', .6); }
  }
  document.fonts?.load("74px 'Pirata One'").then(() => setPlace(place)).catch(() => { });
  title(); requestAnimationFrame(frame);
}
