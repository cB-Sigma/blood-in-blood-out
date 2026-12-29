// Counts runs and players with nothing but GitHub: every download of a release file is counted publicly.
// Only the real page counts. If the release is missing or GitHub says no, the game carries on without it.
const Tally = {
  repo: 'cB-Sigma/blood-in-blood-out', live: location.host === 'cb-sigma.github.io', text: '',
  hit(file) { fetch(`https://github.com/${this.repo}/releases/download/counter/${file}.txt`, { mode: 'no-cors', cache: 'no-store', keepalive: true }).catch(() => { }); },
  run() { if (!this.live) return; this.hit('play'); try { if (!localStorage.getItem('bibo-counted')) { this.hit('player'); localStorage.setItem('bibo-counted', '1'); } } catch { } },
  async load(show) {
    if (!this.live) return;
    try {
      let n = JSON.parse(sessionStorage.getItem('bibo-tally'));
      if (!n || Date.now() - n.at > 600000) { const r = await fetch(`https://api.github.com/repos/${this.repo}/releases/tags/counter`); if (!r.ok) return; const files = (await r.json()).assets, of = f => Number((files.find(a => a.name === f) || {}).download_count) || 0; n = { at: Date.now(), runs: of('play.txt'), players: of('player.txt') }; sessionStorage.setItem('bibo-tally', JSON.stringify(n)); }
      if (n.runs > 0) { const w = (k, s) => `${k.toLocaleString()} ${s}${k === 1 ? '' : 's'}`; this.text = `${w(n.players, 'player')}, ${w(n.runs, 'run')} so far`; show(); }
    } catch { }
  },
};
