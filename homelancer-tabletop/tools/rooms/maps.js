// Makes the set maps: one for each capital ship and each facility. Four colors like the rolled game (yellow, orange, red, purple), but every hall and room has its place.
// node tools/rooms/maps.js <seconds a map> [only these, by name] [file]   writes rooms/maps.js
global.window = global; const R = require('../../rooms/rules.js'), C = require('../../rooms/cards.js'), fs = require('fs'), secs = +process.argv[2] || 60, only = (process.argv[3] || '').split(',').filter(Boolean);
const pick = a => a[Math.floor(Math.random() * a.length)], shuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), T = n => ['21', '23', '22', '21', '23', '22'].slice(0, n);
// numbers are the cards: 15 armory, 16 safe, 17 boss, 18 to 20 the three targets, 25 26 27 29 the color doors, 30 the Bio Lab. Halls are 21 T, 22 cross, 23 straight, 28 dead end
const SHIP = (a, b, c, d) => [null, { h: T(3), r: ['15', ...a], g: '26' }, { h: T(3), r: ['16', '18', ...b], g: '27' }, { h: T(4), r: ['10', '19', '30', ...c], g: '29' }, { h: T(2), r: ['17', '20', ...d] }];
const BASE = (l, a, b, c = [], d = []) => { const Z = [null, { h: T(3), r: ['15', ...a] }, { h: T(l > 1 ? 3 : 2), r: ['16', ...b] }, { h: T(l > 2 ? 4 : 3), r: ['10', '30', ...c] }, { h: T(2), r: ['17', ...d] }].slice(0, l + 2); Z.forEach((z, i) => { if (z && i < l + 1) z.g = ['', '26', '27', '29'][i]; }); Z[l + 1].r.push('18', '19', '20'); return Z; };
const PLAN = {   // which rooms are where. Guards: ship 03 04 05 09 14, facility 03 04 07 11, Bio Lab 30
  ship: ['S', SHIP(['04', '02'], ['09', '13', '08'], ['14', '07', '12'], ['03', '11', '06'])], unity: ['U', SHIP(['05', '08'], ['03', '02', '12'], ['09', '11', '13'], ['14', '07', '06'])], orion: ['O', SHIP(['05', '06'], ['14', '07', '02'], ['04', '08', '12'], ['09', '13', '11'])],
  mine: ['F', BASE(1, ['03', '02', '12'], ['04', '05', '13'])], shaft: ['F', BASE(2, ['04', '06'], ['07', '05', '12'], ['11', '08'])], cold: ['F', BASE(3, ['03', '02'], ['11', '08', '13'], ['04', '09'], ['07', '05', '06'])],
  dome: ['F', BASE(1, ['11', '02', '14'], ['07', '08', '09'])], shaft2: ['F', BASE(2, ['03', '05'], ['04', '06', '13'], ['07', '02'])], relay: ['F', BASE(3, ['07', '09'], ['03', '06', '12'], ['11', '14'], ['04', '02', '08'])]
};
// the stations: one color, no locks
const ST = (h, ...r) => [null, { h: ['21', '23', '22', '21', '23'].slice(0, h), r }];
Object.assign(PLAN, { 'liberty-hub': ['T', ST(5, '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12')], 'haven-station': ['T', ST(3, '02', '03', '05', '08', '12', '04', '07')], 'liberator-freeport': ['L', ST(4, '03', '04', '05', '06', '07', '08', '09', '10', '12')] });
const deckOf = { T: 'station', L: 'freeport', S: 'ship', U: 'unity', O: 'orion', F: 'base' };
function attempt(L, plan) {
  const G = R.game(C, deckOf[L], deckOf[L].length > 6 ? 'visit' : 'capture', 0, Math.random, 1, deckOf[L].length > 6 ? [] : null), start = G.placed[0]; G.keys = ['Y', 'O', 'R', 'P']; G.fixed = false; G.layers = plan.map(z => ({ halls: 0, cards: z ? [...z.h, ...z.r, ...(z.g ? [z.g] : [])] : [] })); let n = 0;
  G.cross = L + '22';
  for (let k = 1; k < plan.length; k++) {
    const z = plan[k], end = z.r.filter(r => Object.keys(G.cards[L + r].doors).length < 2), mid = z.r.filter(r => !end.includes(r)), hall = shuf(z.h), room = shuf(mid), q = []; q.push(hall.shift()); while (hall.length || room.length) { if (room.length && (Math.random() < .55 || !hall.length)) q.push(room.shift()); else q.push(hall.shift()); } q.push(...shuf(end)); if (z.g) q.push(z.g);
    G.layers[k].cards = q.map(i => L + i); while (q.length) {
      const c = q.shift(); G.layers[k].cards = q.map(i => L + i); const tile = +c > 20 && +c < 30, src = L + c, id = tile && !['25', '26', '27', '29'].includes(c) ? src + '#' + (++n) : src; if (id !== src) G.cards[id] = { ...G.cards[src], id, src };
      const D = R.doors(G), open = D.filter(d => d.L === k && !d.to && d.key !== 'start'); let b = null; const now = G.placed.map(p => [p, R.dims(p)]);
      for (const d of open) for (const p of R.fits(G, id, d)) {
        G.placed.push({ id, L: k, ...p }); const E = R.doors(G); G.placed.pop(); const mine = E.filter(e => e.id === id); let bad = false, j = 0; for (const e of mine) for (const f of E) if (f.id !== id && f.x === e.x && f.y === e.y) { if (f.L !== e.L) bad = true; else j++; } if (bad) continue;
        G.placed.push({ id, L: k, ...p }); bad = E.some(e => { if (e.key === 'start' || E.some(f => f.id !== e.id && f.x === e.x && f.y === e.y)) return false; const o = [[0, -1], [1, 0], [0, 1], [-1, 0]][e.s], m = R.cardAt(G, e.x + (o[0] < 0 ? -1 : 0), e.y + (o[1] < 0 ? -1 : 0)); return m && m.id !== e.id; }); G.placed.pop(); if (bad) continue;        // a set map is built right (owner): no doorway ever opens onto a wall
        const free = E.filter(e => (e.L === k && q.length || e.L === k + 1 && c === z.g) && !e.to && e.key !== 'start').length; if ((q.length || c === z.g) && !free) continue;
        const [w, h] = R.dims(p), x0 = Math.min(p.x, ...now.map(([a]) => a.x)), y0 = Math.min(p.y, ...now.map(([a]) => a.y)), x1 = Math.max(p.x + w, ...now.map(([a, s]) => a.x + s[0])), y1 = Math.max(p.y + h, ...now.map(([a, s]) => a.y + s[1])); const v = j * 700 - (x1 - x0) * (y1 - y0) * .5 - Math.abs(x1 - x0 - y1 + y0) * 8 + free * 60 + Math.random() * 1300; if (!b || v > b.v) b = { v, p };
      }
      if (!b) return null; G.placed.push({ id, L: k, ...b.p }); G.state[id] = { guards: 0, floor: [], seen: true };
    }
  }
  return G;
}
function score(G) {
  const P = G.placed, W = Math.max(...P.map(p => p.x + R.dims(p)[0])) - Math.min(...P.map(p => p.x)), H = Math.max(...P.map(p => p.y + R.dims(p)[1])) - Math.min(...P.map(p => p.y)), D = R.doors(G), joins = D.filter(d => d.to).length / 2, loose = D.filter(d => !d.to && d.key !== 'start').length;
  if (joins < P.length - 1) return null; return { v: joins * 30 - loose * 16 - W * H / 70 - Math.abs(W - H) * 1.2, W, H, joins, loose, n: P.length };
}
const F = process.argv[4] || __dirname + '/../../rooms/maps.js'; let out = {}; try { out = only.length ? require(F) : {}; } catch (e) { out = {}; }
for (const [name, [L, plan]] of Object.entries(PLAN)) {
  if (only.length && !only.includes(name)) continue; let b = null, n = 0, t = Date.now(); while (Date.now() - t < secs * 1000) { let G; try { G = attempt(L, plan); } catch (e) { console.log(e); process.exit(1); } if (!G) continue; n++; const s = score(G); if (s && (!b || s.v > b.s.v)) b = { s, G }; }
  if (!b) throw 'no layout for ' + name; console.log(name, n, JSON.stringify(b.s)); out[name] = b.G.placed.map(p => [p.id.slice(1), p.x, p.y, p.r, p.L]);
}
fs.writeFileSync(F, '// The set maps: every hall and room in its place. [card, x, y, quarter turns, color: 1 yellow, 2 orange, 3 red, 4 purple]. Made by tools/rooms/maps.js.\nwindow.ROOM_MAPS = ' + JSON.stringify(out) + ';\nif (typeof module !== "undefined") module.exports = window.ROOM_MAPS;\n');
