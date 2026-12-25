// Finds the set layout for a deck: all twenty cards joined door to door, keys in order, compact, with as many joined doors as it can.
// node tools/rooms/maps.js <seconds a deck>   writes rooms/maps.js
const R = require('../../rooms/rules.js'), C = require('../../rooms/cards.js'), fs = require('fs'), secs = +process.argv[2] || 60;
const pick = a => a[Math.floor(Math.random() * a.length)], shuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const D8 = {}, sh = (c, r) => D8[c.id + r] || (D8[c.id + r] = R.doorsOf(c, { x: 0, y: 0, r }));
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
function tryit(cards) {
  const start = cards.find(c => c.kind === 'start'), P = [], open = [];
  const lay = (c, x, y, r) => { const [w, h] = R.dims(r); P.push({ id: c.id, x, y, r, w, h, c }); for (const d of sh(c, r)) if (d.key !== 'start') { const X = x + d.x, Y = y + d.y, m = open.findIndex(o => o.x === X && o.y === Y); if (m >= 0) open.splice(m, 1); else open.push({ x: X, y: Y, s: d.s }); } };
  lay(start, 0, 0, 0); let left = shuf(cards.filter(c => c !== start)); left.sort((a, b) => Object.keys(b.doors).length - Object.keys(a.doors).length + (Math.random() - .5) * 2.2);
  while (left.length) {
    let best = null; const c = left[0];
    for (const o of open) for (let r = 0; r < 4; r++) for (const e of sh(c, r)) {
      if (e.key === 'start' || e.s !== (o.s + 2) % 4) continue; const [w, h] = R.dims(r), p = { x: o.x - e.x, y: o.y - e.y, w, h }; if (P.some(q => hit(p, q))) continue;
      let j = 0; for (const d of sh(c, r)) if (d.key !== 'start' && open.some(q => q.x === p.x + d.x && q.y === p.y + d.y && q.s === (d.s + 2) % 4)) j++;
      const x0 = Math.min(p.x, ...P.map(q => q.x)), x1 = Math.max(p.x + w, ...P.map(q => q.x + q.w)), y0 = Math.min(p.y, ...P.map(q => q.y)), y1 = Math.max(p.y + h, ...P.map(q => q.y + q.h));
      const v = j * 900 - (x1 - x0) * (y1 - y0) * .5 - Math.abs((x1 - x0) - (y1 - y0)) * 6 + Math.random() * 1200; if (!best || v > best.v) best = { v, ...p, r };
    }
    if (!best) return null; lay(c, best.x, best.y, best.r); left.shift();
  }
  return P;
}
function score(cards, P) {
  const by = Object.fromEntries(cards.map(c => [c.id, c])), all = P.flatMap(p => R.doorsOf(by[p.id], p).map(d => ({ ...d, id: p.id }))), links = [];
  for (const d of all) { const m = all.find(e => e.id > d.id && e.x === d.x && e.y === d.y); if (m) links.push([d.id, m.id, [d.key, m.key].find(k => R.KEYS.includes(k)) || null]); }
  const reach = K => { const s = new Set([P[0].id]); let n = -1; while (n !== s.size) { n = s.size; for (const [a, b, k] of links) if (!k || K.includes(k)) { if (s.has(a)) s.add(b); if (s.has(b)) s.add(a); } } return s; };
  const g = s => [...s].filter(i => by[i].guard).length, has = (s, k) => [...s].some(i => by[i].kind === k), a = reach([]), b = reach(['Y']), c = reach(['Y', 'O']), d = reach(['Y', 'O', 'R']), e = reach(['Y', 'O', 'R', 'P']);
  if (g(a) < 1 || g(b) < 2 || g(c) < 3 || has(c, 'boss') || !has(d, 'boss') || e.size < cards.length || ['rescue', 'capture', 'destroy'].some(k => has(d, k))) return null;
  // the keys should matter: rooms behind yellow, then orange, and the boss a good walk from the start
  const steps = {}; steps[P[0].id] = 0; let q = [P[0].id]; while (q.length) { const x = q.shift(); for (const [u, v] of links) for (const [m, n] of [[u, v], [v, u]]) if (m === x && !(n in steps)) { steps[n] = steps[m] + 1; q.push(n); } }
  const W = Math.max(...P.map(p => p.x + p.w)) - Math.min(...P.map(p => p.x)), H = Math.max(...P.map(p => p.y + p.h)) - Math.min(...P.map(p => p.y)), boss = steps[cards.find(c => c.kind === 'boss').id];
  return { v: links.length * 26 + Math.min(4, b.size - a.size) * 22 + Math.min(4, c.size - b.size) * 22 + Math.min(6, boss) * 16 - W * H / 75 - Math.abs(W - H) * .9, W, H, links: links.length, sizes: [a, b, c, d, e].map(s => s.size), boss };
}
const out = {}; for (const [deck, n] of [['ship', 'S'], ['base', 'F']]) {
  const cards = C.filter(c => c.deck === deck); let b = null, n = 0, t = Date.now(); while (Date.now() - t < secs * 1000) { const P = tryit(cards); if (!P) continue; n++; const s = score(cards, P); if (s && (!b || s.v > b.s.v)) b = { s, P }; }
  if (!b) throw 'no layout for ' + deck; console.log(deck, n, JSON.stringify(b.s)); out[deck] = b.P.map(p => [p.id, p.x, p.y, p.r]);
}
fs.writeFileSync(__dirname + '/../../rooms/maps.js', '// The fixed maps: every card in its set place. [card, x, y, quarter turns]. Made by tools/rooms/maps.js.\nwindow.ROOM_MAPS = ' + JSON.stringify(out) + ';\nif (typeof module !== "undefined") module.exports = window.ROOM_MAPS;\n');
