// No hallway to nowhere (owner, Dec 29, 2026): every hall tile on a set map becomes the piece with exactly the doorways it uses. A T that only turns is a corner, a T that only goes on is a straight hall.
// node tools/rooms/retile.js   rewrites rooms/maps.js. maps.js runs it at the end, so new maps come out clean
global.window = global; const fs = require('fs'), R = require('../../rooms/rules.js'), C = require('../../rooms/cards.js'); require('../../rooms/maps.js'); const M = global.ROOM_MAPS, F = __dirname + '/../../rooms/maps.js';
const SIDES = { 21: [3, 1, 2], 22: [0, 1, 2, 3], 23: [1, 3], 24: [2, 3], 28: [3] }, same = (a, b) => a.length === b.length && a.every(v => b.includes(v)); let n = 0;
for (const k in M) {
  const m = M[k], p = m.p || m, all = p.map(q => { const L = k.match(/^(liberty|haven|senate|fleet|customs)/) ? 'T' : k.match(/^liberator/) ? 'L' : k.match(/^ship/) ? 'S' : k.match(/^unity/) ? 'U' : k.match(/^orion/) ? 'O' : 'F', id = /^[A-Z]/.test(q[0]) ? q[0] : L + q[0].split('#')[0], c = C.find(c => c.id === id); return { q, c, D: R.doorsOf(c, { x: q[1], y: q[2], r: q[3], ...(c.tile ? { t: 1 } : {}) }) }; });
  const links = new Set((m.l || []).flatMap(l => l.slice(1).map(c => c[0] + ',' + c[1])));
  for (const a of all) { if (!a.c.tile || a.c.kind === 'gate') continue; const used = a.D.filter(d => links.has(d.x + ',' + d.y) || all.some(b => b !== a && b.D.some(e => e.x === d.x && e.y === d.y))).map(d => d.s); if (used.length === a.D.length || !used.length) continue;
    let hit = null; for (const t of Object.keys(SIDES)) for (let r = 0; r < 4 && !hit; r++) if (same(SIDES[t].map(s => (s + r) % 4), used)) hit = [t, r]; if (!hit) throw new Error(k + ' ' + a.q); a.q[0] = hit[0] + a.q[0].replace(/^\d+/, ''); a.q[3] = hit[1]; n++; }
}
const src = fs.readFileSync(F, 'utf8'), at = src.indexOf('window.ROOM_MAPS'); fs.writeFileSync(F, src.slice(0, at) + 'window.ROOM_MAPS = {\n' + Object.keys(M).map(k => JSON.stringify(k) + ':' + JSON.stringify(M[k])).join(',\n') + '\n};\n' + (src.includes('module.exports') ? "if (typeof module !== 'undefined') module.exports = window.ROOM_MAPS;\n" : '')); console.log(n, 'halls changed');
