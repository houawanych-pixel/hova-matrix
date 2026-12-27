// Makes the set maps: one for each ship, facility and station. Every floor is its own map (owner, Dec 26, 2026), and every hall and room has its place.
// Floor 1 is green, then each color door is the stairs to the next floor: yellow 2, orange 3, red 4, purple 5. A small place has fewer floors.
// Stairs go one floor. An elevator only stops at some of the floors, and it needs the key card of the floor you ride to.
// node tools/rooms/maps.js <seconds a floor> [only these, by name] [file]   writes rooms/maps.js
global.window = global; const R = require('../../rooms/rules.js'), C = require('../../rooms/cards.js'), fs = require('fs'), secs = +process.argv[2] || 12, only = (process.argv[3] || '').split(',').filter(Boolean), FAR = R.FAR;
const pick = a => a[Math.floor(Math.random() * a.length)], shuf = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]), T = n => ['21', '23', '22', '21', '21', '23'].slice(0, n), CC = (L, i) => /^[A-Z]/.test(i) ? i : L + i;
// numbers are the cards: 15 armory, 16 safe, 17 boss, 18 to 20 the three targets, 25 26 27 29 the color doors, 30 the Bio Lab. Halls are 21 T, 22 cross, 23 straight
// Every floor but the last needs a guard, who has the key card for the next door. Guards: ship 03 04 05 09 14, facility 03 04 07 11, Bio Lab 30
const G4 = ['25', '26', '27', '29'], PLACE = (...F) => F.map((r, i) => ({ h: T(r[0] === 'big' ? (r = r.slice(1), 5) : r.length > 5 ? 4 : i ? 3 : 2), r, g: i < F.length - 1 ? G4[i] : null })), ST = (...F) => F.map((r, i) => ({ h: r.length > 3 ? ['22', '21', '21', '23'] : ['22', '21', '23'].slice(0, i ? 3 : 2), r }));
// Fewer halls (owner, Dec 27, 2026): rooms join straight to rooms, and a hall never leads to another hall. The Imperium ships first; the other places follow once the owner likes it. FEW finds the fewest halls that work: it tries none, then one, and so on
const LADDER = [[], ['21'], ['22'], ['22', '21'], ['22', '22'], ['22', '21', '21'], ['22', '22', '21'], ['22', '22', '22'], ['22', '22', '22', '21']], FEW = (...F) => F.map((r, i) => ({ r, g: i < F.length - 1 ? G4[i] : null, few: 1 }));
const PLAN = {
  ship: ['S', FEW(['04', '02'], ['09', '15', '12'], ['05', '16', '18', '08', '13'], ['14', '10', '19', '30', '07'], ['03', '17', '20', '11', '06'])],
  unity: ['U', PLACE(['05', '08'], ['03', '15', '12'], ['04', '16', '18', '02', '13'], ['09', '10', '19', '30', '11'], ['14', '17', '20', '07', '06'])],
  orion: ['O', PLACE(['05', '06'], ['14', '15', '12'], ['04', '16', '18', '07', '02'], ['09', '10', '19', '30', '08'], ['03', '17', '20', '13', '11'])],
  mine: ['F', PLACE(['03', '02'], ['04', '15', '12'], ['07', '16', '18', '19', '20', '05'])], dome: ['F', PLACE(['11', '02'], ['07', '15', '14'], ['03', '16', '18', '19', '20', '08'])],
  shaft: ['F', PLACE(['04', '06'], ['07', '15', '12'], ['03', '16', '05', '14'], ['11', '10', '30', '18', '19', '20', '08'])], shaft2: ['F', PLACE(['03', '05'], ['04', '15', '13'], ['07', '16', '02', '06'], ['11', '10', '30', '18', '19', '20', '08'])],
  cold: ['F', PLACE(['03', '02'], ['11', '15', '13'], ['04', '16', '08'], ['07', '10', '30', '09'], ['17', '18', '19', '20', '05', '06'])], relay: ['F', PLACE(['07', '09'], ['03', '15', '12'], ['04', '16', '06'], ['11', '10', '30', '14'], ['17', '18', '19', '20', '02', '08'])],
  // the capital city, Port Meridian (owner: five big, full floors). The city's own rooms are Unity's station rooms
  city: ['F', PLACE(['big', '11', '02', 'T11', 'T12', 'T10', '12'], ['big', '04', '15', 'T09', 'T03', 'T08', '14', '13'], ['big', '03', '16', '05', '06', 'T05', 'T06', '08'], ['big', '07', '30', '10', 'T07', 'T04', '09'], ['big', '17', '18', '19', 'T02'])],
  // the hidden carriers (owner, by voice, Dec 27, 2026: "the bases aren't bases, they're more like carrier ships"): parked inside the nebula clouds. Hangars first, bridge on top
  ...Object.fromEntries([['ship', 'S'], ['unity', 'U'], ['orion', 'O']].map(([d, L], i) => [d + '/carrier', [L, [FEW(['04', '08'], ['09', '15', '13'], ['05', '16', '06', '02'], ['14', '10', '30', '11'], ['03', '17', '07', '12']), PLACE(['04', '05'], ['14', '15', '06'], ['03', '16', '08', '13'], ['09', '10', '30', '02'], ['07', '17', '11', '12']), PLACE(['04', '06'], ['03', '15', '08'], ['14', '16', '05', '12'], ['09', '10', '30', '11'], ['07', '17', '02', '13'])][i]]])),
  // the smaller ships (owner: fewer floors than the capital ship). The three targets are all on the last floor
  'ship/frigate': ['S', FEW(['09', '12'], ['04', '15', '13', '16'], ['14', '18', '19', '20', '07'])], 'ship/destroyer': ['S', FEW(['14', '02'], ['05', '15', '12'], ['09', '16', '08'], ['03', '18', '19', '20', '10', '11'])], 'ship/cruiser': ['S', FEW(['04', '02', '13'], ['09', '15', '12', '07'], ['05', '16', '08', '11'], ['14', '30', '18', '19', '20', '10', '06'])],
  'unity/frigate': ['U', PLACE(['14', '13'], ['09', '15', '12'], ['05', '16', '18', '19', '20', '02'])], 'unity/destroyer': ['U', PLACE(['05', '08'], ['03', '15', '13'], ['14', '16', '07'], ['04', '18', '19', '20', '10', '02'])], 'unity/cruiser': ['U', PLACE(['09', '08', '12'], ['04', '15', '02', '11'], ['03', '16', '06', '13'], ['05', '30', '18', '19', '20', '10', '07'])],
  'orion/frigate': ['O', PLACE(['04', '12'], ['14', '15', '02'], ['09', '16', '18', '19', '20', '08'])], 'orion/destroyer': ['O', PLACE(['09', '06'], ['04', '15', '12'], ['03', '16', '11'], ['05', '18', '19', '20', '10', '07'])], 'orion/cruiser': ['O', PLACE(['05', '07', '13'], ['14', '15', '08', '12'], ['09', '16', '02', '06'], ['03', '30', '18', '19', '20', '10', '11'])],
  // the stations: no locks
  'liberty-hub': ['T', ST(['11', '12'], ['05', '06'], ['02', '03', '04'], ['09', '08'], ['07', '10'])], 'haven-station': ['T', ST(['12', '05'], ['02', '03', '04'], ['08', '07'])], // Veranthos. The Senate Station is the capital station, so it's huge: it borrows the city's halls as well
  'senate-station': ['T', ST(['11', '12', '10', 'F02', 'F12'], ['05', '06', 'F05', 'F06'], ['02', '03', '04', 'F09', 'F10'], ['09', '08', 'F13', 'F14'], ['07', 'F08'])], 'fleet-hq': ['T', ST(['12', '05'], ['02', '04', '06'], ['03', '10', '08'])], 'customs-station': ['T', ST(['11', '12'], ['03', '09'], ['08', '07'])], 'liberator-relay': ['L', ST(['12', '05'], ['03', '04'], ['09', '08'])],
  'liberator-freeport': ['L', ST(['12', '05'], ['06', '03', '04'], ['09', '08'], ['07', '10'])]
};
// which floors each elevator stops at, by how many floors there are
const RIDE = { 3: [[1, 3]], 4: [[1, 3], [2, 4]], 5: [[1, 3, 4], [2, 5]] }, RIDE_ST = { 3: [[1, 3]], 4: [[2, 4]], 5: [[1, 3, 5]] };
const deckOf = { T: 'station', L: 'freeport', S: 'ship', U: 'unity', O: 'orion', F: 'base' };
const wall = (G, E, all = R.doors(G)) => E.some(e => { if (e.key === 'start' || all.some(f => f.id !== e.id && f.x === e.x && f.y === e.y)) return false; const o = [[0, -1], [1, 0], [0, 1], [-1, 0]][e.s], m = R.cardAt(G, e.x + (o[0] < 0 ? -1 : 0), e.y + (o[1] < 0 ? -1 : 0)); return m && m.id !== e.id; });
const free = G => { const D = R.doors(G); return D.filter(d => !d.to && d.key === 'plain' && G.cards[d.id].kind !== 'gate' && !wall(G, [d], D)); };
function attempt(L, z, f, want, peace) {                                        // one floor. want: how many doorways it needs for stairs coming in and elevators
  const G = R.game(C, deckOf[L], peace ? 'visit' : 'capture', 0, Math.random, 1, peace ? [] : null); for (const c of C) if (!G.cards[c.id]) G.cards[c.id] = c; G.keys = ['Y', 'O', 'R', 'P']; G.fixed = false; G.bossDown = true; if (f) { G.placed = []; G.state = {}; } else G.placed[0].L = peace ? 1 : 0; const k = peace ? 1 : f; let n = f * 10;
  const end = z.r.filter(r => Object.keys(G.cards[CC(L, r)].doors).length < 2), hall = shuf(z.h), room = shuf(z.r.filter(r => !end.includes(r))), q = z.few && !hall.length ? [] : [hall.shift()]; while (hall.length || room.length) q.push(room.length && (Math.random() < .55 || !hall.length) ? room.shift() : hall.shift()); if (z.few) { q.length = 0; const h = shuf(z.h), r = shuf(z.r.filter(x => !end.includes(x))); while (h.length || r.length) { if (r.length && (h.length <= r.length || !q.length && Math.random() < .5 || +q[q.length - 1] > 20)) q.push(r.shift()); if (h.length) q.push(h.shift()); } } q.push(...shuf(end)); if (z.g) q.push(z.g);
  while (q.length) {
    const c = q.shift(); G.layers = [0, 1, 2, 3, 4, 5].map(i => ({ halls: 0, cards: i === k ? ['x'] : [] })); const tile = +c > 20 && +c < 25, src = CC(L, c), id = tile ? src + '#' + (++n) : src; if (id !== src) G.cards[id] = { ...G.cards[src], id, src };
    if (!G.placed.length) { G.placed.push({ id, L: k, x: 0, y: 0, r: 0, ...(tile || !z.few ? { t: 1 } : {}) }); G.state[id] = {}; continue; }
    let b = null; const now = G.placed.map(p => [p, R.dims(p)]);
    for (const d of R.doors(G).filter(d => !d.to && d.key === 'plain')) for (const p of R.fits(G, id, d)) {
      G.placed.push({ id, L: k, ...p }); const E = R.doors(G), bad = wall(G, z.few ? E.filter(e => e.key !== 'plain') : E) || E.some(e => e.id === id && KEY(e) && e.to && c === z.g), loose = free(G).length; G.placed.pop(); const shut = z.few ? E.filter(e => e.key === 'plain' && !e.to && wall(G, [e])).length : 0; if (bad || shut > 2 || z.few && tile_(G, id) && E.some(e => e.id === id && e.to && tile_(G, e.to)) || loose < (q.length ? Math.max(1, want) : want)) continue; const joins = E.filter(e => e.id === id && e.to).length;
      const [w, h] = R.dims(p), x0 = Math.min(p.x, ...now.map(([a]) => a.x)), y0 = Math.min(p.y, ...now.map(([a]) => a.y)), x1 = Math.max(p.x + w, ...now.map(([a, s]) => a.x + s[0])), y1 = Math.max(p.y + h, ...now.map(([a, s]) => a.y + s[1])), v = joins * 700 - (x1 - x0) * (y1 - y0) * .5 - Math.abs(x1 - x0 - y1 + y0) * 8 + loose * 60 + Math.random() * 1300; if (!b || v > b.v) b = { v, p };
    }
    if (!b) { STAT[q.length] = (STAT[q.length] || 0) + 1; return null; } G.placed.push({ id, L: k, ...b.p }); G.state[id] = { guards: 0, floor: [], seen: true };
  }
  return G;
}
const tile_ = (G, i) => G.cards[i].tile;
const STAT = {}, KEY = e => R.KEYS.includes(e.key);
function ends(G, want) {                                                        // where the stairs come in and the elevators stop: in the halls if we can, and well apart
  const D = free(G).map(d => ({ ...d, h: G.cards[d.id].tile ? 60 : G.cards[d.id].guard || G.cards[d.id].kind === 'start' ? -30 : 0 })); let b = null; const go = (S, i) => { if (S.length === want) { let v = S.reduce((a, d) => a + d.h, 0), m = 1e9; for (const a of S) for (const c of S) if (a !== c) { m = Math.min(m, Math.hypot(a.x - c.x, a.y - c.y)); if (a.id === c.id) v -= 25; } v += want > 1 ? Math.min(m, 40) * 2 : 0; if (!b || v > b.v) b = { v, S: [...S] }; return; } for (; i < D.length; i++) go([...S, D[i]], i + 1); }; go([], 0); return b;
}
function score(G, want) {
  const P = G.placed, W = Math.max(...P.map(p => p.x + R.dims(p)[0])) - Math.min(...P.map(p => p.x)), H = Math.max(...P.map(p => p.y + R.dims(p)[1])) - Math.min(...P.map(p => p.y)), D = R.doors(G), joins = D.filter(d => d.to).length / 2, e = ends(G, want); if (joins < P.length - 1 || !e) return null;
  return { v: joins * 30 - (free(G).length - want) * 16 - W * H / 40 - Math.max(0, H - W) * 1.5 - Math.max(0, W - 60) * 2 + e.v * .3, W, H, joins, walls: free(G).length - want, n: P.length, S: e.S };
}
const F = process.argv[4] || __dirname + '/../../rooms/maps.js'; let out = {}; try { out = only.length ? require(F) : {}; } catch (e) { out = {}; }
for (const [name, [L, floors]] of Object.entries(PLAN)) {
  if (only.length && !only.includes(name)) continue; const peace = 'TL'.includes(L), N = floors.length, ride = (peace ? RIDE_ST : RIDE)[N], p = [], stops = floors.map(() => []), up = [], down = [];
  floors.forEach((z, f) => {
    const need = [...(f ? ['in'] : []), ...(peace && f < N - 1 ? ['out'] : []), ...ride.map((r, i) => r.includes(f + 1) ? i : -1).filter(i => i >= 0)], want = need.length; let b = null, n = 0; for (const h of z.few ? LADDER : [z.h]) { z.h = h; const t = Date.now(); while (Date.now() - t < secs * 1000) { if (z.few && !b && Date.now() - t > secs * 500) break; const G = attempt(L, z, f, want, peace); if (!G) continue; n++; const s = score(G, want); if (s && (!b || s.v > b.s.v)) b = { s, G }; } if (b) break; }
    if (!b) throw 'no layout for ' + name + ' floor ' + (f + 1) + ', stuck with this many cards left: ' + JSON.stringify(STAT); console.log(name, f + 1, 'halls ' + z.h.length + ' of ' + b.G.placed.length + ' cards', n, JSON.stringify({ ...b.s, S: want })); const P = b.G.placed, cx = Math.round((Math.min(...P.map(q => q.x)) + Math.max(...P.map(q => q.x + R.dims(q)[0]))) / 8) * 4, cy = Math.round((Math.min(...P.map(q => q.y)) + Math.max(...P.map(q => q.y + R.dims(q)[1]))) / 8) * 4, at = d => [d.x - cx + f * FAR, d.y - cy];
    P.forEach(q => p.push([q.id[0] === L ? q.id.slice(1) : q.id, q.x - cx + f * FAR, q.y - cy, q.r, peace ? 1 : f])); need.forEach((k, i) => { const a = at(b.s.S[i]); if (k === 'in') down[f] = a; else if (k === 'out') up[f] = a; else stops[f][k] = a; }); if (z.g) up[f] = at(R.doors(b.G).find(d => KEY(d) && b.G.cards[d.id].kind === 'gate'));
  });
  const l = []; for (let f = 1; f < N; f++) l.push(['stairs', up[f - 1], down[f]]); ride.forEach((r, i) => l.push(['lift', ...r.map(f => stops[f - 1][i])])); out[name] = { p, l };
}
fs.writeFileSync(F, '// The set maps, floor by floor. p: every hall and room, [card, x, y, quarter turns, color: 0 green, 1 yellow, 2 orange, 3 red, 4 purple]; each floor is ' + FAR + ' squares further along x. l: the ways between floors, [stairs or lift, a doorway on each floor it goes to]. Made by tools/rooms/maps.js.\nwindow.ROOM_MAPS = ' + JSON.stringify(out) + ';\nif (typeof module !== "undefined") module.exports = window.ROOM_MAPS;\n');
