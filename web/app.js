const app = document.getElementById('app'), $ = s => app.querySelector(s);
const bytes = Uint8Array.from(atob(WASM), c => c.charCodeAt(0));
WebAssembly.instantiate(bytes, {}).then(({ instance }) => boot(wrap(instance)))
  .catch(e => { console.error(e); app.innerHTML = '<div class="scene"><h2>The heart did not start</h2><p>This game needs a browser with WebAssembly. Update your browser, then reload.</p></div>'; });

function boot(blood) {
  const fresh = () => ({ chapter: 0, perks: 0, dead: 0, blooded: 0 });
  let save = fresh(), h = 0n, v, sel = -1, busy = false, sound = false, ctx, timer;
  const store = { get() { try { return JSON.parse(localStorage.getItem('bibo')); } catch { return null; } }, set(s) { try { localStorage.setItem('bibo', JSON.stringify(s)); } catch { } } };
  const kept = store.get(); if (kept && kept.chapter < 5) save = { ...save, ...kept };
  const name = who => CAST[who][0], short = s => s.split('.').pop(), S = n => n === 1 ? '' : 's';
  const wait = ms => new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion:reduce)').matches ? 60 : ms));
  const type = t => ((t & 1 ? 'A' : '') + (t & 2 ? 'B' : '') || 'O') + (t & 4 ? '+' : '−');

  // Sound: two soft thumps, faster as the heat climbs.
  function thump(f, at, len = .16, g = .5) { const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(f, at); o.frequency.exponentialRampToValueAtTime(f / 2, at + len); a.gain.setValueAtTime(g, at); a.gain.exponentialRampToValueAtTime(.001, at + len); o.connect(a).connect(ctx.destination); o.start(at); o.stop(at + len); }
  function pulse() { clearTimeout(timer); if (!sound) return; const t = ctx.currentTime + .02; thump(72, t); thump(58, t + .22, .2, .35); timer = setTimeout(pulse, 1500 - (v ? Math.min(v.heat, 10) * 85 : 0)); }
  function toggleSound(b) { sound = !sound; if (sound) { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); } pulse(); b.textContent = sound ? 'Sound on' : 'Sound off'; }
  const hitSound = f => { if (sound) thump(f, ctx.currentTime, .12, .6); };

  const HEART = 'M500 158C420 10 40 10 36 310 32 700 250 830 500 936 750 830 968 700 964 310 960 10 580 10 500 158Z';
  const heartArt = () => `<defs><clipPath id="hc"><path d="${HEART}"/></clipPath><linearGradient id="gb" x2="1" y2="1"><stop stop-color="#3d5a9c"/><stop offset="1" stop-color="#2a2f66"/></linearGradient><linearGradient id="gr" x2=".6" y2="1"><stop stop-color="#d92f47"/><stop offset="1" stop-color="#90122a"/></linearGradient></defs>
    <g fill="none" stroke-linecap="round"><path d="M250 120C240 40 200 20 130-30" stroke="#26396d" stroke-width="86"/><path d="M250 120C240 40 200 20 130-30" stroke="#3d5a9c" stroke-width="66"/><path d="M640 130C650 40 700 0 800-40" stroke="#6f0c1f" stroke-width="104"/><path d="M640 130C650 40 700 0 800-40" stroke="#c4263d" stroke-width="82"/><path d="M470 150C470 60 430 20 440-40" stroke="#6f0c1f" stroke-width="66"/><path d="M470 150C470 60 430 20 440-40" stroke="#c4263d" stroke-width="48"/></g>`;
  const fills = ['M0 0H500V450H0Z', 'M0 450H500V960H0Z', 'M500 450H1000V960H500Z', 'M500 0H1000V450H500Z'];
  const walls = `<g clip-path="url(#hc)"><path d="M500 60V940M0 450H1000" stroke="#22060a" stroke-width="26"/><path d="M500 60V940M0 450H1000" stroke="#7d1c2b" stroke-width="14"/></g>
    ${[[250, 450, 90], [500, 640, 0], [750, 450, -90], [500, 300, 180]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-17" y="-46" width="34" height="92" rx="8" fill="#22060a"/><path d="M-11-24L15 0-11 24Z" fill="#ffcf5c"/></g>`).join('')}
    <path d="${HEART}" fill="none" stroke="#22060a" stroke-width="22"/><path d="${HEART}" fill="none" stroke="#e8505f" stroke-width="8"/><path d="M66 300C70 230 88 180 122 144" fill="none" stroke="#ffb7b7" stroke-width="10" stroke-linecap="round" opacity=".5"/>`;
  const barsArt = `<g clip-path="url(#hc)" stroke="#22060a" stroke-width="7" opacity=".28">${Array.from({ length: 19 }, (_, i) => `<path d="M${30 + i * 52} 0V960"/>`).join('')}</g>`;
  const put = (who, x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="46" rx="36" ry="8" fill="#22060a" opacity=".4"/>${ART[who]()}</g>`;

  function show(html) { app.innerHTML = html; app.firstElementChild?.scrollIntoView(); document.scrollingElement.scrollTop = 0; }
  const on = map => { for (const [q, f] of Object.entries(map)) app.querySelectorAll(q).forEach(b => b.onclick = () => f(b)); };

  function title() {
    v = null; const resume = save.chapter > 0;
    show(`<section class="title"><div><h1>Blood In Blood Out</h1><p>The prison is a heart. You are Plasma, the pale cousin nobody trusts. Kill to get in. After that, nobody in your crew may leave alive, and that includes you.</p>
      <div class="row"><button class="go" id="play">${resume ? `Continue: ${CHAPTERS[save.chapter].name}` : 'Go inside'}</button>${resume ? '<button id="anew">Start over</button>' : ''}<button id="oath">Break the oath</button></div>
      <div class="row"><button class="quiet" id="how">How to play</button><button class="quiet" id="snd">${sound ? 'Sound on' : 'Sound off'}</button></div>
      <p class="sub" style="font-size:15px">Rules and oath checker written in Blood. A fan tribute to the 1993 film, with an original story and cast.</p></div>
      <svg viewBox="0 -50 1000 1010" role="img" aria-label="A heart divided into four prison chambers, with the cast inside">${heartArt()}<g class="heart"><g clip-path="url(#hc)">${fills.map((d, i) => `<path d="${d}" fill="url(#${i < 2 ? 'gb' : 'gr'})"/>`).join('')}</g>${put(8, 210, 250, 1.5)}${put(9, 370, 300, 1.15)}${put(11, 250, 580, 1.25)}${put(7, 760, 250, 1.6)}${put(2, 620, 690, 1.3)}${put(3, 790, 590, 1.35)}${barsArt}${walls}${put(0, 500, 480, 2.7)}</g></svg></section>`);
    on({ '#play': () => scene(CHAPTERS[save.chapter].before, begin, CHAPTERS[save.chapter].name), '#anew': () => { save = fresh(); store.set(save); title(); }, '#oath': oath, '#how': rules, '#snd': toggleSound });
  }

  function scene(lines, then, heading, label = 'Continue') {
    show(`<section class="scene"><h2>${heading}</h2><div class="lines">${lines.map(([w, t]) => w === null ? `<p class="line nar">${t}</p>` : `<div class="line">${portrait(w, 84)}<p><b>${name(w)}</b>${t}</p></div>`).join('')}</div><div class="row"><button class="go" id="next">${label}</button></div></section>`);
    on({ '#next': then }); $('#next').focus({ preventScroll: true });
  }

  function begin() {
    if (h) blood.free(h);
    h = blood.start(save.chapter, save.perks, save.dead, save.blooded); v = blood.view(h); sel = v.units.find(u => u.who === 0).id; busy = false;
    show(`<section class="game"><header class="bar"></header><div class="board"><svg viewBox="20 -8 960 960">${heartArt()}<g class="heart"><g clip-path="url(#hc)">${fills.map((d, i) => `<g class="room" data-r="${i}"><path class="fill" d="${d}" fill="url(#${i < 2 ? 'gb' : 'gr'})"/></g>`).join('')}</g>${walls}<g id="names"></g><g id="lines"></g><g id="units"></g><g id="fx" pointer-events="none"></g></g></svg></div><aside class="panel"></aside></section>`);
    app.querySelectorAll('.room').forEach(r => r.onclick = () => { const c = v.legal.find(c => c[0] === 'Op.Move' && c[1] === sel && c[2] === +r.dataset.r); if (c) act(c); });
    draw(); if (save.chapter === 0) rules();
  }

  const alive = u => u.fate === 'Fate.In', mine = u => u.side === 'Side.Vena';
  function spot(w, u) {
    const row = w.units.filter(x => alive(x) && x.room === u.room && mine(x) === mine(u)), i = row.indexOf(u), n = row.length;
    const left = u.room < 2, low = u.room === 1 || u.room === 2, y = (low ? [575, 688] : [205, 350])[mine(u) ? 1 : 0];
    const cx = low ? (left ? 322 : 678) : (left ? 270 : 730), gap = Math.min(116, (low && y > 600 ? 310 : 370) / n);
    return [cx + (i - (n - 1) / 2) * gap, y];
  }
  const drops = (n, max, c, y) => Array.from({ length: max }, (_, i) => `<circle cx="${(i - (max - 1) / 2) * 11}" cy="${y}" r="4.6" fill="${i < n ? c : '#22060a'}" stroke="#22060a" stroke-width="2"/>`).join('');
  function paint(w) {
    const box = $('#units'), danger = {}; if (w === v) for (const [k, , b, n] of w.forecast) if (k === 'Kind.Hit') danger[b] = (danger[b] || 0) + n;
    for (const u of w.units) {
      let g = box.querySelector(`[data-u="${u.id}"]`);
      if (!g) {
        if (!alive(u)) continue;
        g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.dataset.u = u.id; g.setAttribute('class', 'u'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
        g.innerHTML = `<ellipse class="ring" cy="46" rx="44" ry="12"/><g class="body">${ART[u.who]()}</g><g class="tags"></g>`;
        g.onclick = () => tap(u.id); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(u.id); } }; box.append(g);
      }
      if (!alive(u)) { g.classList.add('gone'); g.style.pointerEvents = 'none'; g.removeAttribute('tabindex'); continue; }
      const [x, y] = spot(w, u); g.style.transform = `translate(${x}px,${y}px)`;
      const target = !busy && w.legal.some(c => (c[0] === 'Op.Hit') && c[1] === sel && c[2] === u.id);
      g.setAttribute('aria-label', `${name(u.who)}, ${u.pints} of ${u.max} pints, ${ROOMS[u.room]}`);
      const ring = g.querySelector('.ring'); ring.setAttribute('fill', u.id === sel ? '#ffcf5c' : '#22060a88'); ring.setAttribute('stroke', target ? '#ff5a4d' : 'none'); ring.setAttribute('stroke-width', '6');
      g.querySelector('.body').style.opacity = mine(u) && u.acted && u.moved ? .72 : 1;
      g.querySelector('.tags').innerHTML = (u.side === 'Side.White' ? '' : drops(u.pints, u.max, '#ff5a6b', 62)) + (mine(u) ? drops(u.loyalty, 3, '#ffcf5c', 76) : '') +
        (u.guarding ? '<path d="M28-44h28v16q0 14-14 20-14-6-14-20Z" fill="#cfe0ff" stroke="#22060a" stroke-width="4"/>' : '') + (u.armed ? '<path d="M-52 4l12-34 8 30-8 12Z" fill="#eef3f7" stroke="#22060a" stroke-width="4"/>' : '') +
        (u.rank === 'Rank.Prospect' ? '<text y="-54" text-anchor="middle" font-size="21" font-weight="700" fill="#f8ead8" stroke="#22060a" stroke-width="5" paint-order="stroke">not sworn</text>' : '') +
        (u.talking ? '<g transform="translate(0 -66)"><rect x="-62" y="-20" width="124" height="32" rx="9" fill="#ffcf5c" stroke="#22060a" stroke-width="4"/><text y="3" text-anchor="middle" font-size="22" font-weight="700" fill="#22060a">talking</text></g>' : '') +
        (danger[u.id] ? `<text x="42" y="24" text-anchor="middle" font-size="31" font-weight="700" fill="#fff" stroke="#b00d25" stroke-width="9" paint-order="stroke">−${danger[u.id]}</text>` : '');
    }
    $('#names').innerHTML = ROOMS.map((r, i) => { const [x, y] = [[270, 122], [275, 518], [725, 518], [730, 122]][i]; return `<text x="${x}" y="${y}" text-anchor="middle" font-family="Pirata One,serif" font-size="38" fill="${w.held[i] ? '#ffcf5c' : '#f8ead8'}">${r}${w.held[i] ? ' (held)' : ''}</text>`; }).join('');
  }
  function tap(id) {
    if (busy) return; const u = v.units[id];
    const hit = v.legal.find(c => c[0] === 'Op.Hit' && c[1] === sel && c[2] === id);
    if (hit && !mine(u)) return act(hit); sel = id; draw();
  }
  function say(u, text) { const [x, y] = spot(v, u), t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('x', x); t.setAttribute('y', y - 40); t.setAttribute('class', 'float'); t.textContent = text; $('#fx').append(t); setTimeout(() => t.remove(), 1000); }
  const pose = (id, c) => { const g = $(`[data-u="${id}"]`); g?.classList.add(c); setTimeout(() => g?.classList.remove(c), 340); };

  // Replays the engine's log on a copy of the last view, then shows the real one.
  async function replay(log, slow) {
    const w = v;
    for (const [kind, a, b, n] of log) {
      const k = short(kind), A = w.units[a], B = w.units[b]; let pause = slow;
      if (k === 'Moved') A.room = b;
      else if (k === 'Hit') { pose(a, 'lunge'); pose(b, 'hurt'); B.pints = Math.max(0, B.pints - n); say(B, n ? `−${n}` : 'blocked'); hitSound(150); }
      else if (k === 'Killed') { B.fate = 'Fate.Dead'; hitSound(60); }
      else if (k === 'BloodedIn') say(A, 'Blood in');
      else if (k === 'Drained' || k === 'Deal') { pose(a, 'lunge'); B.loyalty = Math.max(0, B.loyalty - 1); say(B, '−1 loyalty'); }
      else if (k === 'Festered') { A.loyalty = Math.max(0, A.loyalty - 1); say(A, '−1 loyalty'); }
      else if (k === 'Gave') { pose(a, 'lunge'); say(B, `+${n} loyalty`); }
      else if (k === 'Talking') { A.talking = true; say(A, 'He wants out'); }
      else if (k === 'Walked' || k === 'Quit') { say(A, 'Walks'); A.fate = 'Fate.Walked'; }
      else if (k === 'Lockdown') say(w.units[0], 'Lockdown');
      else if (k === 'Hustled') say(A, '+1 iron');
      else pause = 0;
      const legal = w.legal; w.legal = []; const fc = w.forecast; w.forecast = []; paint(w); w.legal = legal; w.forecast = fc;
      if (pause) await wait(pause);
    }
  }
  async function act([op, a, b]) {
    if (busy || !blood.play(h, short(op), a, b)) return; busy = true;
    const next = blood.view(h); await replay(next.log, 170); v = next; busy = false; after();
  }
  async function endBeat() {
    if (busy) return; busy = true; app.querySelectorAll('.panel button').forEach(b => b.disabled = true);
    blood.endBeat(h); const next = blood.view(h); await replay(next.log, 480); v = next; busy = false; after();
  }
  function after() {
    if (!v.units[sel] || !alive(v.units[sel])) sel = (v.units.find(u => mine(u) && alive(u)) || v.units[0]).id;
    draw(); if (v.outcome !== 'Outcome.Playing') { busy = true; wait(900).then(finish); }
  }

  const buttonText = ([op, a, b]) => {
    const u = v.units[a], t = v.units[b];
    switch (short(op)) {
      case 'Hit': return mine(t) ? [`Silence ${name(t.who)}`, `${u.dmg} damage. Anyone who sees it loses 1 loyalty.`, 1] : [`Hit ${name(t.who)}`, u.dmg >= t.pints ? 'This kills him.' : `${u.dmg} damage, leaves him ${t.pints - u.dmg} pint${S(t.pints - u.dmg)}.`, 1];
      case 'Move': return [`Move to ${ROOMS[b]}`, (b === (u.room + 1) % 4) ? 'With the flow, free.' : u.who === 4 || v.perks & 4 ? 'Against the flow, free.' : 'Against the flow, 1 iron.'];
      case 'Give': return [`Give blood to ${name(t.who)}`, `Costs him 1 pint. ${name(t.who)} gets 1 pint and ${u.who === 1 ? 2 : 1} loyalty.`];
      case 'Guard': return ['Stand guard', `Takes every hit in this chamber, ${u.who === 3 ? 2 : 1} less damage each.`];
      case 'Hustle': return ['Hustle', 'Earn 1 iron.']; case 'Arm': return ['Buy a blade', '2 iron. Next hit does 2 more. Not an action.'];
      default: return ['Bribe a guard', '2 iron. Heat drops by 4.'];
    }
  };
  function forecastLines() {
    const N = i => name(v.units[i].who), out = [], loyal = {};
    for (const [k, a, b, n] of v.forecast) switch (short(k)) {
      case 'Hit': out.push([`${N(a)} hits ${N(b)} for ${n}.`, 1]); break; case 'Killed': out.push([`${N(b)} dies.`, 1]); break;
      case 'Drained': out.push([`${N(a)} drains ${N(b)}: 1 loyalty and 1 iron.`, 1]); loyal[b] = 1 + (loyal[b] || 0); break;
      case 'Deal': out.push([`${N(a)} offers ${N(b)} a deal: 1 loyalty.`, 1]); loyal[b] = 1 + (loyal[b] || 0); break; case 'Moved': out.push([`${N(a)} moves to ${ROOMS[b]}.`]);
    }
    for (const u of v.units) if (mine(u) && alive(u)) {
      if (u.talking) out.push([`${name(u.who)} walks out alive. The oath breaks.`, 1]);
      else if (u.who === 5) out.push(['Sepsis festers: 1 loyalty.', 1]);
    }
    if (v.heat >= 10) out.push(['Lockdown: everyone loses 1 loyalty.', 1]);
    return out.length ? out : [['Nothing. Enjoy it.']];
  }
  function draw() {
    const u = v.units[sel], ch = CHAPTERS[v.chapter]; paint(v);
    $('.bar').innerHTML = `<strong>${ch.name}</strong><span class="goal">${ch.goal}</span><span class="stat">Beat ${v.beat} of ${v.limit}</span><span class="stat">Iron ${v.iron}</span><span class="stat">Heat <span class="heat ${v.heat > 7 ? 'hot' : ''}"><i style="width:${Math.min(100, v.heat * 10)}%"></i></span>${v.heat}/10</span>`;
    const order = ['Hit', 'Give', 'Guard', 'Arm', 'Hustle', 'Bribe', 'Move'], acts = v.legal.filter(c => c[1] === sel).sort((a, b) => order.indexOf(short(a[0])) - order.indexOf(short(b[0])));
    app.querySelectorAll('.room').forEach(r => r.classList.toggle('can', acts.some(c => c[0] === 'Op.Move' && c[2] === +r.dataset.r)));
    const state = !mine(u) ? `${u.side === 'Side.White' ? 'White Cell' : u.side === 'Side.Leech' ? 'Leech' : `Thinner, hits for ${u.dmg}`}` : `Type ${type(u.type)}, hits for ${u.dmg}, ${u.rank === 'Rank.Prospect' ? 'not sworn yet' : 'sworn'}`;
    $('.panel').innerHTML = `<div class="card">${portrait(u.who, 88)}<div><b>${name(u.who)}</b><p class="sub">${state}</p><p>${CAST[u.who][1]}</p></div></div>
      <div class="acts">${acts.map((c, i) => { const [t, d, k] = buttonText(c); return `<button data-i="${i}" class="${k ? 'kill' : ''}">${t}<small>${d}</small></button>`; }).join('') || `<p class="sub">${mine(u) ? 'He is done for this beat. Pick someone else or end the beat.' : 'Not one of yours. Pick a member of La Vena to act.'}</p>`}</div>
      <div><h3>If you end the beat now</h3><ul class="next">${forecastLines().map(([t, bad]) => `<li class="${bad ? 'bad' : ''}">${t}</li>`).join('')}</ul></div>
      <div class="row"><button class="quiet" id="how">How to play</button><button class="quiet" id="snd">${sound ? 'Sound on' : 'Sound off'}</button><button class="quiet" id="redo">Restart chapter</button><button class="quiet" id="quit">Leave</button></div>
      <div class="foot"><button id="undo" ${v.undo ? '' : 'disabled'}>Undo</button><button class="go" id="end">End beat</button></div>`;
    on({ '.acts button': b => act(acts[+b.dataset.i]), '#undo': () => { if (!busy && blood.undo(h)) { v = blood.view(h); app.querySelectorAll('.u.gone').forEach(g => g.remove()); after(); } }, '#end': endBeat, '#how': rules, '#snd': toggleSound, '#redo': () => busy || begin(), '#quit': () => busy || title() });
  }

  function finish() {
    const o = short(v.outcome), ch = CHAPTERS[v.chapter];
    if (o !== 'Won') {
      const [t, d] = LOSSES[o], who = v.units.find(u => mine(u) && !alive(u) && (o === 'OathBroken' ? u.fate === 'Fate.Walked' && u.rank === 'Rank.Blooded' : u.who < 2));
      show(`<section class="scene"><div style="text-align:center">${portrait(who ? who.who : 0, 190)}</div><h2>${t}</h2><p style="font-size:19px">${who ? `${name(who.who)}, beat ${v.beat}. ` : ''}${d}</p><div class="row"><button class="go" id="again">Try the chapter again</button><button id="oath">See how oaths break</button><button class="quiet" id="home">Title</button></div></section>`);
      return on({ '#again': begin, '#oath': oath, '#home': title });
    }
    for (const u of v.units) if (mine(u)) { if (!alive(u)) save.dead |= 1 << u.who; else if (u.rank === 'Rank.Blooded') save.blooded |= 1 << u.who; }
    if (v.chapter === 4) { save = fresh(); store.set(save); return scene(ch.after, ending, 'The wall', 'The end'); }
    save.chapter = v.chapter + 1; store.set(save); scene(ch.after, mural, 'Blood kept');
  }
  function mural() {
    const left = PERKS.filter(p => !(save.perks & p[0]));
    show(`<section class="scene"><div class="line">${portrait(6, 84)}<p><b>Carmine</b>I am painting you all on the river wall. What should they see when they look at you?</p></div><h2>Choose what he paints</h2><div class="perks">${left.map(p => `<button data-p="${p[0]}"><b>${p[1]}</b>${p[2]}</button>`).join('')}</div></section>`);
    on({ '[data-p]': b => { save.perks |= +b.dataset.p; store.set(save); scene(CHAPTERS[save.chapter].before, begin, CHAPTERS[save.chapter].name); } });
  }
  function ending() {
    show(`<section class="scene"><h1>Blood in. Blood out.</h1><svg viewBox="0 0 720 260" style="background:#e2b98f;border-radius:12px" role="img" aria-label="Carmine's mural of the three cousins"><path d="M0 220Q180 196 360 220T720 214V260H0Z" fill="#4f7fae"/><circle cx="360" cy="110" r="96" fill="#d3203a"/>${put(7, 185, 145, 1.4)}${put(0, 360, 125, 1.7)}${put(6, 535, 145, 1.4)}</svg><p style="font-size:19px">You kept the oath through all five chapters. There is one more thing to try: prove that it cannot be broken.</p><div class="row"><button class="go" id="oath">Break the oath</button><button id="home">Title</button></div></section>`);
    on({ '#oath': oath, '#home': title });
  }

  let holes = 4, fixes = 0;
  function oath() {
    v = null; const r = blood.oath(holes, fixes), used = ANSWERS.filter(a => fixes & a[0]).length;
    const tog = (list, mask, k) => list.map(([b, t, d]) => `<button data-k="${k}" data-b="${b}" aria-pressed="${!!(mask & b)}"><i></i><span><b>${t}</b>${d}</span></button>`).join('');
    const won = r.holds && holes === 15;
    const head = r.holds ? (won ? (used === 3 ? 'Every loophole closed, three answers' : 'It holds, but one answer is wasted') : 'The oath holds') : short(r.rule || '').includes('blood-in') || /blood-in/.test(r.rule) ? 'Blood in is broken' : 'Blood out is broken';
    const steps = (r.steps || []).map(([w, a]) => `<div>${portrait(SOULS[w], 62)}${name(SOULS[w])} ${ACTS[short(a)]}</div>`).join('');
    const y = scrollY; app.innerHTML = `<section class="oath"><div class="row" style="justify-content:space-between"><h2>Break the oath</h2><button id="home">Title</button></div>
      <p style="max-width:70ch;font-size:18px">Three men, one prison. Open a loophole and Blood’s model checker walks every possible story to find the shortest one where a man is sworn without a kill, or a sworn man gets out alive. Challenge: open all four loopholes, then close them with only three answers.</p>
      <div class="verdict" aria-live="polite"><h2>${head}</h2>${r.holds ? `<p>Checked every story there is: ${r.states.toLocaleString()} situations, ${r.edges.toLocaleString()} moves between them. Nobody gets in without blood, and nobody sworn gets out alive.</p>` : `<p class="sub">The shortest way it happens, in ${r.steps.length} moves:</p><div class="strip">${steps}</div>`}</div>
      <div class="cols"><div class="tog"><h3>Loopholes</h3>${tog(LOOPHOLES, holes, 'h')}</div><div class="tog"><h3>La Vena’s answers</h3>${tog(ANSWERS, fixes, 'f')}</div></div></section>`; scrollTo(0, y);
    on({ '#home': title, '.tog button': b => { const { k, b: bit } = b.dataset; if (k === 'h') holes ^= +bit; else fixes ^= +bit; oath(); $(`[data-k="${k}"][data-b="${bit}"]`).focus({ preventScroll: true }); } });
  }

  function rules() {
    const d = document.getElementById('rules');
    d.innerHTML = `<h2>How to play</h2><ul><li>Tap one of your men, then a rival to hit him or a chamber to move. Each man gets one move and one action per beat.</li><li>Blood flows one way, following the arrows. Going back costs 1 iron.</li><li>Red dots are pints. At zero, he dies. Gold dots are loyalty.</li><li><b>Blood in:</b> a man who is not sworn becomes sworn by making a kill. It heals him and makes him stronger.</li><li><b>Blood out:</b> a sworn man with no loyalty starts talking. You have one beat to give him blood or silence him. If he walks, you lose.</li><li>Giving blood follows real blood types. O− gives to everyone, AB+ takes from everyone.</li><li>Hits raise heat. At 10, a lockdown costs everyone loyalty.</li><li>Each chamber you hold when a beat ends pays 1 iron.</li><li>The panel tells you exactly what your rivals will do next. It is never wrong.</li></ul><button class="go" id="ok">Got it</button>`;
    d.showModal(); d.querySelector('#ok').onclick = () => d.close();
  }
  title();
}
