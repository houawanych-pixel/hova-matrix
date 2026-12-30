// The big stories: start one, leave it, come back, or follow it to the end, like Final Fantasy chapters (owner, Dec 30, 2026; docs/STORY_NOTES_DEC30.md).
// The first one is his: Gongor, the baby kaiju, the growers and the Hive. The pay, the numbers and the wait before the Hive are a first pass.
(function (root) {
'use strict';
const d6 = G => 1 + Math.floor((G.rnd || Math.random)() * 6), HOME = 'ogden', LEVEL = 99, TRACK = [3, 3, 4], REST = 2, PAY = { cargo: 20000, beast: 100000, hive: 150000 };
const HIVE = { floors: 5, top: 6, charge: 3, near: 3 };                           // five floors down. If even one of them reaches the surface, it's lost (his)
const NAMES = ['The medicine run', 'Pick up the cargo', 'Bring it to Gongor', 'Track the beast', 'Track the beast', 'Track the beast', 'It’s eating Gongor’s place', 'The growers', 'It’s quiet. Too quiet', 'The Hive', 'Finished'];
const of = G => (G.saga = G.saga || {}).gongor || null, set = (G, o) => G.saga.gongor = { ...of(G), ...o };
const open = G => G.level >= LEVEL && !of(G);
// where the next part is, and whether you're there: { n, sys, ready, why }
function next(G) { const s = of(G); if (!s) return open(G) ? { n: 0, sys: HOME, dock: true, name: NAMES[0] } : null; if (s.n > 9) return null; const wait = s.n === 8 ? Math.max(0, s.at + REST - G.done) : 0; return { n: s.n, sys: s.n === 1 ? s.sys : HOME, name: NAMES[s.n], wait }; }
// can it go on right here, right now?
function here(G) { const q = next(G); if (!q || q.sys !== G.sys || G.foe || G.run || q.wait) return null; return q.dock ? G.st !== null ? q : null : G.st === null ? q : null; }
function begin(G, X) { const m = X.far(HOME), L = Object.keys(m).filter(k => m[k] >= 1 && m[k] <= 2 && !X.hostile(G, k) && !X.WORLDS[k] && !['Heart', 'Hidden', 'Void'].includes(X.S(k).f)); of(G); G.saga.gongor = { n: 1, sys: L[Math.floor((G.rnd || Math.random)() * L.length)] || 'vantara' }; return G.saga.gongor; }
const loaded = G => set(G, { n: 2 });
function delivered(G) { set(G, { n: 3 }); G.credits += PAY.cargo; return PAY.cargo; }
function track(G) { const s = of(G), e = { need: TRACK[s.n - 3], die: d6(G) }; e.hit = e.die >= e.need; if (e.hit) set(G, { n: s.n + 1 }); e.left = 6 - of(G).n; return e; }
const beaten = G => set(G, { n: 7 });
function won(G) { set(G, { n: 8, at: G.done }); G.credits += PAY.beast; return PAY.beast; }
// ---- the Hive. One thing a turn: set a charge, seal a tunnel, or fight what's on top of you. They dig up all the while
const hive = G => of(G) && of(G).hive;
function enter(G) { set(G, { n: 9, hive: { set: 0, up: 0, near: 1, turn: 0 } }); return hive(G); }
const leave = G => set(G, { n: 8, at: -REST, hive: null });
function need(G) { const h = hive(G); return Math.min(6, HIVE.charge + Math.max(0, h.near - 1)); }
function turn(G, how) {
  const h = hive(G); if (!h) return null; const e = { how, die: d6(G) }; h.turn++;
  if (how === 'charge') { e.need = need(G); e.hit = e.die >= e.need; if (e.hit) h.set++; } else if (how === 'seal') { e.need = 2; e.hit = e.die >= 2; if (e.hit) h.up = Math.max(0, h.up - 3); } else { e.need = 2; e.hit = e.die >= 2; if (e.hit) h.near = Math.max(0, h.near - (e.die > 4 ? 3 : 2)); }
  if (h.set >= HIVE.floors) { e.done = true; set(G, { n: 10, hive: null }); G.credits += e.got = PAY.hive; return e; }
  if (d6(G) > 2) h.near = Math.min(HIVE.near, h.near + 1); const c = d6(G); e.dug = c > 5 ? 2 : c > 2 ? 1 : 0; h.up += e.dug; if (h.up >= HIVE.top) { e.lost = true; set(G, { hive: { set: 0, up: 0, near: 1, turn: 0 } }); } return e;
}
const api = { of, open, next, here, begin, loaded, delivered, track, beaten, won, hive, enter, leave, need, turn, HIVE, NAMES, HOME, LEVEL, REST }; if (typeof module !== 'undefined') module.exports = api; else root.SAGA = api;
})(this);
