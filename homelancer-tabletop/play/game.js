// Homelancer Tabletop, the Solara test game. Ship fights come from ../bounty/rules.js, ship against ship from ../duel/rules.js, boarding from ../rooms/rules.js.
(function (root) {
'use strict';
const node = typeof module !== 'undefined', H = node ? require('../bounty/rules.js') : root.HUNT, D = node ? require('../duel/rules.js') : root.DUEL, R = node ? require('../rooms/rules.js') : root.ROOMS, CARDS = node ? require('../rooms/cards.js') : root.ROOM_CARDS, MAPS = node ? require('../rooms/maps.js') : root.ROOM_MAPS;
const LANE = 3, SHOP = { missile: 500, mine: 750, super: 1500, nuke: 5000, kit: 1000 }, FIX = 50, UPGRADE = [0, 7000, 12000], LEVEL = [4, 8, 12];   // missiles and mines come ten at a time
const UNITY = ['liberty-hub', 'haven-station'], DOCKS = [...UNITY, 'liberator-freeport', 'new-terra'];
// the owner's mission board (six-sided die), and the Solara destinations card
const BOARD = {
  lane: { n: 'Escort and interception', rows: [['Escort supplies', 0, 700], ['Intercept supplies', 0, 1000], ['Escort valuables', 1, 4000], ['Intercept valuables', 1, 5000], ['Escort military cargo', 2, 10000], ['Intercept military cargo', 2, 12000]] },
  bounty: { n: 'Bounty hunting', rows: [['vexa', 0, 2000], ['vexa', 0, 4000], ['garrik', 1, 8000], ['garrik', 1, 15000], ['nyx', 2, 25000], ['kraeg', 3, 50000]] },
  board: { n: 'Boarding operations', rows: R.BOARD }
};
// The three big bosses (owner, by voice, Dec 25, 2026): the leaders of the Imperium, Unity and Orion. They aren't out flying: two are on their own capital ships and one is down in a planet facility. Catch all three yourself and you win; one or two still pay big, in credits and points.
const BIG = { kraeg: { n: 'Lord Kraeg', f: 'Imperium', deck: 'ship', img: 'kraeg' }, rynn: { n: 'Admiral Rynn', f: 'Orion', deck: 'orion', img: 'caleb-rynn' }, voss: { n: 'Commander Voss', f: 'Unity', deck: 'base-unity', img: 'elara-voss' } }, BIGPAY = 50000, POINTS = 10;   // first pass: a big boss is 10 points, a mission 1 to 3
const free3 = G => Object.keys(BIG).filter(k => !G.big[k] && !G.P.some(p => p.job && p.job.id === k || p.hold.some(j => j.id === k)));
const LANES = [['liberty-hub', 'new-terra'], ['liberty-hub', 'liberator-freeport'], ['liberty-hub', 'haven-station'], ['liberator-freeport', 'new-terra'], ['haven-station', 'liberator-freeport'], ['liberty-hub', 'gate-veranthos']], SECTORS = ['violet-reach', 'frost-veil', 'lantern-cloud', 'outer-drift', 'solara-belt', 'warp-gate'];
const near = (p, q) => D.cheb(p, q) <= 1;
function world(S) {
  const map = D.terrain(S.places), pos = {}, lane = new Set(); S.places.forEach(p => { pos[p.id] = { c: Math.floor((p.x - 1) * D.Q), r: Math.floor((p.y - 1) * D.Q), n: p.n }; });
  for (const [a, b] of S.lanes) { const p = pos[a], q = pos[b], n = Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)); for (let i = 0; i <= n; i++) lane.add(D.key(Math.round(p.c + (q.c - p.c) * i / n), Math.round(p.r + (q.r - p.r) * i / n))); }
  const rocks = new Set(); for (const p of S.places) if (p.rocks) for (let c = 0; c < D.N; c++) for (let r = 0; r < D.N; r++) if (Math.hypot((p.x - 1) * D.Q - c - .5, (p.y - 1) * D.Q - r - .5) < p.r * D.Q) rocks.add(D.key(c, r));   // asteroids slow you down (owner)
  const cloud = new Set([...map.cover].filter(k => !rocks.has(k)));
  const line = (p, q) => { const n = Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)); return Array.from({ length: n + 1 }, (_, i) => ({ c: Math.round(p.c + (q.c - p.c) * i / n), r: Math.round(p.r + (q.r - p.r) * i / n) })); };
  const route = (a, b) => { const from = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x === b) break; for (const [m, n] of S.lanes) for (const [u, v] of [[m, n], [n, m]]) if (u === x && !(v in from)) { from[v] = x; q.push(v); } } if (!(b in from)) return line(pos[a], pos[b]); const ids = []; for (let x = b; x; x = from[x]) ids.unshift(x); return ids.slice(1).flatMap((x, i) => line(pos[ids[i]], pos[x])); };
  const stops = S.places.filter(p => p.p <= 4 && p.g !== 3 && p.id !== 'solara-star').map(p => p.id); return { map, pos, lane, route, rocks, cloud, line, stops };
}
function fresh(p) { Object.assign(p, { ...H.LIFE[p.mark], supers: 0, missiles: 30, mines: D.MARKS[p.mark].mines, boosts: D.MARKS[p.mark].boosts, tubes: D.MARKS[p.mark].tubes, repair: 1, shieldfix: 1, nukes: 0 }); }
const pilot = (W, name, human) => { const p = { name, human, rank: 0, mark: 0, level: 4, credits: 0, points: 0, gun: { type: 'pulse', tier: 0 }, c: W.pos['liberty-hub'].c, r: W.pos['liberty-hub'].r, job: null, leg: null, at: 0, stage: 0, left: 10, rolls: 0, used: 0, done: null, hold: [], run: null }; fresh(p); return p; };
function game(W, list, random) { const G = { W, random: !!random, P: list.map(([n, h]) => pilot(W, n, h)), turn: 0, over: null, round: 1, big: { kraeg: null, rynn: null, voss: null } }; begin(G); return G; }
const me = G => G.P[G.turn];
const dock = (G, p) => DOCKS.find(d => near(p, G.W.pos[d])) || null;
const legs = p => p.job ? p.job.legs : [], leg = p => legs(p)[p.at] || null;
function home(G, p) { return UNITY.map(d => G.W.pos[d]).sort((a, b) => D.cheb(p, a) - D.cheb(p, b))[0]; }
const goal = (G, p) => (shielded(p) && !p.nukes ? DOCKS.map(d => G.W.pos[d]).sort((a, b) => D.cheb(p, a) - D.cheb(p, b)).map(q => ({ ...q, t: 'Buy a nuke' }))[0] : leg(p)) || (p.hold.length ? home(G, p) : null);                       // the place to fly to now
const way = G => { const p = me(G); return goal(G, p) || (p.rolled || UNITY.includes(dock(G, p)) ? null : home(G, p)); };   // or back to a Unity station for a mission
const waiting = (G, p) => { const l = leg(p); return !!l && l.waves > 0 && near(p, l); };
// Everyday missions are one roll (owner, Dec 25, 2026): take it, fly to the waypoint, roll for success when you get there, come back, get paid, repeat.
// Ships and facilities are the dungeons. Lord Kraeg is one too: board his capital ship, beat him, bring him in (owner). A miss costs 20 life, and you can roll again next turn.
const quick = p => !!p.job && p.job.kind !== 'board', MISS = 20, PLUS = { super: 1, nuke: 2 };
const need = p => { const g = p.job.rank - p.rank; return g > 2 ? 0 : Math.max(2, 4 + g); };
function attempt(G, d, x) {
  const p = me(G); if (!p.fight || p.acted || !quick(p) || x && !(p[x + 's'] > 0)) return null; if (x) p[x + 's']--; const e = { die: d(6), plus: PLUS[x] || 0, need: need(p) }; e.hit = e.die + e.plus >= e.need; p.acted = true; p.fight = false; p.rolls = 0;
  if (e.hit) { e.part = p.job.kind === 'escort'; step(p, e); } else { e.lost = MISS; const a = Math.min(p.shield, MISS); p.shield -= a; p.hull = Math.max(0, p.hull - MISS + a); if (!p.hull) { lost(G, p); e.lostShip = true; } } return e;
}
function mend(p) { Object.assign(p, H.LIFE[p.mark]); p.boosts = D.MARKS[p.mark].boosts; }
const dent = p => H.LIFE[p.mark].shield + H.LIFE[p.mark].hull - p.shield - p.hull;           // docking doesn't heal you any more: a repair costs 50 a point (owner: it was pointless to fight a pilot who flies home and heals for nothing)
// Boarding: each pilot has their own rooms on the table (p.run) and plays one boarding turn on each of their turns. Everyone else carries on where they are.
function begin(G) { const p = me(G); p.flown = p.acted = p.rolled = 0; if (p.run) { R.end(p.run); return; } if (p.foe) return; arrive(G, p); if (dock(G, p)) p.boosts = D.MARKS[p.mark].boosts; }
function arrive(G, p) {                                                                      // at the waypoint: you're aboard, or it's time to roll
  if (waiting(G, p) && leg(p).kind === 'board') { const j = p.job; p.nuked = false; if (shielded(p)) { if (!p.nukes) { p.fight = false; return; } p.nukes--; p.nuked = true; } p.run = R.game(CARDS, j.deck, j.id, Math.max(0, j.rank - p.rank), Math.random, Math.min(2, j.rank), G.random ? null : R.setmap(MAPS, j.deck, j.rank)); p.run.pay = j.pay; p.fight = false; p.rolls = 0; return; } p.fight = waiting(G, p); p.rolls = p.fight ? quick(p) ? 1 : H.ROLLS : 0;
}
function boarded(G) {                                                                        // out of the ship, or down
  const p = me(G), r = p.run; if (!r || !r.over) return null; const e = {}; p.flown = p.acted = true; if (r.over === 'lost') { lost(G, p); p.flown = p.acted = true; e.lostShip = true; return e; }
  p.credits += r.credits; p.run = null; step(p, e); return hand(G, p, e);
}
function end(G) { if (G.over !== null) return; G.turn = (G.turn + 1) % G.P.length; if (!G.turn) G.round++; begin(G); }
// Trade lanes slide you along. In the digital game you fly free at about 3,000 m/s and ride a lane at 10,000, so three lane squares count as one.
const step3 = (W, k, q) => W.lane.has(k) && W.lane.has(q) ? 1 : LANE;                           // in thirds of a square: a lane is quick
function ways(W, c0, r0, max, f = step3) {                                                              // cheapest way to every square, counted in thirds of a square
  const N = D.N, at = new Map([[D.key(c0, r0), { d: 0, from: null }]]), rows = [[[c0, r0]]];
  for (let d = 0; d < rows.length; d++) for (const [c, r] of rows[d] || []) {
    const k = D.key(c, r); if (at.get(k).d !== d) continue; const on = W.lane.has(k);
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const x = c + i, y = r + j, q = D.key(x, y), n = d + f(W, k, q); if ((!i && !j) || x < 0 || y < 0 || x >= N || y >= N || W.map.solid.has(q) || n > max || (at.has(q) && at.get(q).d <= n)) continue; at.set(q, { d: n, from: k }); (rows[n] = rows[n] || []).push([x, y]); }
  }
  return at;
}
const free = (G, p) => G.over === null && !p.flown && !p.fight && !p.acted && !p.run && !p.foe;
function reach(G) { const p = me(G), out = new Map(); if (!free(G, p)) return out; for (const [k, v] of ways(G.W, p.c, p.r, D.MARKS[p.mark].move * LANE)) if (v.d) out.set(k, Math.ceil(v.d / LANE)); return out; }
const cells = k => { const [c, r] = k.split(',').map(Number); return { c, r }; }, cost = (W, o) => o.slice(1).reduce((n, q, i) => n + (W.map.solid.has(q) ? 999 : step3(W, o[i], q)), 0), ray = (W, a, b) => W.line(cells(a), cells(b)).map(q => D.key(q.c, q.r));
function path(G, k) {                                                                        // the squares it passes, first to last. Straight there if you can make it, no zigzags
  const W = G.W, p = me(G), max = D.MARKS[p.mark].move * LANE, at = ways(W, p.c, p.r, max), o = []; if (!at.has(k)) return o; const a = D.key(p.c, p.r), direct = ray(W, a, k); if (cost(W, direct) <= max) return direct;
  for (let q = k; q; q = at.get(q).from) o.unshift(q); const out = [o[0]], put = l => out.push(...l.slice(1)), pull = l => { if (l.length < 3) { put(l); return; } const s = ray(W, l[0], l[l.length - 1]); if (cost(W, s) <= cost(W, l)) put(s); else { const m = l.length >> 1; pull(l.slice(0, m + 1)); pull(l.slice(m)); } };
  for (let i = 0; i < o.length - 1;) { const on = j => W.lane.has(o[j]) && W.lane.has(o[j + 1]), v = on(i); let j = i + 1; while (j < o.length - 1 && on(j) === v) j++; if (v) put(o.slice(i, j + 1)); else pull(o.slice(i, j + 1)); i = j; } return out;
}
function track(G, o) {                                                                       // the same flight as a few straight lines, for the map
  const W = G.W, turns = new Set(Object.values(W.pos).map(q => D.key(q.c, q.r))), n = o.length - 1, dir = i => { const a = cells(o[i]), b = cells(o[i + 1]); return (b.c - a.c) + ',' + (b.r - a.r); }, on = i => W.lane.has(o[i]) && W.lane.has(o[i + 1]); if (n < 2) return o; const out = [o[0]]; let s = 0;
  for (let i = 1; i < n; i++) if (on(i) !== on(i - 1) || on(i) && turns.has(o[i])) { out.push(o[i]); s = i; } else if (!on(i) && ray(W, o[s], o[i + 1]).some((q, j) => { const a = cells(q), b = cells(o[s + j] || q); return D.cheb(a, b) > 1; })) { out.push(o[i]); s = i; } out.push(o[n]); return out;
}
// Flying somewhere far, two ways (owner, Dec 25, 2026): straight through, which is quick if nothing happens, or around the clouds and rocks, which takes longer.
const risky = (W, q) => !W.lane.has(q) && (W.cloud.has(q) || W.rocks.has(q)), wary = (W, k, q) => step3(W, k, q) + (risky(W, q) ? 60 : 0), sum3 = (W, o, f) => o.slice(1).reduce((n, q, i) => n + (W.map.solid.has(q) ? 999 : f(W, o[i], q)), 0);
const field = (G, t, avoid) => { const id = (avoid ? 'a' : 'd') + t.c + ',' + t.r; return G.W[id] || (G.W[id] = ways(G.W, t.c, t.r, 9999, avoid ? wary : step3)); };
function smooth(W, o, f) {
  const out = [o[0]], put = l => out.push(...l.slice(1)), pull = l => { if (l.length < 3) { put(l); return; } const s = ray(W, l[0], l[l.length - 1]); if (sum3(W, s, f) <= sum3(W, l, f)) put(s); else { const m = l.length >> 1; pull(l.slice(0, m + 1)); pull(l.slice(m)); } };
  for (let i = 0; i < o.length - 1;) { const on = j => W.lane.has(o[j]) && W.lane.has(o[j + 1]), v = on(i); let j = i + 1; while (j < o.length - 1 && on(j) === v) j++; if (v) put(o.slice(i, j + 1)); else pull(o.slice(i, j + 1)); i = j; } return out;
}
// Going through clouds or rocks, roll 1D6 (owner): 1 or 2 you're clear, 3 or 4 asteroids slow you down and cost you the turn, 5 or 6 pirates. Once through the trouble, you get the rest of the way.
// In open space only a 6 is trouble: pirates. Trade lanes and going around are safe.
const ZONE = { lane: { n: 'trade lane', on: 0 }, open: { n: 'open space', on: 1 }, rocks: { n: 'asteroids', on: 4 }, nebula: { n: 'nebula', on: 4 } }, trouble = (z, n) => z === 'lane' ? null : z === 'open' ? n === 6 ? 'pirates' : null : n < 3 ? null : n < 5 ? 'rocks' : 'pirates';
function zone(W, o) { const q = o.slice(1).filter(k => !W.lane.has(k)); return q.some(k => W.cloud.has(k)) ? 'nebula' : q.some(k => W.rocks.has(k)) ? 'rocks' : q.length > 2 ? 'open' : 'lane'; }
function course(G, t, avoid) {                                                              // the whole way there, how many turns it takes, and how far you get now
  const W = G.W, p = me(G), max = D.MARKS[p.mark].move * LANE, f = avoid ? wary : step3, at = field(G, t, avoid), k = D.key(p.c, p.r); if (D.cheb(p, t) <= 1 || !at.has(k)) return null;
  let o = []; for (let q = k; q; q = at.get(q).from) { o.push(q); if (D.cheb(cells(q), t) <= 1) break; } const end = o[o.length - 1], len = l => Math.ceil(sum3(W, l, step3) / max); if (!avoid) { const s = ray(W, k, end); if (len(s) <= len(o)) o = s; } o = smooth(W, o, f);
  let n = 0, i = 1; while (i < o.length && n + step3(W, o[i - 1], o[i]) <= max) { n += step3(W, o[i - 1], o[i]); i++; } const now = o.slice(0, i); return { cells: now, k: now[now.length - 1], turns: len(o), zone: zone(W, now), all: zone(W, o), avoid };
}
function routes(G, t) {                                                                       // both ways. Around always takes longer: that's the price of being safe
  const thru = course(G, t), W = G.W; if (!thru) return { thru: null, around: null }; const bad = ['nebula', 'rocks'].includes(thru.all) && !me(G).clear; if (!bad) return { thru, around: null };
  const a = course(G, t, true); if (['nebula', 'rocks'].includes(a.all)) return { thru, around: null };          // it's in there: no way around
  if (a.turns <= thru.turns) { a.turns = thru.turns + 1; const all = sum3(W, a.cells, step3) , cap = Math.max(LANE, Math.floor(all * (a.turns - 1) / a.turns)); let n = 0, i = 1; while (i < a.cells.length && n + step3(W, a.cells[i - 1], a.cells[i]) <= cap) { n += step3(W, a.cells[i - 1], a.cells[i]); i++; } if (i > 1) { a.cells = a.cells.slice(0, i); a.k = a.cells[i - 1]; } }
  return { thru, around: a };
}
function fly(G, k, way, safe, d = n => 1 + Math.floor(Math.random() * n)) {                  // way: the squares from course(), or nothing for a short hop
  const p = me(G); if (!free(G, p)) return null; const W = G.W, o = way || (reach(G).has(k) ? path(G, k) : []); if (o.length < 2) return null; const e = {}, l = leg(p), z = safe || p.clear || risky(W, o[0]) ? 'lane' : zone(W, o), spot = q => l && near(cells(q), l) || DOCKS.some(x => near(cells(q), W.pos[x])); p.flown = true; p.clear = false;
  if (z !== 'lane') {
    e.die = d(6); const t = trouble(z, e.die); if (t) { const bad = o.slice(1).filter(q => !spot(q) && !W.lane.has(q) && (z === 'open' || risky(W, q))), q = bad[bad.length >> 1]; if (q) {
      [p.c, p.r] = q.split(',').map(Number); p.clear = true; e.at = q; e.cells = o.slice(0, o.indexOf(q) + 1); e.foe = t; if (t === 'pirates') p.foe = { left: H.WAVE, z }; return e; } }
  }
  e.cells = o; e.at = o[o.length - 1]; [p.c, p.r] = e.at.split(',').map(Number); e.dock = dock(G, p);
  if (e.dock) p.boosts = D.MARKS[p.mark].boosts; if (p.course && near(p, W.pos[p.course])) p.course = null; while (leg(p) && !leg(p).waves && near(p, leg(p))) step(p, e); hand(G, p, e); if (waiting(G, p)) { e.found = true; arrive(G, p); } return e;
}
const LOOT = 500, HURT = 10, SHOOT = 4;
function face(G, d, how) {                                                                   // a pirate wave, ten ships: roll twice, each hit takes out half. Two hits and you win; one hit counts next turn (owner)
  const p = me(G), f = p.foe; if (!f || p.acted) return null; if (how === 'boost') { if (p.boosts < 1) return null; p.boosts--; p.foe = null; return { boost: true, foe: f }; }
  const e = { dice: [], foe: f, lost: 0 }; p.acted = true; for (let i = 0; i < 2 && f.left > 0; i++) { const n = d(6); e.dice.push(n); if (n >= SHOOT) f.left -= H.HIT; else e.lost += HURT; }
  const a = Math.min(p.shield, e.lost); p.shield -= a; p.hull = Math.max(0, p.hull - e.lost + a); e.left = f.left; if (!p.hull) { lost(G, p); e.lostShip = true; } else if (f.left <= 0) { p.foe = null; e.win = true; e.loot = LOOT; p.credits += LOOT; } return e;
}
function step(p, e) {                                                                        // this part of the mission is done
  const j = p.job; p.at++; p.stage = 0; p.left = H.WAVE; if (leg(p)) { p.leg = leg(p); return; } p.job = p.leg = null; if (BIG[j.id]) { p.hold.push(j); e.got = j; } else if (j.kind === 'board') e.pay = [...(e.pay || []), j]; else if (j.kind === 'escort') { e.pay = [...(e.pay || []), j]; e.cargo = true; } else { p.hold.push(j); e.got = j; }
}
function hand(G, p, e) {                                                                     // payday
  const d = dock(G, p), list = [...(e.pay || []), ...(UNITY.includes(d) ? p.hold.splice(0) : [])]; e.paid = 0; e.jobs = list;
  for (const j of list) { e.paid += j.pay; if (j.rank >= p.rank && p.rank < 3) { p.rank++; e.rank = p.rank; } p.points += BIG[j.id] ? POINTS : Math.min(2, j.rank) + 1; if (BIG[j.id]) G.big[j.id] = p.name; } p.credits += e.paid; if (list.length && Object.keys(BIG).every(k => G.big[k])) { const all = G.P.find(q => Object.keys(BIG).every(k => G.big[k] === q.name)); G.over = G.P.indexOf(all || [...G.P].sort((a, b) => b.points - a.points || b.credits - a.credits)[0]); G.sweep = !!all; } return e;
}
const canRoll = G => { const p = me(G); return G.over === null && !p.job && p.rolled < 2 && !p.flown && !p.acted && UNITY.includes(dock(G, p)); };
function mission(G, board, d1, d2, who) {                                                         // roll 1: the mission. Roll 2: where it is
  const p = me(G); if (!canRoll(G) || board === 'board' && !who && !bigShip(p)) return null; let [what, rank, pay] = BOARD[board].rows[d1 - 1]; if (what === 'kraeg') { what = who || free3(G)[0]; if (!what || !free3(G).includes(what)) { what = 'nyx'; rank = 2; pay = 25000; } else pay = BIGPAY; } const P = G.W.pos, j = { id: what, rank, pay, name: what, d1, d2 };
  if (BIG[what]) { const b = BIG[what], base = b.deck !== 'ship' && b.deck !== 'orion', at = P[base ? 'new-terra' : SECTORS[d2 - 1]]; Object.assign(j, { kind: 'board', deck: b.deck, name: b.n, where: (base ? 'the Relay Bunker on ' : 'the ' + b.f + ' capital ship at ') + at.n, legs: [{ ...at, t: 'Board', kind: 'board', waves: 1 }] }); }
  else if (board === 'bounty') { const t = H.JOBS.find(x => x.id === what); Object.assign(j, { kind: 'bounty', name: t.name, legs: [{ ...P[SECTORS[d2 - 1]], kind: 'bounty', waves: 2 }] }); j.where = j.legs[0].n; }
  else if (board === 'board') { const at = P[what === 'destroy' ? 'new-terra' : SECTORS[d2 - 1]]; Object.assign(j, { kind: 'board', deck: what === 'destroy' ? 'base' : 'ship', name: { rescue: 'Rescue the hostage', destroy: 'Destroy the facility', capture: 'Capture the target' }[what], where: (what === 'destroy' ? 'the ' + ['Old Mine', 'Foundry Shaft', 'Cold Store'][Math.min(rank, 2)] + ' on ' : 'the capital ship at ') + at.n, legs: [{ ...at, t: 'Board', kind: 'board', waves: 1 }] }); }
  else {
    let [a, b] = LANES[d2 - 1]; if (near(p, P[b]) && b !== 'gate-veranthos') [a, b] = [b, a]; const path = G.W.route(a, b), n = 1, at = f => path[Math.round((path.length - 1) * f)], esc = what.startsWith('Escort'); j.kind = esc ? 'escort' : 'raid'; j.where = P[a].n + ' to ' + P[b].n;
    j.legs = esc ? [...(near(p, P[a]) ? [] : [{ ...P[a], t: 'Pick up' }]), { ...at(.5), n: 'the trade lane', t: 'Ambush', kind: 'wave', waves: 1 }, { ...P[b], t: 'Deliver' }] : [{ ...at(.5), n: 'the transport', t: 'Transport', kind: 'wave', waves: n }];
  }
  Object.assign(p, { course: null, job: j, at: 0, leg: j.legs[0], stage: 0, left: H.WAVE, done: null, rolled: p.rolled + 1 }); return j;
}
const bigShip = p => p.level >= H.NUKE_LEVEL;                                                // a capital ship's shield takes a nuke (owner), and only a level 8 ship can carry one
const shielded = p => { const l = leg(p); return !!l && l.kind === 'board' && !p.run && !p.job.deck.startsWith('base'); };
function hunt(G, d2, who) { const p = me(G); return canRoll(G) && p.rank === 3 && free3(G).includes(who) && (bigShip(p) || BIG[who].deck.startsWith('base')) ? mission(G, 'bounty', 6, d2, who) : null; }   // an S rank pilot can go straight for Lord Kraeg
function drop(G) { const p = me(G); if (!p.job) return false; p.job = p.leg = p.run = null; p.fight = false; p.rolls = 0; return true; }
function settle(G, p, e) {                                                                   // after a roll, a shot, a kit or a nuke
  if (!e) return e; p.acted = true; if (p.done === 'lost') { lost(G, p); e.lostShip = true; } else if (p.done === 'won') { p.done = null; e.part = true; step(p, e); } if (p.rolls < 1) p.fight = false; return e;
}
const inFight = f => (G, ...a) => { const p = me(G); return p.fight ? settle(G, p, f(p, ...a)) : null; };
const shoot = inFight(H.roll), blast = inFight(H.shot), nuke = inFight(H.nuke);
function kit(G, k, d) { const p = me(G); if (p.run) return null; if (p.fight) return settle(G, p, H.use(p, k, d)); const at = k === 'repair' ? 'hull' : 'shield', top = H.LIFE[p.mark][at]; if (p.acted || !p[k] || p[at] >= top) return null; p[k]--; p[at] = Math.min(top, p[at] + H.KIT); p.acted = true; return { kit: k }; }
function lost(G, p) { const h = G.W.pos['liberty-hub']; p.job = p.leg = p.run = p.course = p.foe = null; p.clear = false; p.hold = []; p.done = null; p.fight = false; p.rolls = 0; p.c = h.c; p.r = h.r; fresh(p); }
// ---- shop
function price(G, w) {
  const p = me(G), m = D.MARKS[p.mark]; if (w === 'mark') return p.mark < 2 ? { n: 1, cost: UPGRADE[p.mark + 1] } : { n: 0, cost: 0 };
  if (w.startsWith('gun:')) { const [, t, k] = w.split(':'), g = H.GUNS[t]; return +k > p.mark || (p.gun.type === t && p.gun.tier === +k) ? { n: 0, cost: 0 } : { n: 1, cost: g.price[+k] - H.GUNS[p.gun.type].price[p.gun.tier] / 2 }; }   // the old cannon resells at half
  if (w === 'fix') { const n = dent(p), can = Math.floor(p.credits / FIX); return { n: Math.min(n, Math.max(can, Math.min(n, 10))), cost: FIX * Math.min(n, Math.max(can, Math.min(n, 10))) }; }
  const n = { missile: Math.min(10, 30 - p.missiles), mine: Math.min(10, m.mines - p.mines), super: p.supers < H.SUPER_MAX ? 1 : 0, kit: p.repair + p.shieldfix < 4 ? 1 : 0, nuke: p.level >= H.NUKE_LEVEL && p.nukes < H.NUKE_MAX ? 1 : 0 }[w], ten = w === 'missile' || w === 'mine'; return { n, cost: ten ? Math.ceil(SHOP[w] * n / 10) : SHOP[w] };
}
function buy(G, w) {
  const p = me(G), q = price(G, w); if (!dock(G, p) || q.n < 1 || q.cost > p.credits) return false; p.credits -= q.cost; if (w === 'fix') { const a = Math.min(q.n, H.LIFE[p.mark].hull - p.hull); p.hull += a; p.shield += q.n - a; return true; }
  if (w.startsWith('gun:')) { const [, type, k] = w.split(':'); p.gun = { type, tier: +k }; } else if (w === 'missile') p.missiles += q.n; else if (w === 'mine') p.mines += q.n; else if (w === 'super') p.supers++; else if (w === 'nuke') p.nukes++; else if (w === 'kit') { if (p.repair <= p.shieldfix) p.repair++; else p.shieldfix++; }
  else { const m0 = D.MARKS[p.mark]; p.mark++; p.level = LEVEL[p.mark]; const m = D.MARKS[p.mark]; p.mines += m.mines - m0.mines; p.tubes = m.tubes; mend(p); } return true;
}
// ---- pilot against pilot: a duel game around the two of them, for one volley
function targets(G) { const p = me(G); if (G.over !== null || p.acted || p.fight || p.run || p.foe || dock(G, p)) return []; return G.P.map((q, i) => i).filter(i => i !== G.turn && !dock(G, G.P[i]) && !waiting(G, G.P[i]) && D.cheb(p, G.P[i]) <= D.RANGE); }
function attack(G, i, n) { if (!targets(G).includes(i)) return null; const g = D.game(G.W.map, me(G), G.P[i]), s = D.fire(g, n); if (!s) return null; me(G).acted = me(G).flown = true; return { g, s, i }; }
function strike(G, v, boost) { D.finish(v.g, v.s, boost); if (v.g.over !== null) { const a = me(G), b = G.P[v.i]; v.took = b.hold.slice(); a.hold.push(...v.took); lost(G, b); v.kill = true; } return v; }
// ---- the computer pilot
const prey = G => { const p = me(G), rich = bigShip(p) && (p.nukes || p.credits >= SHOP.nuke); return free3(G).find(k => rich || BIG[k].deck.startsWith('base')); };
function wants(G) {
  const p = me(G), can = w => { const q = price(G, w); return q.n > 0 && q.cost <= p.credits ? q.cost : 0; }, spare = p.credits; if (dent(p) >= 20 && can('fix')) return 'fix'; if (can('missile') && p.missiles < 25) return 'missile'; if (can('kit') && spare > 8000) return 'kit';
  if (p.mark < p.rank && can('mark') && spare > price(G, 'mark').cost + 1000) return 'mark'; const worth = g => H.gunDice(g)[0] * (H.gunDice(g)[1] + 1);
  let b = null; for (const t in H.GUNS) for (let k = Math.max(0, p.mark - 1); k <= p.mark; k++) { const c = can('gun:' + t + ':' + k), w = worth({ type: t, tier: k }); if (c && c < spare - 1500 && w > worth(p.gun) && (!b || w > b.w)) b = { w, k: 'gun:' + t + ':' + k }; } if (b && (p.mark >= p.rank || p.mark === 2)) return b.k;
  if (p.rank === 3 && p.mark === 2) { if (can('nuke') && p.nukes < 2 && spare > 9000) return 'nuke'; if (can('super') && spare > 4000) return 'super'; } return null;
}
function think(G) {
  const p = me(G); if (p.run) return { do: 'aboard' };
  if (p.foe) { if (p.acted) return { do: 'end' }; if (p.boosts && (p.hold.length || p.shield + p.hull <= 40)) return { do: 'face', how: 'boost' }; if (p.shield + p.hull <= 2 * HURT) { if (p.shieldfix && p.shield < H.LIFE[p.mark].shield) return { do: 'kit', k: 'shieldfix' }; if (p.repair && p.hull < H.LIFE[p.mark].hull) return { do: 'kit', k: 'repair' }; } return { do: 'face', how: 'fight' }; }
  if (p.fight && quick(p)) { if (p.shield + p.hull <= MISS) { if (p.shieldfix && p.shield < H.LIFE[p.mark].shield) return { do: 'kit', k: 'shieldfix' }; if (p.repair && p.hull < H.LIFE[p.mark].hull) return { do: 'kit', k: 'repair' }; } return { do: 'try', x: need(p) > 4 && p.nukes ? 'nuke' : need(p) > 3 && p.supers ? 'super' : '' }; }
  if (p.fight) { const b = H.boss(p), low = p.hull + p.shield <= (b ? H.BOSS[p.job.rank].gun[0] * H.BOSS[p.job.rank].gun[1] * .8 : 20); if (low && !(b && p.left < 9)) { if (p.shieldfix && p.shield < H.LIFE[p.mark].shield) return { do: 'kit', k: 'shieldfix' }; if (p.repair && p.hull < H.LIFE[p.mark].hull) return { do: 'kit', k: 'repair' }; } if (p.nukes && p.rolls === H.ROLLS && p.left > (b ? 25 : 5)) return { do: 'nuke' }; return b ? { do: 'shot', big: p.supers > 0 && p.left > 12 } : { do: 'roll' }; }
  if (p.job && p.rolled && !p.flown && (p.job.rank > p.rank + (p.rank === 0 && p.mark && p.job.kind !== 'board' ? 1 : 0) || (p.job.rank < p.rank && p.rolled < 2))) return { do: 'drop' }; if (p.acted) return { do: 'end' };
  if (dock(G, p) && shielded(p) && !p.nukes) { const q = price(G, 'nuke'); if (q.n && q.cost <= p.credits) return { do: 'buy', w: 'nuke' }; return { do: 'drop' }; }
  if (dock(G, p)) { const w = wants(G); if (w) return { do: 'buy', w }; if (canRoll(G) && !p.hold.length) return { do: 'mission', b: p.rank === 3 && prey(G) ? 'hunt:' + prey(G) : !p.rolled && p.rank < 3 && bigShip(p) && (p.nukes || p.credits >= 5000) && Math.random() < .35 ? 'board' : p.rank < 2 && p.credits < 1500 ? 'lane' : 'bounty' }; }
  const t = targets(G).filter(i => G.P[i].hold.length || G.P[i].hull < 30); if (t.length && !p.hold.length && p.missiles > 12 && p.hull > 25) return { do: 'attack', i: t[0], n: Math.min(p.tubes, p.missiles) };
  if (!p.flown) { const g = way(G), q = g ? routes(G, g) : {}, c = q.around && (p.hold.length || p.shield + p.hull <= 40) ? q.around : q.thru; if (c) return { do: 'fly', k: c.k, cells: c.cells, safe: c === q.around }; } return { do: 'end' };
}
// ---- keep a game for later: everything but the board itself, which never changes
const CARD = Object.fromEntries(CARDS.map(c => [c.id, c]));
function pack(G) { return JSON.stringify({ ...G, W: undefined }, (k, v) => v instanceof Set ? { $set: [...v] } : v instanceof Map ? { $map: [...v] } : k === 'cards' && v && !Array.isArray(v) ? Object.keys(v).filter(i => i.includes('#')) : v); }
function unpack(W, s) {
  const G = JSON.parse(s, (k, v) => v && v.$set ? new Set(v.$set) : v && v.$map ? new Map(v.$map) : v); G.W = W; G.big = G.big || { kraeg: null, rynn: null, voss: null }; G.P.forEach(p => { p.points = p.points || 0; });
  for (const p of G.P) if (p.run) { const r = p.run, own = r.cards; r.rnd = Math.random; r.cards = Object.fromEntries(CARDS.filter(c => c.deck === r.deck.split('-')[0]).map(c => [c.id, c])); for (const id of own) { const src = id.split('#')[0]; r.cards[id] = { ...CARD[src], id, src }; } }
  return G;
}
const api = { H, D, R, pack, unpack, boarded, quick, need, attempt, MISS, LANE, SHOP, UPGRADE, UNITY, DOCKS, BOARD, LANES, SECTORS, world, game, me, dock, leg, goal, way, waiting, end, reach, path, track, dent, FIX, ways, fly, canRoll, mission, hunt, BIG, free3, shielded, bigShip, drop, shoot, blast, nuke, kit, price, buy, targets, attack, strike, think, course, routes, zone, ZONE, SHOOT, face };
if (node) module.exports = api; else root.GAME = api;
})(this);
