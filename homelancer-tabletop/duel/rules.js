// Homelancer Tabletop ship duel: two players, on the Solara board. Owner's rules of Dec 24, 2026, with first-pass numbers.
(function (root) {
'use strict';
const H = typeof module !== 'undefined' ? require('../bounty/rules.js') : root.HUNT;
const N = 48, Q = 4.8, RANGE = 12, MISSILES = 30;                                           // quarter-inch squares; Q of them to a lettered square
const MARKS = [{ n: 'Mark One', move: 8, mines: 10, boosts: 1, tubes: 2 }, { n: 'Mark Two', move: 12, mines: 12, boosts: 2, tubes: 3 }, { n: 'Mark Three', move: 16, mines: 14, boosts: Math.min(3, H.N.boosts), tubes: 4 }];
const cheb = (a, b) => Math.max(Math.abs(a.c - b.c), Math.abs(a.r - b.r)), key = (c, r) => c + ',' + r;
function terrain(places) {                                                                  // clouds and rocks hide you; the star is off limits
  const cover = new Set(), solid = new Set();
  for (const p of places) if (p.cloud || p.rocks || p.id.endsWith('-star')) for (let c = 0; c < N; c++) for (let r = 0; r < N; r++)
    if (Math.hypot((p.x - 1) * Q - c - .5, (p.y - 1) * Q - r - .5) < p.r * Q) (p.id.endsWith('-star') ? solid : cover).add(key(c, r));
  for (const k of solid) cover.delete(k); return { cover, solid };
}
const ship = (name, mark, c, r) => ({ name, mark, c, r, ...H.LIFE[mark], gun: { type: 'pulse', tier: mark }, missiles: MISSILES, mines: MARKS[mark].mines, boosts: MARKS[mark].boosts, tubes: MARKS[mark].tubes, repair: 1, shieldfix: 1 });
const game = (map, a, b) => ({ map, s: [a, b], turn: 0, moved: false, acted: false, over: null });
const me = G => G.s[G.turn], foe = G => G.s[1 - G.turn];
function flood(map, c0, r0, max, block) {                                                     // squares within max steps, any of eight ways
  const out = new Map(), seen = new Set([key(c0, r0)]); let edge = [[c0, r0]];
  for (let d = 1; d <= max && edge.length; d++) { const nx = []; for (const [c, r] of edge) for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const x = c + i, y = r + j, k = key(x, y); if (x < 0 || y < 0 || x >= N || y >= N || seen.has(k) || map.solid.has(k)) continue; seen.add(k); nx.push([x, y]); if (!block || !block(x, y)) out.set(k, d); } edge = nx; }
  return out;
}
function reach(G) { const u = me(G), f = foe(G); return G.moved || G.over !== null ? new Map() : flood(G.map, u.c, u.r, MARKS[u.mark].move, (x, y) => f.c === x && f.r === y); }
function move(G, k) { if (!reach(G).has(k)) return false; const u = me(G); [u.c, u.r] = k.split(',').map(Number); G.moved = true; return true; }
const hidden = (G, b) => G.map.cover.has(key(b.c, b.r));                                     // in a cloud or rocks: half damage
const canFire = G => G.over === null && !G.acted && cheb(me(G), foe(G)) <= RANGE;
function fire(G, n, big) {                                                                        // n missiles, or n = 0 for the guns once the missiles are gone
  const u = me(G); if (!canFire(G) || (n ? n > Math.min(u.tubes, u.missiles) : Math.min(u.tubes, u.missiles) > 0)) return null;
  if (big && !(u[big + 's'] > 0)) return null; G.acted = G.moved = true; u.missiles -= n; if (big) u[big + 's']--; return { n: n || 1, m: n, guns: !n && big !== 'super', big, cover: hidden(G, foe(G)) };
}
const inbound = shot => shot.guns ? 0 : Math.ceil(shot.m / H.N.mineStops) + (shot.big === 'super' ? 1 : 0);      // how many mines do any good
function drop(G, shot, m) {                                                                  // one mine destroys two missiles. The Super Missile is stopped first. Nothing stops a nuke but a boost
  const b = foe(G); m = Math.max(0, Math.min(m, b.mines, inbound(shot))); b.mines -= m; shot.mined = m; shot.stopped = shot.big === 'super' && m > 0; if (shot.stopped) m--; shot.left = Math.max(0, shot.m - m * H.N.mineStops); return shot;
}
function land(shot, d, gun) {                                                                // 3d6 for every missile that gets past the mines, plus the cannon
  shot.rolls = shot.guns ? [] : Array.from({ length: shot.left }, () => H.toss(d, H.SHOTS.regular)); shot.rolls.push(shot.cannon = H.toss(d, H.gunDice(gun))); shot.gun = gun.type; if (shot.big === 'super' && !shot.stopped) shot.rolls.push(shot.boom = H.toss(d, H.SHOTS.super)); const t = H.sum(shot.rolls.map(H.sum)); shot.dmg = shot.cover ? Math.ceil(t / 2) : t; return shot;
}
function finish(G, shot, boost) {
  const b = foe(G); shot.boosted = false; if (boost && b.boosts > 0 && shot.dmg) { b.boosts--; shot.boosted = true; return shot; }
  const half = v => shot.cover ? Math.ceil(v / 2) : v, top = H.full(b).hull, sh = b.shield, hl = b.hull, m = H.sum(shot.rolls.filter(r => r !== shot.cannon && r !== shot.boom).map(H.sum));
  H.strikes(b, half(H.sum(shot.cannon)), shot.gun); if (m) H.strikes(b, half(m), 'missile'); if (shot.boom) shot.bare = !b.shield, H.superHit(b, shot.cover ? top / 2 : top, half(H.sum(shot.boom)));   // the cannon first, then the missiles, then the big one
  if (shot.big === 'nuke') { if (b.shield > 0) b.shield = 0; else b.hull = 0; } shot.took = { shield: sh - b.shield, hull: hl - b.hull }; if (b.hull <= 0) G.over = G.turn; return shot;
}
function kit(G, k) { const u = me(G), at = k === 'repair' ? 'hull' : 'shield', top = H.LIFE[u.mark][at]; if (G.over !== null || G.acted || !u[k] || u[at] >= top) return false; u[k]--; u[at] = Math.min(top, u[at] + H.KIT); G.acted = true; return true; }
function end(G) { G.turn = 1 - G.turn; G.moved = G.acted = false; }
// ---- the computer
function think(G) {
  const u = me(G), f = foe(G); if (G.acted) return { do: 'end' };
  if (!G.moved) {
    let best = null; for (const [k, d] of new Map([[key(u.c, u.r), 0], ...reach(G)])) { const [c, r] = k.split(',').map(Number), q = cheb({ c, r }, f), v = (q <= RANGE ? 10 : -q * 3) + (G.map.cover.has(k) ? 4 : 0) - d * .1 + (q === RANGE ? .5 : 0); if (!best || v > best.v) best = { v, k, d }; }
    if (best.d) return { do: 'move', k: best.k };
  }
  if (u.hull <= 22 && !u.shield && u.shieldfix) return { do: 'kit', k: 'shieldfix' }; if (u.hull <= 22 && u.repair) return { do: 'kit', k: 'repair' };
  return canFire(G) ? { do: 'fire', n: Math.min(u.tubes, u.missiles) } : { do: 'end' };
}
const guard = (G, shot) => { const b = foe(G), n = inbound(shot); return Math.min(b.mines, Math.max(0, shot.cover && !shot.big ? n - 1 : n)); };
const dodge = (G, shot) => { const b = foe(G); return b.boosts > 0 && (shot.big === 'nuke' || shot.boom && b.shield < 20 || shot.dmg >= 16 || shot.dmg >= b.shield + b.hull); };
const api = { H, N, Q, RANGE, flood, MISSILES, MARKS, terrain, ship, game, me, foe, reach, move, hidden, canFire, fire, drop, land, inbound, finish, kit, end, think, guard, dodge, cheb, key };
if (typeof module !== 'undefined') module.exports = api; else root.DUEL = api;
})(this);
