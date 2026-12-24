// Homelancer Tabletop ship duel: two players, on the Solara board. Owner's rules of Dec 24, 2026, with first-pass numbers.
(function (root) {
'use strict';
const N = 10, MOVE = 2, RANGE = 5, MISSILES = 30;                                            // move and range from the rulebooks
const MARKS = [{ n: 'Mark One', mines: 10, boosts: 1, tubes: 2 }, { n: 'Mark Two', mines: 12, boosts: 2, tubes: 3 }, { n: 'Mark Three', mines: 14, boosts: 3, tubes: 4 }];
const cheb = (a, b) => Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)), key = (c, r) => c + ',' + r;
function terrain(places) {                                                                  // clouds and rocks hide you; the star is off limits
  const cover = new Set(), solid = new Set();
  for (const p of places) for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) {
    const d = Math.hypot(p.x - 1 - c - .5, p.y - 1 - r - .5), home = Math.floor(p.x - 1) === c && Math.floor(p.y - 1) === r;
    if ((p.cloud || p.rocks) && (home || d < p.r)) cover.add(key(c, r)); if (p.id === 'solara-star' && home) solid.add(key(c, r));
  }
  for (const k of solid) cover.delete(k); return { cover, solid };
}
const ship = (name, mark, c, r) => ({ name, mark, c, r, hull: 4, shield: 2, missiles: MISSILES, mines: MARKS[mark].mines, boosts: MARKS[mark].boosts, tubes: MARKS[mark].tubes, repair: 1, shieldfix: 1 });
const game = (map, a, b) => ({ map, s: [a, b], turn: 0, moved: false, acted: false, over: null });
const me = G => G.s[G.turn], foe = G => G.s[1 - G.turn];
function reach(G) {
  const u = me(G), f = foe(G), out = new Map(); if (G.moved || G.over !== null) return out;
  let edge = [[u.c, u.r]]; const seen = new Set([key(u.c, u.r)]);
  for (let d = 1; d <= MOVE; d++) { const nx = []; for (const [c, r] of edge) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const x = c + i, y = r + j, k = key(x, y); if (x < 0 || y < 0 || x >= N || y >= N || seen.has(k) || G.map.solid.has(k) || (f.c === x && f.r === y)) continue; seen.add(k); out.set(k, d); nx.push([x, y]); } edge = nx; }
  return out;
}
function move(G, k) { if (!reach(G).has(k)) return false; const u = me(G); [u.c, u.r] = k.split(',').map(Number); G.moved = true; return true; }
const need = (G, b) => G.map.cover.has(key(b.c, b.r)) ? 4 : 3;
const canFire = G => G.over === null && !G.acted && cheb(me(G), foe(G)) <= RANGE;
function fire(G, n) {                                                                        // n missiles, or n = 0 for the guns once the missiles are gone
  const u = me(G); if (!canFire(G) || (n ? n > Math.min(u.tubes, u.missiles) : u.missiles > 0)) return null;
  G.acted = G.moved = true; u.missiles -= n; return { n: n || 1, guns: !n, need: need(G, foe(G)) };
}
function drop(G, shot, m) { const b = foe(G); m = shot.guns ? 0 : Math.max(0, Math.min(m, b.mines, shot.n)); b.mines -= m; shot.mined = m; shot.left = shot.n - m; return shot; }
function land(shot, dice) { shot.dice = dice.slice(0, shot.left); shot.hits = shot.dice.filter(v => v >= shot.need).length; return shot; }
function finish(G, shot, boost) {
  const b = foe(G); shot.boosted = false; if (boost && b.boosts > 0 && shot.hits) { b.boosts--; shot.boosted = true; return shot; }
  shot.sh = Math.min(b.shield, shot.hits); b.shield -= shot.sh; shot.hu = Math.min(b.hull, shot.hits - shot.sh); b.hull -= shot.hu; if (b.hull <= 0) G.over = G.turn; return shot;
}
function kit(G, k) { const u = me(G), at = k === 'repair' ? 'hull' : 'shield', top = k === 'repair' ? 4 : 2; if (G.over !== null || G.acted || !u[k] || u[at] >= top) return false; u[k]--; u[at]++; G.acted = true; return true; }
function end(G) { G.turn = 1 - G.turn; G.moved = G.acted = false; }
// ---- the computer
function think(G) {
  const u = me(G), f = foe(G); if (G.acted) return { do: 'end' };
  if (!G.moved) {
    let best = null; for (const [k, d] of new Map([[key(u.c, u.r), 0], ...reach(G)])) { const [c, r] = k.split(',').map(Number), q = cheb({ c, r }, f), v = (q <= RANGE ? 10 : -q * 3) + (G.map.cover.has(k) ? 4 : 0) - d * .1 + (q === RANGE ? .5 : 0); if (!best || v > best.v) best = { v, k, d }; }
    if (best.d) return { do: 'move', k: best.k };
  }
  if (u.hull <= 1 && !u.shield && u.shieldfix) return { do: 'kit', k: 'shieldfix' }; if (u.hull <= 1 && u.repair) return { do: 'kit', k: 'repair' };
  return canFire(G) ? { do: 'fire', n: Math.min(u.tubes, u.missiles) } : { do: 'end' };
}
const guard = (G, shot) => { const b = foe(G); return shot.guns ? 0 : Math.min(b.mines, Math.max(0, shot.need === 4 ? shot.n - 1 : shot.n)); };
const dodge = (G, shot) => { const b = foe(G); return b.boosts > 0 && (shot.hits >= 2 || (shot.hits > 0 && b.shield + b.hull <= 3)); };
const api = { N, MOVE, RANGE, MISSILES, MARKS, terrain, ship, game, me, foe, reach, move, need, canFire, fire, drop, land, finish, kit, end, think, guard, dodge, cheb, key };
if (typeof module !== 'undefined') module.exports = api; else root.DUEL = api;
})(this);
