// Homelancer Tabletop, the chase: ship against ship, ship against mech. Owner's rules, by voice, Dec 24, 2026.
// Ships: two moves a turn, then drift two spaces ahead. They only fire in a 45 degree slice straight ahead, and turn 45 degrees at a time.
// Mechs: fire left, right and in front (a half circle), dash one space any way, turn any way, and drift one space the way they dashed. They can stand still and fire.
// You can fire before you move or after.
// Drift only happens in space. On the ground, or in the air of a planet, nothing drifts. A space is one inch: four quarter-inch squares.
(function (root) {
'use strict';
const D = typeof module !== 'undefined' ? require('./rules.js') : root.DUEL, H = D.H, N = 12, DIR = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
const KIND = { ship: { n: 'Ship', moves: 2, drift: 2, arc: 22.5, range: 4 }, mech: { n: 'Mech', moves: 1, drift: 1, arc: 90, range: 3, turn: 2 } };
const cheb = (a, b) => Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)), key = (c, r) => c + ',' + r;
function terrain(map) {                                                          // a space is a cloud, or the star, when half its squares are
  const cover = new Set(), solid = new Set(); for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) for (const [from, to] of [[map.cover, cover], [map.solid, solid]]) { let n = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (from.has(D.key(c * 4 + i, r * 4 + j))) n++; if (n > 6) to.add(key(c, r)); } return { cover, solid };
}
const craft = (name, kind, mark, c, r, f) => ({ ...D.ship(name, mark, c, r), kind, f, drift: null });
const game = (map, a, b, air) => ({ map, air: !!air, s: [a, b], turn: 0, moved: false, acted: false, over: null, round: 1 });
const me = G => G.s[G.turn], foe = G => G.s[1 - G.turn];
const open = (G, c, r, o) => c >= 0 && r >= 0 && c < N && r < N && !G.map.solid.has(key(c, r)) && !(o.c === c && o.r === r);
function sees(u, o) {                                                            // is it in range and inside the slice?
  const x = o.c - u.c, y = o.r - u.r, d = Math.max(Math.abs(x), Math.abs(y)); if (!d || d > KIND[u.kind].range) return false; const [a, b] = DIR[u.f], cos = (x * a + y * b) / Math.hypot(x, y) / Math.hypot(a, b); return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI <= KIND[u.kind].arc + .01;
}
function options(G, u = me(G), o = foe(G)) {                                     // everywhere this craft can end up, and which way it faces: c, r, f, and the drift it will have
  const out = new Map(), add = (c, r, f, d, n) => { const k = [c, r, f].join(); if (!out.has(k) || out.get(k).n > n) out.set(k, { c, r, f, d, n, k }); };
  if (u.kind === 'mech') { for (let j = -KIND.mech.turn; j <= KIND.mech.turn; j++) { const f = (u.f + j + 8) % 8; add(u.c, u.r, f, null, 0); DIR.forEach(([x, y], i) => { if (open(G, u.c + x, u.r + y, o)) add(u.c + x, u.r + y, f, i, 1); }); } return out; }
  let edge = [[u.c, u.r, u.f]]; add(u.c, u.r, u.f, u.f, 0);
  for (let n = 1; n <= KIND.ship.moves; n++) { const nx = []; for (const [c, r, f] of edge) for (const t of [0, -1, 1]) { const g = (f + t + 8) % 8, [x, y] = DIR[g]; if (t) { add(c, r, g, g, n); nx.push([c, r, g]); } if (open(G, c + x, r + y, o)) { add(c + x, r + y, g, g, n); nx.push([c + x, r + y, g]); } } edge = nx; }
  return out;
}
function drifts(G, u, o) {                                                       // the spaces it slides through when its turn ends
  const p = []; if (G.air || u.drift === null) return p; const [x, y] = DIR[u.drift]; let { c, r } = u; for (let i = 0; i < KIND[u.kind].drift; i++) { if (!open(G, c + x, r + y, o)) break; c += x; r += y; p.push([c, r]); } return p;
}
function move(G, k) { const o = options(G).get(k); if (!o || G.moved || G.over !== null) return false; const u = me(G); u.c = o.c; u.r = o.r; u.f = o.f; u.drift = o.d; G.moved = true; return true; }
const canFire = G => G.over === null && !G.acted && sees(me(G), foe(G));
function fire(G, n) {
  const u = me(G); if (!canFire(G) || (n ? n > Math.min(u.tubes, u.missiles) : u.missiles > 0)) return null; G.acted = true; u.missiles -= n; return { n: n || 1, guns: !n, cover: G.map.cover.has(key(foe(G).c, foe(G).r)) };
}
function end(G) { const u = me(G), p = drifts(G, u, foe(G)); if (p.length) [u.c, u.r] = p[p.length - 1]; G.turn = 1 - G.turn; if (!G.turn) G.round++; const w = me(G); w.drift = w.kind === 'ship' ? w.f : null; G.moved = G.acted = false; return p; }
const { drop, land, finish, kit, guard, dodge } = D;
// ---- the computer: line it up, and don't end up in front of them
function think(G) {
  const u = me(G), o = foe(G); if (canFire(G) && !(u.hull <= 22 && (u.repair || !u.shield && u.shieldfix))) return { do: 'fire', n: Math.min(u.tubes, u.missiles) };
  if (!G.moved) {
    let best = null; for (const p of options(G).values()) {
      const w = { ...u, c: p.c, r: p.r, f: p.f, drift: p.d }, hit = sees(w, o), q = drifts(G, w, o), e = q.length ? { ...w, c: q[q.length - 1][0], r: q[q.length - 1][1] } : w; let t = 0, a = 0;
      for (const z of options(G, o, e).values()) if (sees({ ...o, ...z }, e)) { t = 1; break; } for (const z of options(G, e, o).values()) if (sees({ ...e, ...z }, o)) { a = 1; break; }
      const v = (hit && !G.acted ? 12 : 0) - t * Math.max(0, 5 - G.round * .25) + a * 4 - Math.abs(cheb(e, o) - 2) * (.7 + G.round * .05) + (G.map.cover.has(key(e.c, e.r)) ? 2 : 0) - Math.min(0, Math.min(e.c, e.r, N - 1 - e.c, N - 1 - e.r) - 2) * -.8 + Math.random() * .6; if (!best || v > best.v) best = { v, k: p.k, n: p.n };
    }
    if (best.k !== [u.c, u.r, u.f].join()) return { do: 'move', k: best.k };
  }
  if (G.acted) return { do: 'end' };
  if (u.hull <= 22 && !u.shield && u.shieldfix) return { do: 'kit', k: 'shieldfix' }; if (u.hull <= 22 && u.repair) return { do: 'kit', k: 'repair' };
  return canFire(G) ? { do: 'fire', n: Math.min(u.tubes, u.missiles) } : { do: 'end' };
}
const api = { D, H, N, DIR, KIND, MARKS: D.MARKS, terrain, craft, game, me, foe, sees, options, drifts, move, canFire, fire, end, drop, land, finish, kit, guard, dodge, think, cheb, key };
if (typeof module !== 'undefined') module.exports = api; else root.CHASE = api;
})(this);
