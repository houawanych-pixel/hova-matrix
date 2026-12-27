// Homelancer Tabletop fight rules, from the owner's v6.1 mech rulebook, with the dice from his weapons catalog.
// One square is a quarter inch; one tile in the old rulebook is two squares here.
(function (root) {
'use strict';
const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];     // 8 facings, clockwise from up
const PARTS = { core: 'Core', left: 'Left arm', right: 'Right arm', legs: 'Legs' };
const GUNS = [                                                                           // by mark: catalog dice, count then sides
  { left: { name: 'Nexus Blue Shieldbreaker Mk I', dice: [2, 6], range: 8 }, right: { name: 'Nexus Yellow Balancer Mk I', dice: [2, 8], range: 8 }, core: { name: 'Missile', dice: [3, 6], range: 10 } },
  { left: { name: 'Nexus Blue Shieldbreaker Mk II', dice: [3, 6], range: 8 }, right: { name: 'Nexus Yellow Balancer Mk II', dice: [3, 8], range: 8 }, core: { name: 'Super Missile', dice: [4, 8], range: 10 } },
  { left: { name: 'Nexus Blue Shieldbreaker Mk III', dice: [4, 6], range: 8 }, right: { name: 'Nexus Yellow Balancer Mk III', dice: [4, 8], range: 8 }, core: { name: 'Super Missile', dice: [4, 8], range: 10 } }
];
const FRAMES = ['Scout', 'Assault', 'Heavy'], LIFE = [{ core: 40, left: 20, right: 20, legs: 20 }, { core: 60, left: 30, right: 30, legs: 30 }, { core: 80, left: 40, right: 40, legs: 40 }], SHIELD = [20, 30, 40], REGEN = 5, MOVE = 4, ACTIONS = 4;
const unit = (side, name, c, r, f, mark = 0) => ({ side, name, c, r, f, mark, hp: { ...LIFE[mark] }, shield: SHIELD[mark], acts: 0, primed: false, charges: 0, boosts: mark + 1 });
const toss = ([n, sides], d) => Array.from({ length: n }, () => d ? d(sides) : 1 + Math.floor(Math.random() * sides));
const words = ([n, sides]) => n + 'd' + sides, sum = a => a.reduce((x, y) => x + y, 0);
function game(deck, crates) {
  const G = { grid: deck.grid, open: new Set(), doors: new Set(), crates: new Set(crates.map(String)), lock: new Set(), units: [], turn: 0, over: null };
  for (const [a, b, c, e] of deck.doors) { G.doors.add([a, b, c, e].join()); G.doors.add([c, e, a, b].join()); }
  for (const i in deck.rooms) if (deck.rooms[i][2]) G.lock.add(+i);
  return G;
}
const room = (G, c, r) => (G.grid[r] || [])[c] ?? -1;
const canStep = (G, a, b, c, e) => { const i = room(G, a, b), j = room(G, c, e); return j >= 0 && !G.lock.has(j) && !G.crates.has(c + ',' + e) && (i === j || G.doors.has([a, b, c, e].join())); };
const seeStep = (G, a, b, c, e) => { const i = room(G, a, b), j = room(G, c, e); return i >= 0 && j >= 0 && (i === j || G.open.has([a, b, c, e].join())); };
const other = (G, u) => G.units.find(v => v !== u);
const stride = u => u.hp.legs > 0 ? MOVE : MOVE / 2;                                      // legs gone: half the distance
function reach(G, u, far) {                                                              // squares within `far` steps, with the way there
  const max = far ?? stride(u), foe = other(G, u), seen = new Map([[u.c + ',' + u.r, { d: 0, from: null }]]), q = [[u.c, u.r]];
  while (q.length) {
    const [c, r] = q.shift(), d = seen.get(c + ',' + r).d; if (d >= max) continue;
    for (const [x, y] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) {
      const k = x + ',' + y; if (seen.has(k) || !canStep(G, c, r, x, y) || (foe && foe.c === x && foe.r === y)) continue;
      seen.set(k, { d: d + 1, from: c + ',' + r }); q.push([x, y]);
    }
  }
  return seen;
}
const way = (seen, k) => { const p = []; while (k) { p.unshift(k.split(',').map(Number)); k = seen.get(k).from; } return p; };
// ---- the string: from the middle of your square to the target's square
function pull(G, x0, y0, x1, y1) {
  const t = [], dx = x1 - x0, dy = y1 - y0;
  for (let x = Math.ceil(Math.min(x0, x1)); x <= Math.max(x0, x1); x++) if (dx) t.push([(x - x0) / dx, 0, x]);
  for (let y = Math.ceil(Math.min(y0, y1)); y <= Math.max(y0, y1); y++) if (dy) t.push([(y - y0) / dy, 1, y]);
  t.sort((a, b) => a[0] - b[0]);
  let c = Math.floor(x0), r = Math.floor(y0); const cells = [];
  for (const [k, ax] of t) {
    if (k <= 0 || k >= 1) continue;
    const c2 = ax ? c : c + Math.sign(dx), r2 = ax ? r + Math.sign(dy) : r;
    if (!seeStep(G, c, r, c2, r2)) return { hit: [x0 + dx * k, y0 + dy * k], cells };
    c = c2; r = r2; cells.push(c + ',' + r);
  }
  return { hit: null, cells };
}
function string(G, a, b, back) {
  const x0 = a.c + .5, y0 = a.r + .5, spots = [[0, 0], [-.34, -.34], [.34, -.34], [-.34, .34], [.34, .34]]; let clear = 0, wall = null, crate = false, aim = null;
  for (const [i, j] of spots) {
    const x1 = b.c + .5 + i, y1 = b.r + .5 + j, n = Math.hypot(x1 - x0, y1 - y0) || 1, ox = -(y1 - y0) / n * 1e-3, oy = (x1 - x0) / n * 1e-3;
    let p = pull(G, x0 + ox, y0 + oy, x1 + ox, y1 + oy); if (p.hit) { const q = pull(G, x0 - ox, y0 - oy, x1 - ox, y1 - oy); if (!q.hit) p = q; }
    if (p.hit) { if (!i) wall = p.hit; wall = wall || p.hit; continue; }
    clear++; if (!aim) aim = [x1, y1];
    if (p.cells.some(k => G.crates.has(k) && k !== b.c + ',' + b.r)) crate = true;
  }
  if (!clear && !back) { const q = string(G, b, a, true); if (q.state !== 'blocked') return { ...q, state: 'cover', from: q.to, to: q.from }; }      // if they can reach you, you can reach them
  return { state: !clear ? 'blocked' : clear < 5 || crate ? 'cover' : 'clear', from: [x0, y0], to: aim || [b.c + .5, b.r + .5], wall: clear ? null : wall, dist: Math.hypot(b.c - a.c, b.r - a.r) };
}
function bearing(a, b) { const f = DIRS[a.f], t = Math.atan2(b.r - a.r, b.c - a.c) - Math.atan2(f[1], f[0]); return Math.round(Math.atan2(Math.sin(t), Math.cos(t)) * 180 / Math.PI * 10) / 10; }   // + is to the right
const inArc = (g, d) => g === 'core' ? Math.abs(d) <= 22.5 : g === 'right' ? d >= 0 && d <= 90 : d <= 0 && d >= -90;
function shot(G, a, b, g) {                                                              // can this gun hit, and what would an average roll do
  if (a.hp[g] <= 0) return { ok: false, why: 'Destroyed' };
  const s = string(G, a, b), w = GUNS[a.mark][g];
  if (s.state === 'blocked') return { ok: false, why: 'A wall blocks the string', s };
  if (s.dist > w.range) return { ok: false, why: 'Out of range', s };
  if (!inArc(g, bearing(a, b))) return { ok: false, why: 'Outside its arc, turn first', s };
  const half = s.state === 'cover', avg = w.dice[0] * (w.dice[1] + 1) / 2 / (half ? 2 : 1), sh = Math.min(b.shield, avg);
  return { ok: true, s, dice: w.dice, half, shield: sh, hull: avg - sh };
}
function begin(G, i) { G.turn = i; const u = G.units[i]; u.shield = Math.min(SHIELD[u.mark], u.shield + REGEN); u.acts = ACTIONS; u.primed = false; u.charges = 0; return u; }
function end(G) { const u = G.units[G.turn]; u.charges = u.acts; u.acts = 0; u.primed = false; return begin(G, 1 - G.turn); }
function move(G, u, k) {
  const seen = reach(G, u); if (!seen.has(k) || !seen.get(k).d || u.acts < 1) return null; const p = way(seen, k);
  for (let i = 1; i < p.length; i++) { const e = [...p[i - 1], ...p[i]].join(); if (G.doors.has(e)) { G.open.add(e); G.open.add([...p[i], ...p[i - 1]].join()); } }
  [u.c, u.r] = p[p.length - 1]; u.acts--; u.primed = true; return p;
}
function turn(u, by) { if (u.acts < 1) return false; u.f = (u.f + by + 8) % 8; u.acts--; u.primed = true; return true; }
function hurt(G, a, b, g, part, d) {                                                     // roll it; the shield soaks first and the rest goes to the part
  const s = shot(G, a, b, g); if (!s.ok) return null;
  const rolled = toss(s.dice, d), total = Math.ceil(sum(rolled) * (s.half ? .5 : 1)), shield = Math.min(b.shield, total), hull = total - shield;
  b.shield -= shield; const was = b.hp[part]; b.hp[part] = Math.max(0, was - hull);
  const broke = was > 0 && b.hp[part] === 0; if (b.hp.core <= 0) G.over = a.side; return { ...s, rolled, total, shield, hull, broke, part };
}
const pickPart = b => { const live = ['core', 'right', 'left', 'legs'].filter(p => b.hp[p] > 0); return b.hp.core <= LIFE[b.mark].core / 3 ? 'core' : b.hp.right > 0 && b.hp.right <= b.hp.core ? 'right' : live[0]; };
const guns = (G, a, b) => ['core', 'right', 'left'].map(g => ({ g, ...shot(G, a, b, g) })).filter(s => s.ok).map(s => ({ ...s, v: s.shield + s.hull * 1.6 })).sort((x, y) => y.v - x.v);
function think(G) {                                                                      // the computer's next action; it saves one to react once its shield is low
  const u = G.units[G.turn], foe = other(G, u); if (u.acts < 1) return { do: 'end' };
  const now = guns(G, u, foe);
  if (u.acts === 1 && u.shield < SHIELD[u.mark] / 3 && u.boosts > 0) return { do: 'end' };
  if (now.length && u.primed) return { do: 'fire', g: now[0].g, part: pickPart(foe) };
  if (u.acts <= 1) return { do: 'end' };
  const seen = reach(G, u); let best = null;
  for (const [k, n] of seen) {
    if (!n.d) continue; const [c, r] = k.split(',').map(Number), me = { ...u, c, r }, sh = guns(G, me, foe); if (!sh.length) continue;
    const v = sh[0].v + (string(G, foe, me).state === 'cover' ? 3 : 0) - n.d * .15; if (!best || v > best.v) best = { v, k };
  }
  let spin = null; for (const by of [1, -1, 2, -2]) { const sh = guns(G, { ...u, f: (u.f + by + 8) % 8 }, foe); if (sh.length && (!spin || sh[0].v > spin.v)) spin = { v: sh[0].v, by }; }
  if (best && (!spin || best.v >= spin.v)) return { do: 'move', k: best.k };
  if (spin) return { do: 'turn', by: spin.by };
  const all = reach(G, { ...foe }, 200), d = k => all.get(k) ? all.get(k).d : 999; let near = null;     // no shot yet: close in
  for (const [k, n] of seen) { if (!n.d) continue; const v = d(k); if (!near || v < near.v) near = { v, k }; }
  const want = bearing(u, foe); if (string(G, u, foe).state !== 'blocked' && Math.abs(want) > 90) return { do: 'turn', by: want > 0 ? 2 : -2 };
  return near && near.v < d(u.c + ',' + u.r) + 1 ? { do: 'move', k: near.k } : { do: 'turn', by: want > 0 ? 1 : -1 };
}
const answer = (G, me, foe, s) => {                                                      // the computer's reaction to a shot
  if (me.charges < 1) return { do: 'take' };
  if (me.boosts > 0 && s.shield + s.hull * 1.6 >= sum(Object.values(LIFE[me.mark])) * .09) return { do: 'boost' };
  const g = guns(G, me, foe); return g.length ? { do: 'fire', g: g[0].g, part: pickPart(foe) } : { do: 'take' };
};
const api = { DIRS, PARTS, GUNS, LIFE, FRAMES, SHIELD, ACTIONS, words, sum, unit, game, room, reach, way, string, bearing, inArc, shot, begin, end, move, turn, hurt, think, answer, guns, other, stride };
if (typeof module !== 'undefined') module.exports = api; else root.RULES = api;
})(this);
