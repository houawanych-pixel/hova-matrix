// Homelancer Tabletop, the Solara test game. Ship fights come from ../bounty/rules.js, ship against ship from ../duel/rules.js, boarding from ../rooms/rules.js.
(function (root) {
'use strict';
const node = typeof module !== 'undefined', H = node ? require('../bounty/rules.js') : root.HUNT, D = node ? require('../duel/rules.js') : root.DUEL, BT = node ? require('./battle.js') : root.BATTLE, R = node ? require('../rooms/rules.js') : root.ROOMS, CARDS = node ? require('../rooms/cards.js') : root.ROOM_CARDS, MAPS = node ? require('../rooms/maps.js') : root.ROOM_MAPS;
const LANE = 3, SHOP = { missile: 500, mine: 750, super: 1500, nuke: 5000, kit: 1000, jam: 700 }, JAMS = 3, OUT = 3, NUM = H.N, FIX = NUM.hullPoint, UPGRADE = [0, 7000, 12000], GEAR = { suit: [0, 2500, 7500], arm: [0, 3000, 7500], mech: [0, 5000, 12000] }, GEN = [2000, 4500, 11000], LEVEL = [4, 8, 12];   // missiles and mines come ten at a time
const UNITY = ['liberty-hub', 'haven-station'], OPEN = ['liberator-freeport', 'new-terra'], DOCKS = [...UNITY, ...OPEN];
// Three sides (owner, by voice, Dec 25, 2026): one player each for Unity, the Imperium and Orion. You take missions only from your own side, and you hunt the leaders of the other two.
// homes: where a side starts, rolls missions and gets paid. The Imperium's home is a carrier hidden in a cloud (owner, by voice, Dec 27, 2026), a different one each game. Haven's card says rival bases are hidden there, so Orion's is (first pass).
// bounties: Low, Medium and High targets, from the owner's markers. spots: the mission board's six destinations. swap: whose lanes the escort missions run on.
const SIDES = {
  Unity: { homes: UNITY, n: {}, prey: ['kraeg', 'rynn'], bounties: ['vexa', 'garrik', 'nyx'], ship: 'ship', base: 'base', spots: {}, swap: {} },
  Imperium: { homes: ['carrier-imperium'], n: { 'carrier-imperium': 'the Imperium carrier' }, prey: ['voss', 'rynn'], bounties: ['alliance-trooper', 'orion-vanguard', 'unity-elite-guard'], ship: 'unity', base: 'base-unity', spots: {}, swap: { 'liberty-hub': 'carrier-imperium', 'haven-station': 'warp-gate', 'gate-veranthos': 'warp-gate' } },
  Orion: { homes: ['haven'], n: { haven: 'the hidden Orion base', 'carrier-orion': 'the Orion carrier' }, prey: ['kraeg', 'voss'], bounties: ['vexa', 'garrik', 'nyx'], ship: 'ship', base: 'base', spots: {}, swap: { 'liberty-hub': 'haven', 'haven-station': 'gate-vega', 'gate-veranthos': 'gate-vega' } }
}, WHO = { 'alliance-trooper': 'Alliance Trooper', 'orion-vanguard': 'Orion Vanguard', 'unity-elite-guard': 'Unity Elite Guard' }, side = p => SIDES[p.side] || SIDES.Unity, // Star systems (owner, Dec 26, 2026): Solara, and through its jump gate Veranthos, Unity's capital. home: who rolls missions, hands in and repairs there. The Imperium and Orion each have a hidden carrier in Veranthos
  SYS = { solara: { open: OPEN, n: 'Solara' }, veranthos: { n: 'Veranthos', open: ['liberator-relay', 'customs-station', 'veranthos-prime'], homes: { Unity: ['senate-station', 'fleet-hq'], Imperium: ['carrier-imperium'], Orion: ['carrier-orion'] }, swap: { Imperium: { 'senate-station': 'carrier-imperium', 'fleet-hq': 'gate-rimgate' }, Orion: { 'senate-station': 'carrier-orion', 'fleet-hq': 'gate-heart' } },
    raid: { base: [['shaft', 'veranthos-prime', 'a hidden Imperium base in sector A2 of Veranthos Prime'], ['cold', 'concord', 'a hidden Imperium base in sector A1 of Concord']], 'base-unity': [['shaft2', 'bastion', 'the Sump Bunker on Bastion'], ['relay', 'concord', 'the Signal Vault on Concord']] },
    sectors: ['veranthos-reach', 'ver-mists', 'ver-veil', 'ver-belt', 'concord', 'gate-dark-nursery'], lanes: [['senate-station', 'veranthos-prime'], ['senate-station', 'liberator-relay'], ['senate-station', 'fleet-hq'], ['fleet-hq', 'concord'], ['customs-station', 'bastion'], ['liberator-relay', 'gate-federis']] } },
  JUMP = { 'gate-veranthos': ['veranthos', 'gate-solara'], 'gate-solara': ['solara', 'gate-veranthos'] }, sys = p => p.sys || 'solara', homes = p => sys(p) === 'solara' ? side(p).homes : SYS[p.sys].homes[p.side] || [], docks = p => [...homes(p), ...SYS[sys(p)].open], world4 = (G, p) => G.WS ? G.WS[sys(p)] : G.W;
// the owner's mission board (six-sided die), and the Solara destinations card
const BOARD = {
  lane: { n: 'Escort and interception', rows: [['Escort supplies', 0, 700], ['Intercept supplies', 0, 1000], ['Escort valuables', 1, 4000], ['Intercept valuables', 1, 5000], ['Escort military cargo', 2, 10000], ['Intercept military cargo', 2, 12000]] },
  bounty: { n: 'Bounty hunting', rows: [['vexa', 0, 2000], ['vexa', 0, 4000], ['garrik', 1, 8000], ['garrik', 1, 15000], ['nyx', 2, 25000], ['kraeg', 3, 50000]] },
  board: { n: 'Boarding operations', rows: R.BOARD }
};
// The big bosses (owner, by voice, Dec 25, 2026): the leaders of the Imperium, Unity and Orion. You fly for one side and hunt the other two. They aren't out flying: two are on their own capital ships and one is down in a planet facility. Catch both yourself and you win; one still pays big, in credits and points.
const BIG = { kraeg: { n: 'Lord Kraeg', f: 'Imperium', img: 'kraeg' }, rynn: { n: 'Admiral Rynn', f: 'Orion', img: 'caleb-rynn' }, voss: { n: 'Commander Voss', f: 'Unity', img: 'elara-voss' } }, CARRY = (deck, side) => ({ deck, at: 'carrier-' + side.toLowerCase(), map: deck + '/carrier', n: 'the ' + side + ' carrier' }), HIDES = {
  // nobody knows where they are (owner, Dec 25, 2026): each one hides at random in one of three places. On their own capital ship, in a base hidden on a planet, or on a carrier hidden inside a nebula cloud.
  // The enemy's planet bases aren't on any map, and nobody knows which cloud a carrier is in: it's a different one each game, and you have to fly in and find it (owner, by voice, Dec 27, 2026)
  solara: { kraeg: [{ deck: 'ship', n: 'the Imperium capital ship' }, { deck: 'base', at: 'new-terra', n: 'the Cold Store' }, CARRY('ship', 'Imperium')], rynn: [{ deck: 'orion', n: 'the Orion capital ship' }, { deck: 'base-orion', at: 'haven', n: 'the hidden Orion base' }, CARRY('orion', 'Orion')], voss: [{ deck: 'unity', n: 'the Unity capital ship' }, { deck: 'base-unity', at: 'new-terra', n: 'Port Meridian, Unity’s capital city' }, CARRY('unity', 'Unity')] },
  veranthos: { kraeg: [{ deck: 'ship', n: 'the Imperium capital ship' }, { deck: 'base', at: 'concord', map: 'cold', n: 'a hidden Imperium base' }, CARRY('ship', 'Imperium')], rynn: [{ deck: 'orion', n: 'the Orion capital ship' }, { deck: 'base-orion', at: 'bastion', map: 'relay', n: 'a hidden Orion base' }, CARRY('orion', 'Orion')], voss: [{ deck: 'unity', n: 'the Unity capital ship' }, { deck: 'base-unity', at: 'veranthos-prime', map: 'city', n: 'Harmonyville, the capital city' }, CARRY('unity', 'Unity')] }
}, hides = G => HIDES[G.where || 'solara'], CLOUDS = { solara: ['violet-reach', 'frost-veil', 'lantern-cloud'], veranthos: ['veranthos-reach', 'ver-mists', 'ver-veil', 'ver-haze'] },
  park = G => { for (const y in G.WS) { const W = G.WS[y], h = (G.hid = G.hid || {})[y] = G.hid[y] || Object.fromEntries((c => ['Imperium', 'Orion', 'Unity'].map(k => [k, c.splice(Math.floor(Math.random() * c.length), 1)[0]]))([...CLOUDS[y]])); for (const k in h) W.pos['carrier-' + k.toLowerCase()] = { ...W.pos[h[k]], n: 'The ' + k + ' carrier' }; } G.found = G.found || {}; return G; },
  carriers = G => Object.keys((G.hid || {})[sys(me(G))] || {}).map(k => ({ side: k, id: 'carrier-' + k.toLowerCase(), q: G.W.pos['carrier-' + k.toLowerCase()], found: !!G.found[sys(me(G)) + k] })),
  spy = (G, p, e, far = 2) => { for (const c of carriers(G)) if (!c.found && c.side !== p.side && D.cheb(p, c.q) <= far) { G.found[sys(p) + c.side] = true; e.spied = c.side; } return e; }, coin = () => Math.floor(Math.random() * 3), JAIL = { Imperium: 'ship', Unity: 'unity', Orion: 'orion' }, flee = (G, k) => { G.hide[k] = (G.hide[k] + 1 + Math.floor(Math.random() * 2)) % 3; G.known[k] = false; },   // three hiding places each, the third inside a nebula cloud. A leader who gets away hides somewhere else (owner, Dec 26, 2026)
  conceal = G => { G.hide = { kraeg: coin(), rynn: coin(), voss: coin() }; G.known = {}; return G; }, BIGPAY = 50000, POINTS = 10;   // first pass: a big boss is 10 points, a mission 1 to 3
const free3 = G => sys(me(G)) !== (G.where || 'solara') ? [] : side(me(G)).prey.filter(k => !G.big[k] && !G.P.some(p => p.job && p.job.id === k || p.hold.some(j => j.id === k)));
const LANES = [['liberty-hub', 'new-terra'], ['liberty-hub', 'liberator-freeport'], ['liberty-hub', 'haven-station'], ['liberator-freeport', 'new-terra'], ['haven-station', 'liberator-freeport'], ['liberty-hub', 'gate-veranthos']], SECTORS = ['violet-reach', 'frost-veil', 'lantern-cloud', 'outer-drift', 'solara-belt', 'warp-gate'];
const near = (p, q) => D.cheb(p, q) <= 1;
function world(S) {
  const map = D.terrain(S.places), pos = {}, lane = new Set(); S.places.forEach(p => { pos[p.id] = { c: Math.floor((p.x - 1) * D.Q), r: Math.floor((p.y - 1) * D.Q), n: p.n }; });
  for (const [a, b] of S.lanes) { const p = pos[a], q = pos[b], n = Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)); for (let i = 0; i <= n; i++) lane.add(D.key(Math.round(p.c + (q.c - p.c) * i / n), Math.round(p.r + (q.r - p.r) * i / n))); }
  const rocks = new Set(); for (const p of S.places) if (p.rocks) for (let c = 0; c < D.N; c++) for (let r = 0; r < D.N; r++) if (Math.hypot((p.x - 1) * D.Q - c - .5, (p.y - 1) * D.Q - r - .5) < p.r * D.Q) rocks.add(D.key(c, r));   // asteroids slow you down (owner)
  // a trade lane is a straight line: this is the exact point on it for each of its squares, so ships and paths run right down the lane (owner: like a zip line, not jagged)
  const spot = new Map(), xy = Object.fromEntries(S.places.map(p => [p.id, { x: (p.x - 1) * D.Q, y: (p.y - 1) * D.Q }])); for (const [a, b] of S.lanes) { const p = pos[a], q = pos[b], u = xy[a], v = xy[b], n = Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)); for (let i = 0; i <= n; i++) { const k = D.key(Math.round(p.c + (q.c - p.c) * i / n), Math.round(p.r + (q.r - p.r) * i / n)); if (i === 0 || i === n || !spot.has(k)) spot.set(k, { x: u.x + (v.x - u.x) * i / n, y: u.y + (v.y - u.y) * i / n }); } }
  const snap = k => { const s = spot.get(k); if (s) return s; const [c, r] = k.split(',').map(Number); return { x: c + .5, y: r + .5 }; };
  const cloud = new Set([...map.cover].filter(k => !rocks.has(k)));
  const line = (p, q) => { const n = Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)); return Array.from({ length: n + 1 }, (_, i) => ({ c: Math.round(p.c + (q.c - p.c) * i / n), r: Math.round(p.r + (q.r - p.r) * i / n) })); };
  const route = (a, b) => { const from = { [a]: null }, q = [a]; while (q.length) { const x = q.shift(); if (x === b) break; for (const [m, n] of S.lanes) for (const [u, v] of [[m, n], [n, m]]) if (u === x && !(v in from)) { from[v] = x; q.push(v); } } if (!(b in from)) return line(pos[a], pos[b]); const ids = []; for (let x = b; x; x = from[x]) ids.unshift(x); return ids.slice(1).flatMap((x, i) => line(pos[ids[i]], pos[x])); };
  const stops = S.places.filter(p => !p.secret && (p.p <= 4 && p.g !== 3 || p.g === 4) && !p.id.endsWith('-star')).map(p => p.id); return { S, map, pos, xy, snap, lane, route, rocks, cloud, line, stops };
}
// Wings (owner, Dec 26, 2026): a ship is a core hull with two wings. The cannon is on the core hull and you never lose it. Each wing carries a missile launcher.
// At half hull one wing goes, at a quarter the other one, and everything on it is gone (owner, Dec 27, 2026; it was a die roll before). Blow up and you still have the core hull: pay to repair the wings, then buy new launchers.
const WING = [400, 1000, 2500], RACK = [300, 800, 2000], SIDE2 = ['left', 'right'];                                      // first-pass prices, by the ship's mark
const refit = p => { const t = D.MARKS[p.mark].tubes, n = [t - (t >> 1), t >> 1]; p.wings = p.wings || [1, 1]; p.racks = p.racks || [1, 1]; p.guns = p.guns || [null, null]; p.use = p.use || ['rack', 'rack']; BT.load(p); p.tubes = BT.tubes(p); return p; }, guns3 = p => 1 + [0, 1].filter(i => BT.arm(p, i)).length;
function tear(p, loss, d = n => 1 + Math.floor(Math.random() * n)) {
  if (loss <= 0 || p.hull <= 0) return null; const at = p.hull / H.full(p).hull, gone = NUM.wings.filter(v => at <= v).length, on = [0, 1].filter(i => p.wings[i]), k = Math.min(on.length, gone - (2 - on.length)); if (k < 1) return null;
  const i = k > 1 ? 2 : on.length > 1 ? d(2) - 1 : on[0]; for (const w of i > 1 ? on : [i]) { p.wings[w] = p.racks[w] = 0; p.guns = p.guns || []; p.guns[w] = null; } refit(p); return i > 1 ? 'both' : SIDE2[i];
}
function fresh(p) { Object.assign(p, { ...H.full(p), supers: 0, missiles: 30, mines: D.MARKS[p.mark].mines, boosts: D.MARKS[p.mark].boosts, tubes: D.MARKS[p.mark].tubes, jams: p.jams || 0, repair: 1, shieldfix: 1, nukes: 0 }); return p; }
const pilot = (W, name, human, of, where) => { const base = homes({ side: of || 'Unity', sys: where })[0], at = W.pos[base], p = { name, human, side: of || 'Unity', sys: where, baseSys: where, base, rank: 0, mark: 0, level: 4, credits: 0, points: 0, gun: { type: 'pulse', tier: 0 }, suit: 0, arm: 0, mech: 0, gen: 0, c: at.c, r: at.r, job: null, leg: null, at: 0, stage: 0, left: 10, rolls: 0, used: 0, done: null, hold: [], run: null, wings: [1, 1], racks: [1, 1] }; refit(fresh(p)); return p; };
function game(WS, list, random, where = 'solara') { WS = WS.pos ? { solara: WS } : WS; const W = WS[where], G = park({ WS }); Object.assign(G, { W, where, random: !!random, P: list.map(([n, h, of]) => pilot(W, n, h, of, where)), turn: 0, over: null, round: 1, big: { kraeg: null, rynn: null, voss: null } }); conceal(G); begin(G); return G; }
const me = G => G.P[G.turn];
const dock = (G, p) => { const W = world4(G, p); return docks(p).find(d => W.pos[d] && near(p, W.pos[d])) || null; };
const legs = p => p.job ? p.job.legs : [], leg = p => legs(p)[p.at] || null;
function home(G, p) { if (!homes(p).length) return { ...G.W.pos['gate-solara'], t: 'Back to Solara' }; return homes(p).map(d => G.W.pos[d]).sort((a, b) => D.cheb(p, a) - D.cheb(p, b))[0]; }
const goal = (G, p) => (shielded(p) && !p.nukes ? docks(p).map(d => G.W.pos[d]).sort((a, b) => D.cheb(p, a) - D.cheb(p, b)).map(q => ({ ...q, t: 'Buy a nuke' }))[0] : leg(p)) || (p.hold.length ? home(G, p) : null);                       // the place to fly to now
const way = G => { const p = me(G); return goal(G, p) || (p.rolled || homes(p).includes(dock(G, p)) ? null : home(G, p)); };   // or back home for a mission
const waiting = (G, p) => { const l = leg(p); return !!l && l.waves > 0 && near(p, l); };
// Everyday missions are one roll (owner, Dec 25, 2026): take it, fly to the waypoint, roll for success when you get there, come back, get paid, repeat.
// Ships and facilities are the dungeons. Lord Kraeg is one too: board his capital ship, beat him, bring him in (owner). A miss costs 20 life, and you can roll again next turn.
const quick = p => !!p.job && p.job.kind !== 'board', MISS = 20, PLUS = { super: 1, nuke: 2 };
// A better equipped ship rolls better (owner, Dec 29, 2026: "the more you equip your ship with weapons and more abilities helps your roll chances better"). Every two upgrades, cannon levels and shield generators together, add 1, up to 2.
// Both missile launchers have to work. A 1 always misses, so the dice still matter. First-pass numbers.
const bonus = p => BT.arm(p, 0) && BT.arm(p, 1) ? Math.min(2, Math.floor((p.gun.tier + p.gen) / 2)) : 0, hits = p => SHOOT - (bonus(p) ? 1 : 0);
const need = p => { const g = p.job.rank - p.rank; return g > 2 ? 0 : Math.max(2, 4 + g - bonus(p)); };
function attempt(G, d, x) {
  const p = me(G); if (!p.fight || p.acted || !quick(p) || x && !(p[x + 's'] > 0)) return null; if (x) p[x + 's']--; const e = { die: d(6), plus: PLUS[x] || 0, need: need(p) }; e.hit = e.die + e.plus >= e.need; p.acted = true; p.fight = false; p.rolls = 0;
  if (e.hit) { e.part = p.job.kind === 'escort'; step(p, e); if (dock(G, p)) hand(G, p, e); } else { e.lost = MISS; const a = Math.min(p.shield, MISS); p.shield -= a; p.hull = Math.max(0, p.hull - MISS + a); if (!p.hull) { lost(G, p); e.lostShip = true; } else e.wing = tear(p, MISS - a, d); } return e;
}
function mend(p) { Object.assign(p, H.full(p)); p.boosts = D.MARKS[p.mark].boosts; }
const dent = p => H.full(p).shield + H.full(p).hull - p.shield - p.hull;           // docking doesn't heal you any more: a repair costs 50 a point (owner: it was pointless to fight a pilot who flies home and heals for nothing)
// Boarding: each pilot has their own rooms on the table (p.run) and plays one boarding turn on each of their turns. Everyone else carries on where they are.
function begin(G) { const p = me(G); for (const q of [...G.P, ...(G.foes || [])]) q.turned = q.dodged = false; G.W = world4(G, p); p.flown = p.acted = p.rolled = 0; if (p.run) { R.end(p.run); return; } if (p.foe) return; p.shield = Math.min(H.full(p).shield, p.shield + BT.N.shieldBack[p.mark]); p.hull = Math.min(H.full(p).hull, p.hull + BT.N.hullBack[p.mark]); arrive(G, p); if (dock(G, p)) rest(G, p); }   // shield and hull come back a little, more on a better ship. Boost batteries only at a station, and they cost (owner, Dec 29, 2026)
const rest = (G, p) => { p.base = dock(G, p); p.baseSys = sys(p); };
function arrive(G, p) {                                                                      // at the waypoint: you're aboard, or it's time to roll
  if (waiting(G, p) && leg(p).kind === 'board') { const j = p.job; p.nuked = false; if (shielded(p)) { if (!p.nukes) { p.fight = false; return; } p.nukes--; p.nuked = true; } p.run = R.game(CARDS, j.deck, j.id, Math.max(0, j.rank - p.rank), Math.random, Math.min(2, j.rank), G.random ? null : R.setmap(MAPS, j.map || j.deck, j.rank, j.id), { suit: p.suit, arm: p.arm, mech: p.mech }); p.run.pay = j.pay; p.fight = false; p.rolls = 0; return; } p.fight = waiting(G, p); p.rolls = p.fight ? quick(p) ? 1 : H.ROLLS : 0;
}
function boarded(G) {                                                                        // out of the ship, or down
  const p = me(G), r = p.run; if (!r || !r.over) return null; const e = {}; p.flown = p.acted = true; if (r.over === 'lost') { lost(G, p); p.flown = p.acted = true; e.lostShip = true; return e; }
  p.credits += r.credits; p.run = null; step(p, e); return hand(G, p, e);
}
function end(G) {                                                                            // a pilot who got shot down by another pilot sits out three turns (owner, Dec 26, 2026)
  const sat = []; if (G.over !== null) return sat; for (;;) { G.turn = (G.turn + 1) % G.P.length; if (!G.turn) { G.round++; morphs(G); } const p = me(G); if (!p.out) break; p.out--; sat.push({ p, left: p.out }); } begin(G); return sat;
}
// Trade lanes slide you along. In the digital game you fly free at about 3,000 m/s and ride a lane at 10,000, so three lane squares count as one.
const step3 = (W, k, q) => W.lane.has(k) && W.lane.has(q) ? 1 : W.rocks.has(q) ? 2 * LANE : LANE;                           // in thirds of a square: a lane is quick, and in the rocks you go half as fast (owner)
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
const field = (G, t, avoid) => { if (t.pl !== undefined) { const k = [avoid ? 'a' : 'd', t.c, t.r].join(), W = G.W, C = W.after = W.after && W.after.at === t.c + ',' + t.r ? W.after : { at: t.c + ',' + t.r }; return C[k] || (C[k] = ways(W, t.c, t.r, 9999, avoid ? wary : step3)); } const id = (avoid ? 'a' : 'd') + t.c + ',' + t.r; return G.W[id] || (G.W[id] = ways(G.W, t.c, t.r, 9999, avoid ? wary : step3)); };
function smooth(W, o, f) {
  const out = [o[0]], put = l => out.push(...l.slice(1)), pull = l => { if (l.length < 3) { put(l); return; } const s = ray(W, l[0], l[l.length - 1]); if (sum3(W, s, f) <= sum3(W, l, f)) put(s); else { const m = l.length >> 1; pull(l.slice(0, m + 1)); pull(l.slice(m)); } };
  for (let i = 0; i < o.length - 1;) { const on = j => W.lane.has(o[j]) && W.lane.has(o[j + 1]), v = on(i); let j = i + 1; while (j < o.length - 1 && on(j) === v) j++; if (v) put(o.slice(i, j + 1)); else pull(o.slice(i, j + 1)); i = j; } return out;
}
// Going through clouds or rocks, roll 1D6 (owner): 1 or 2 you're clear, 3 or 4 asteroids slow you down and cost you the turn, 5 or 6 pirates. Once through the trouble, you get the rest of the way.
// In open space only a 6 is trouble: pirates. Trade lanes and going around are safe.
const ZONE = { lane: { n: 'trade lane', on: 0 }, open: { n: 'open space', on: 1 }, rocks: { n: 'asteroids', on: 4 }, nebula: { n: 'nebula', on: 4 } }, trouble = (z, n) => z === 'lane' ? null : z === 'open' ? n === 6 ? 'pirates' : null : n < 3 ? null : n < 5 ? 'rocks' : 'pirates';
const known = (W, p, k) => homes(p).some(h => h.startsWith('carrier') && D.cheb(cells(k), W.pos[h]) <= 7);   // you know your own cloud: no roll near your carrier
function zone(W, o, p) { const q = o.slice(1).filter(k => !W.lane.has(k) && !known(W, p, k)); return q.some(k => W.cloud.has(k)) ? 'nebula' : q.some(k => W.rocks.has(k)) ? 'rocks' : q.length > 2 ? 'open' : 'lane'; }
function course(G, t, avoid) {                                                              // the whole way there, how many turns it takes, and how far you get now
  const W = G.W, p = me(G), max = D.MARKS[p.mark].move * LANE, f = avoid ? wary : step3, at = field(G, t, avoid), k = D.key(p.c, p.r); if (D.cheb(p, t) <= 1 || !at.has(k)) return null;
  let o = []; for (let q = k; q; q = at.get(q).from) { o.push(q); if (D.cheb(cells(q), t) <= 1) break; } const end = o[o.length - 1], len = l => Math.ceil(sum3(W, l, step3) / max); if (!avoid) { const s = ray(W, k, end); if (len(s) <= len(o)) o = s; } o = smooth(W, o, f);
  let n = 0, i = 1; while (i < o.length && n + step3(W, o[i - 1], o[i]) <= max) { n += step3(W, o[i - 1], o[i]); i++; } const now = o.slice(0, i); return { cells: now, k: now[now.length - 1], turns: len(o), zone: zone(W, now, p), all: zone(W, o, p), avoid };
}
function routes(G, t) {                                                                       // both ways. Around always takes longer: that's the price of being safe
  const thru = course(G, t), W = G.W; if (!thru) return { thru: null, around: null }; const bad = ['nebula', 'rocks'].includes(thru.all) && !me(G).clear; if (!bad) return { thru, around: null };
  const a = course(G, t, true); if (['nebula', 'rocks'].includes(a.all)) return { thru, around: null };          // it's in there: no way around
  if (a.turns <= thru.turns) { a.turns = thru.turns + 1; const all = sum3(W, a.cells, step3) , cap = Math.max(LANE, Math.floor(all * (a.turns - 1) / a.turns)); let n = 0, i = 1; while (i < a.cells.length && n + step3(W, a.cells[i - 1], a.cells[i]) <= cap) { n += step3(W, a.cells[i - 1], a.cells[i]); i++; } if (i > 1) { a.cells = a.cells.slice(0, i); a.k = a.cells[i - 1]; } }
  return { thru, around: a };
}
function fly(G, k, way, safe, d = n => 1 + Math.floor(Math.random() * n)) {                  // way: the squares from course(), or nothing for a short hop
  const p = me(G); if (!free(G, p)) return null; const W = G.W, o = way || (reach(G).has(k) ? path(G, k) : []); if (o.length < 2) return null; const e = {}, l = leg(p), z = safe || p.clear || risky(W, o[0]) ? 'lane' : zone(W, o, p), spot = q => l && near(cells(q), l) || known(W, p, q) || docks(p).some(x => near(cells(q), W.pos[x])); p.flown = true; p.clear = false; p.form = 'ship';
  if (z !== 'lane') {
    e.die = d(6); const t = trouble(z, e.die); if (t) { const bad = o.slice(1).filter(q => !spot(q) && !W.lane.has(q) && (z === 'open' || risky(W, q))), q = bad[bad.length >> 1]; if (q) {
      [p.c, p.r] = q.split(',').map(Number); p.clear = true; e.at = q; e.cells = o.slice(0, o.indexOf(q) + 1); e.foe = t; if (t === 'pirates') p.foe = { left: H.WAVE, z }; return e; } }
  }
  e.cells = o; e.at = o[o.length - 1]; [p.c, p.r] = e.at.split(',').map(Number); e.dock = dock(G, p);
  if (e.dock) rest(G, p); if (p.course && near(p, W.pos[p.course])) p.course = null; while (leg(p) && !leg(p).waves && near(p, leg(p))) step(p, e); hand(G, p, e); spy(G, p, e); if (waiting(G, p)) { e.found = true; arrive(G, p); } return e;
}
// Mining (owner, Dec 25, 2026): fly into an asteroid field or a cloud yourself and roll. You don't know what you'll get: minerals, gold, or pirates. A cloud is more unknown: there can be asteroids in there too.
const DIG = { rocks: [0, 'pirates', 'pirates', 500, 500, 500, 3000], nebula: [0, 'pirates', 'pirates', 'pirates', 'rocks', 1000, 5000] };      // first-pass numbers
const ground = (G, p) => { const k = D.key(p.c, p.r), W = G.W; return dock(G, p) || W.lane.has(k) ? null : W.rocks.has(k) ? 'rocks' : W.cloud.has(k) ? 'nebula' : null; };
const digs = G => { const p = me(G); return G.over === null && !p.acted && !p.fight && !p.run && !p.foe && !waiting(G, p) ? ground(G, p) : null; };
function dig(G, d) {
  const p = me(G), z = digs(G); if (!z) return null; const e = { z, dice: [d(6)] }; let r = DIG[z][e.dice[0]]; if (r === 'rocks') { e.rocks = true; e.dice.push(d(6)); r = DIG.rocks[e.dice[1]]; }
  p.acted = true; if (z === 'nebula') spy(G, p, e, 6); if (r === 'pirates') { e.foe = r; p.foe = { left: H.WAVE, z }; p.flown = true; } else { e.got = r; e.gold = r > 1000; p.credits += r; } return e;
}
const LOOT = 500, HURT = 10, SHOOT = 4, REGEN = NUM.shieldBack;                                                       // shields come back a little each turn you're not in a pirate fight (owner; 5 is a first pass)
function face(G, d, how) {                                                                   // a pirate wave, ten ships: roll three times, each hit takes out half. Two hits out of three and you win; one hit counts next turn (owner)
  const p = me(G), f = p.foe; if (!f || p.acted) return null; if (how === 'boost') { if (p.boosts < 1) return null; p.boosts--; p.foe = null; return { boost: true, foe: f }; }
  if (how === 'slip') { if (p.mines < NUM.mineSlip) return null; p.mines -= NUM.mineSlip; p.acted = true; const e = { slip: true, dice: [d(6)], foe: f, lost: 0 }; if (e.dice[0] >= NUM.slipNeeds) { p.foe = null; e.away = true; return e; } e.lost = HURT; const a = Math.min(p.shield, HURT); p.shield -= a; p.hull = Math.max(0, p.hull - HURT + a); e.wing = tear(p, HURT - a, d); if (!p.hull) { lost(G, p); e.lostShip = true; } return e; }   // mines behind you to get away without a boost (owner)
  const mined = how === 'mines'; if (mined) { if (p.mines < NUM.mineGroup) return null; p.mines -= NUM.mineGroup; f.left -= H.HIT; }                  // mines hit a whole group (owner): half the wave, then you roll the rest
  const e = { dice: [], foe: f, lost: 0, mined }; p.acted = true; for (let i = 0, k = guns3(p); i < k && f.left > 0; i++) { const n = d(6); e.dice.push(n); if (n >= hits(p)) f.left -= H.HIT; else e.lost += HURT; }
  const a = Math.min(p.shield, e.lost); p.shield -= a; p.hull = Math.max(0, p.hull - e.lost + a); e.wing = tear(p, e.lost - a, d); e.left = f.left; if (!p.hull) { lost(G, p); e.lostShip = true; } else if (f.left <= 0) { p.foe = null; e.win = true; e.loot = LOOT; p.credits += LOOT; } return e;
}
function step(p, e) {                                                                        // this part of the mission is done
  const j = p.job; p.at++; p.stage = 0; p.left = H.WAVE; if (leg(p)) { p.leg = leg(p); return; } p.job = p.leg = null; if (BIG[j.id]) { p.hold.push(j); e.got = j; } else if (j.kind === 'board') e.pay = [...(e.pay || []), j]; else if (j.kind === 'escort') { e.pay = [...(e.pay || []), j]; e.cargo = true; } else { p.hold.push(j); e.got = j; }
}
// The royal flush (owner, by voice, Dec 27, 2026): hold both of the other sides' leaders while your own is free. The rest of the star system collapses, your side controls it, and you win
const holds = (G, s) => SIDES[s].prey.every(k => G.big[k] && (G.jail || {})[k] === s), mine = s => Object.keys(BIG).find(k => BIG[k].f === s), flush = (G, p) => { const w = holds(G, p.side) && !G.big[mine(p.side)] ? p.side : Object.keys(SIDES).find(s => holds(G, s) && !G.big[mine(s)] && G.P.some(q => q.side === s)); if (w) { G.over = G.P.indexOf(w === p.side ? p : G.P.filter(q => q.side === w).sort((a, b) => b.points - a.points)[0]); G.sweep = true; } else if (Object.keys(BIG).filter(k => G.P.some(q => side(q).prey.includes(k))).every(k => G.big[k] && ((G.freed || {})[k] >= RESCUES || !G.P.some(q => q.side === BIG[k].f)))) G.over = G.P.indexOf([...G.P].sort((a, b) => b.points - a.points || b.credits - a.credits)[0]); };   // every leader caught for good and nobody holds the flush: the most points wins
function hand(G, p, e) {                                                                     // payday
  const d = dock(G, p), list = [...(e.pay || []), ...(homes(p).includes(d) ? p.hold.splice(0) : [])]; e.paid = 0; e.jobs = list;
  for (const j of list) { e.paid += j.pay; if (j.rank >= p.rank && p.rank < 3) { p.rank++; e.rank = p.rank; } p.points += BIG[j.id] ? POINTS : Math.min(2, j.rank) + 1; if (BIG[j.id]) { G.big[j.id] = p.name; (G.jail = G.jail || {})[j.id] = p.side; } if (j.free && G.big[j.free]) { G.big[j.free] = null; (G.freed = G.freed || {})[j.free] = (G.freed[j.free] || 0) + 1; flee(G, j.free); e.freed = j.free; } } p.credits += e.paid; if (list.length) flush(G, p); return e;
}
const canRoll = G => { const p = me(G); return G.over === null && !p.job && p.rolled < 2 && !p.flown && !p.acted && homes(p).includes(dock(G, p)); };
const cloudOf = (G, s) => G.W.pos[G.hid[sys(me(G))][s]].n.replace(/^The /, ''), spot6 = (G, d2) => { const p = me(G), Y = sys(p) === 'solara' ? null : SYS[p.sys], at = Y ? Y.sectors[d2 - 1] : side(p).spots[SECTORS[d2 - 1]] || SECTORS[d2 - 1]; return at === (G.hid[sys(p)] || {})[p.side] ? 'gate-' + (Y ? 'rimgate' : 'veranthos') : at; };   // never your own carrier's cloud
function send(G, j, h, d2) { const b = hides(G)[j.id][h], ship = b.at && b.at.startsWith('carrier'), at = G.W.pos[b.at || spot6(G, d2)]; if (ship) G.found[G.where + BIG[j.id].f] = true; return Object.assign(j, { place: h, wrong: h !== G.hide[j.id], deck: b.deck, map: b.map, hull: ship ? 'carrier' : b.at ? null : 'capital', base: b.at && !ship ? b.n : '', where: ship ? b.n + ' in the ' + cloudOf(G, BIG[j.id].f) : b.n + (b.at ? ' on ' : ' at ') + at.n.replace(/^The /, ''), legs: [{ ...at, t: 'Board', kind: 'board', waves: 1 }] }); }
const talks = G => { const p = me(G); return !!(p.job && p.job.wrong && p.run && !p.run.over && !p.run.fight && p.run.keys.includes('O')); };   // beat the guard with the first key card and he talks
function talk(G, d2) {                                                                       // wrong place: now you know where they are, and you're back in your ship
  if (!talks(G)) return null; const p = me(G), j = p.job, from = hides(G)[j.id][j.place].n; send(G, j, G.hide[j.id], d2); G.known[j.id] = true; p.at = 0; p.leg = j.legs[0]; p.run = null; p.fight = false; p.rolls = 0; p.flown = p.acted = true; return { j, from };
}
function mission(G, board, d1, d2, who, place) {                                                         // roll 1: the mission. Roll 2: where it is
  const p = me(G); if (!canRoll(G) || board === 'board' && !who && !bigShip(p)) return null; let [what, rank, pay] = BOARD[board].rows[d1 - 1]; const S = side(p), Y = sys(p) === 'solara' ? null : SYS[p.sys], at6 = spot6(G, d2);
  if (what === 'kraeg') { what = who || ready(p) && free3(G)[0]; if (!what || !free3(G).includes(what)) { what = S.bounties[2]; rank = 2; pay = 25000; } else pay = BIGPAY; } else if (board === 'bounty') { what = S.bounties[rank]; if (G.P.some(q => q.img === what)) what = S.bounties.find(b => !G.P.some(q => q.img === b)) || 'orion-vanguard'; } const P = G.W.pos, j = { id: what, rank, pay, name: what, d1, d2 };
  if (BIG[what]) { const h = place === undefined ? G.known[what] ? G.hide[what] : coin() : place; Object.assign(j, { kind: 'board', name: BIG[what].n }); send(G, j, h, d2); }
  else if (board === 'bounty') { const t = H.JOBS.find(x => x.id === what); Object.assign(j, { kind: 'bounty', name: t ? t.name : WHO[what], legs: [{ ...P[at6], kind: 'bounty', waves: 2 }] }); j.where = j.legs[0].n; }
  else if (board === 'board') { const raid = Y && what === 'destroy' ? Y.raid[S.base][Math.min(rank, 2) - 1] : null, at = P[raid ? raid[1] : what === 'destroy' ? 'new-terra' : at6]; const hull = what === 'destroy' ? null : G.random ? 'capital' : R.hull(S.ship, what, rank); Object.assign(j, { kind: 'board', hull, ...(raid ? { map: raid[0], base: raid[2] } : {}), deck: what === 'destroy' ? S.base : S.ship, name: { rescue: 'Rescue the hostage', destroy: 'Destroy the facility', capture: 'Capture the target' }[what], where: raid ? raid[2] : (what === 'destroy' ? 'the ' + (S.base === 'base' ? ['Old Mine', 'Foundry Shaft', 'Cold Store'] : ['Research Dome', 'Foundry Shaft', 'Relay Bunker'])[Math.min(rank, 2)] + ' on ' : 'the ' + R.siteName(hull === 'capital' ? S.ship : S.ship + '/' + hull) + ' at ') + at.n, legs: [{ ...at, t: 'Board', kind: 'board', waves: 1 }] }); }
  else {
    let [a, b] = (Y ? Y.lanes[d2 - 1] : LANES[d2 - 1]).map(x => (Y ? (Y.swap || {})[p.side] || {} : S.swap)[x] || x); if (near(p, P[b]) && !b.startsWith('gate') && b !== 'warp-gate') [a, b] = [b, a]; const path = G.W.route(a, b), n = 1, at = f => path[Math.round((path.length - 1) * f)], esc = what.startsWith('Escort'); j.kind = esc ? 'escort' : 'raid'; j.where = P[a].n + ' to ' + P[b].n;
    j.legs = esc ? [...(near(p, P[a]) ? [] : [{ ...P[a], t: 'Pick up' }]), { ...at(.5), n: 'the trade lane', t: 'Ambush', kind: 'wave', waves: 1 }, { ...P[b], t: 'Deliver' }] : [{ ...at(.5), n: 'the transport', t: 'Transport', kind: 'wave', waves: n }];
  }
  Object.assign(p, { course: null, job: j, at: 0, leg: j.legs[0], stage: 0, left: H.WAVE, done: null, rolled: p.rolled + 1 }); return j;
}
function preview(G, board) {                                                    // the mission board: what every number on both dice means for this pilot, without rolling
  const p = me(G); if (!canRoll(G) || board === 'board' && !bigShip(p)) return null; const keep = { ...p }, found = { ...G.found }, back = () => { for (const k in p) if (!(k in keep)) delete p[k]; Object.assign(p, keep); G.found = { ...found }; };
  const a = [], b = []; for (let i = 1; i < 7; i++) { const j = mission(G, board, i, 1); back(); a.push({ name: j.name, rank: j.rank, pay: j.pay, big: !!BIG[j.id], id: j.id }); } for (let i = 1; i < 7; i++) { const j = mission(G, board, 1, i); back(); b.push(j.where); } return { a, b };
}
const bigShip = p => p.level >= H.NUKE_LEVEL;                                                // a capital ship's shield takes a nuke (owner), and only a level 8 ship can carry one
const shielded = p => { const l = leg(p); return !!l && l.kind === 'board' && !p.run && !p.job.deck.startsWith('base') && (p.job.hull || 'capital') === 'capital'; };   // smaller ships have no shield like that
const ready = p => p.rank === 3 && p.mark === 2 && p.gun.tier === 2 && p.suit === 2 && p.arm === 2;       // a boss takes S rank, a Mark Three ship, a High cannon and Mark Three pilot gear (owner: your level 3 ship and your level 3 gear)
function hunt(G, d2, who, place) { const p = me(G); return canRoll(G) && ready(p) && free3(G).includes(who) ? mission(G, 'bounty', 6, d2, who, place) : null; }   // an S rank pilot can go straight for Lord Kraeg
// Rescue your own leader once somebody has brought them in (owner, Dec 26, 2026). They're in the cells of the capital ship of whoever caught them. Get them out and they hide somewhere new
const jailed = G => { const p = me(G), k = Object.keys(BIG).find(q => BIG[q].f === p.side); return k && G.big[k] ? k : null; }, RESCUES = 1, canFree = G => { const p = me(G), k = jailed(G); return k && ((G.freed || {})[k] || 0) < RESCUES && sys(p) === G.where && canRoll(G) && bigShip(p) && !G.P.some(q => q.job && q.job.free === k) ? k : null; };
function rescue(G, d2) {
  const k = canFree(G), p = me(G); if (!k) return null; const S = side(p), deck = JAIL[(G.jail || {})[k]] || JAIL[Object.keys(SIDES).find(s => s !== p.side)], at = G.W.pos[spot6(G, d2)], j = { id: 'rescue', free: k, rank: 2, pay: BIGPAY, name: 'Rescue ' + BIG[k].n, d1: 6, d2, kind: 'board', hull: 'capital', deck, where: 'the ' + R.siteName(deck) + ' at ' + at.n, legs: [{ ...at, t: 'Board', kind: 'board', waves: 1 }] };
  Object.assign(p, { course: null, job: j, at: 0, leg: j.legs[0], stage: 0, left: H.WAVE, done: null, rolled: p.rolled + 1 }); return j;
}
function drop(G) { const p = me(G); if (!p.job) return false; p.job = p.leg = p.run = null; p.fight = false; p.rolls = 0; return true; }
function settle(G, p, e) {                                                                   // after a roll, a shot, a kit or a nuke
  if (!e) return e; p.acted = true; if (p.done === 'lost') { lost(G, p); e.lostShip = true; } else if (p.done === 'won') { p.done = null; e.part = true; step(p, e); } if (p.rolls < 1) p.fight = false; return e;
}
const inFight = f => (G, ...a) => { const p = me(G); return p.fight ? settle(G, p, f(p, ...a)) : null; };
const shoot = inFight(H.roll), blast = inFight(H.shot), nuke = inFight(H.nuke);
function kit(G, k, d) { const p = me(G); if (p.run) return null; if (p.fight) return settle(G, p, H.use(p, k, d)); const at = k === 'repair' ? 'hull' : 'shield', top = H.full(p)[at]; if (p.acted || !p[k] || p[at] >= top) return null; p[k]--; p[at] = Math.min(top, p[at] + H.KIT); p.acted = true; return { kit: k }; }
function lost(G, p) { p.sys = p.baseSys || 'solara'; const h = world4(G, p).pos[p.base || 'liberty-hub']; if (p === me(G)) G.W = world4(G, p);                             // back at the last place you docked (owner)
  p.job = p.leg = p.run = p.course = p.foe = null; p.chase = null; p.clear = false; for (const j of p.hold) if (BIG[j.id]) flee(G, j.id); p.hold = []; p.done = null; p.fight = false; p.rolls = 0; p.c = h.c; p.r = h.r; fresh(p); p.boosts = Math.min(1, p.boosts); p.form = 'ship'; p.wings = [0, 0]; p.racks = [0, 0]; p.guns = [null, null]; p.use = ['rack', 'rack']; refit(p); }
// ---- shop
function price(G, w) {
  const p = me(G), m = D.MARKS[p.mark]; if (w === 'mark') return p.mark < 2 ? { n: 1, cost: UPGRADE[p.mark + 1] } : { n: 0, cost: 0 };
  if (GEAR[w]) return p[w] < Math.min(2, p.mark) ? { n: 1, cost: GEAR[w][p[w] + 1] } : { n: 0, cost: 0 }; if (w === 'wing') return { n: p.wings.filter(v => !v).length && p.hull / H.full(p).hull > NUM.wings[p.wings.some(v => v) ? 0 : 1] ? 1 : 0, cost: WING[p.mark] }; if (w === 'rack') return { n: [0, 1].some(i => p.wings[i] && !p.racks[i]) ? 1 : 0, cost: RACK[p.mark] }; if (w === 'gen') return p.gen <= p.mark ? { n: 1, cost: GEN[p.gen] } : { n: 0, cost: 0 };   // up to your ship's mark
  if (w.startsWith('gun:')) { const [, t, k] = w.split(':'), g = H.GUNS[t]; return +k > p.mark || (p.gun.type === t && p.gun.tier === +k) ? { n: 0, cost: 0 } : { n: 1, cost: g.price[+k] - H.GUNS[p.gun.type].price[p.gun.tier] / 2 }; }   // the old cannon resells at half
  if (w === 'boost') return { n: p.boosts < m.boosts ? 1 : 0, cost: BT.N.battery[p.boosts] || 0 };
  if (w.startsWith('wg:')) { const [, i, t] = w.split(':'), g = (p.guns || [])[i]; return !p.wings[i] || g && g.type === t && g.tier >= p.mark ? { n: 0, cost: 0 } : { n: 1, cost: H.GUNS[t].price[p.mark] / 2 }; }   // a cannon for a wing: half the price of a core cannon, and one die less (first pass)
  if (w === 'fix') { if (![...homes(p), ...(p.side === 'Unity' ? ['liberator-freeport', 'liberator-relay'] : [])].includes(dock(G, p))) return { n: 0, cost: 0 }; const n = dent(p), can = Math.floor(p.credits / FIX); return { n: Math.min(n, Math.max(can, Math.min(n, 10))), cost: FIX * Math.min(n, Math.max(can, Math.min(n, 10))) }; }
  const n = { missile: Math.min(10, 30 - p.missiles), mine: Math.min(10, m.mines - p.mines), super: p.supers < H.SUPER_MAX ? 1 : 0, kit: p.repair + p.shieldfix < 4 ? 1 : 0, jam: (p.jams || 0) < JAMS ? 1 : 0, nuke: p.level >= H.NUKE_LEVEL && p.nukes < H.NUKE_MAX ? 1 : 0 }[w], ten = w === 'missile' || w === 'mine'; return { n, cost: ten ? Math.ceil(SHOP[w] * n / 10) : SHOP[w] };
}
function buy(G, w) {
  const p = me(G), q = price(G, w); if (!dock(G, p) || q.n < 1 || q.cost > p.credits) return false; p.credits -= q.cost; if (w === 'fix') { const a = Math.min(q.n, H.full(p).hull - p.hull); p.hull += a; p.shield += q.n - a; return true; }
  if (w.startsWith('gun:')) { const [, type, k] = w.split(':'); p.gun = { type, tier: +k }; } else if (GEAR[w]) p[w]++; else if (w === 'gen') { p.gen++; p.shield += 10; } else if (w === 'missile') p.missiles += q.n; else if (w === 'mine') p.mines += q.n; else if (w === 'wing') { p.wings[p.wings[0] ? 1 : 0] = 1; refit(p); } else if (w === 'rack') { p.racks[p.wings[0] && !p.racks[0] ? 0 : 1] = 1; refit(p); } else if (w === 'boost') p.boosts++; else if (w.startsWith('wg:')) { const [, i, type] = w.split(':'); p.guns[i] = { type, tier: p.mark }; p.use[i] = 'gun'; refit(p); } else if (w === 'super') p.supers++; else if (w === 'jam') p.jams = (p.jams || 0) + 1; else if (w === 'nuke') p.nukes++; else if (w === 'kit') { if (p.repair <= p.shieldfix) p.repair++; else p.shieldfix++; }
  else { const m0 = D.MARKS[p.mark]; p.mark++; p.level = LEVEL[p.mark]; const m = D.MARKS[p.mark]; p.mines += m.mines - m0.mines; p.wings = [1, 1]; p.racks = [1, 1]; refit(p); mend(p); } return true;
}
// ---- pilot against pilot: a duel game around the two of them, for one volley
const who = (G, i) => i >= 100 ? G.foes[i - 100] : G.P[i], friends = (G, a, b) => !G.rivals && !a.npc && !b.npc && a.side === b.side;                       // the same side is an alliance (owner, Dec 29, 2026)
// Two pilots in a fight: only somebody from their own alliance can join in, or it wouldn't be fair (owner). Cybermorphs don't care
const busyWith = (G, q, p) => { const v = q.vs; if (!v || v.r !== G.round || v.i >= 100) return false; const o = G.P[v.i]; return !!o && o !== p && !o.out && !friends(G, o, p); };
function targets(G) { const p = me(G); if (G.over !== null || p.acted || p.fight || p.run || p.foe || dock(G, p)) return []; return [...G.P.map((q, i) => i).filter(i => i !== G.turn && sys(G.P[i]) === sys(p) && !G.P[i].out && !friends(G, p, G.P[i]) && !dock(G, G.P[i]) && !waiting(G, G.P[i]) && !busyWith(G, G.P[i], p) && D.cheb(p, G.P[i]) <= D.RANGE), ...(G.foes || []).map((q, i) => i + 100).filter(i => sys(who(G, i)) === sys(p) && D.cheb(p, who(G, i)) <= D.RANGE)]; }
function engage(G, i) { if (!targets(G).includes(i)) return null; const p = me(G), q = who(G, i); p.acted = p.flown = true; p.vs = { i, r: G.round }; if (!q.npc) { q.vs = { i: G.turn, r: G.round }; q.mad = G.turn; } return { a: p, b: q, n: 1 }; }
const hid = (G, q) => world4(G, q).map.cover.has(D.key(q.c, q.r));
function hit(G, c, s, r, d) {                                                    // one attack of the chain lands: c.a fires, c.b answers. Then they swap, if the other one fires back
  const h0 = c.b.hull, e = BT.land(null, s, c.a, c.b, r, d, hid(G, c.b)); e.last = c.n >= BT.N.chain; if (e.dead) e.fall = fall(G, c.b, c.a); else { e.wing = tear(c.b, h0 - c.b.hull, d); e.back = !e.last && (r.move === 'turn' || r.move === 'fire'); if (e.back) { c.n++; [c.a, c.b] = [c.b, c.a]; } } return e;
}
function fall(G, b, a) {                                                         // a ship is destroyed
  const e = { took: [], freed: [], loot: 0 }; if (b.npc) { G.foes.splice(G.foes.indexOf(b), 1); if (!a.npc) { a.credits += e.loot = MORPH.pay; a.points++; } return e; }
  b.mad = null; if (!a.npc) { e.freed = b.hold.filter(j => BIG[j.id] && !side(a).prey.includes(j.id)); e.took = b.hold.filter(j => !e.freed.includes(j)); a.hold.push(...e.took); b.hold = e.freed.slice(); } lost(G, b); b.out = OUT; b.acted = b.flown = true; return e;
}
function skirmish(G, c, d) { const L = []; for (let k = 0; k < BT.N.chain; k++) { const s = BT.volley(c.a), r = BT.answer(s, c.a, c.b, c.n >= BT.N.chain), a = c.a, b = c.b, e = hit(G, c, s, r, d); L.push({ a, b, e }); if (e.dead || !e.back) break; } return L; }   // the whole chain, played by the computer
// Cybermorphs (owner, Dec 29, 2026): a danger to everybody. One turns up now and then, hunts the nearest pilot who isn't docked, and attacks at the end of the round. First-pass numbers
const MORPH = { from: 3, odds: .12, most: 2, rest: 3, move: 10, pay: 3000 };
function morphs(G, d = n => 1 + Math.floor(Math.random() * n)) {
  G.foes = G.foes || []; G.raids = []; if (G.round >= MORPH.from && G.foes.length < (G.round > 9 ? MORPH.most : 1) && d(100) <= MORPH.odds * 100) { const edge = d(4), v = d(46), at = [[v, 1], [46, v], [v, 46], [1, v]][edge - 1], y = G.where || 'solara'; if (!G.WS[y].map.solid.has(D.key(...at))) G.foes.push({ npc: 1, name: 'Cybermorph', side: 'Cybermorph', sys: y, img: 'cybermorph', c: at[0], r: at[1], mark: 1, gen: 0, mech: 1, shield: 30, hull: 60, gun: { type: 'laser', tier: 0 }, missiles: 24, mines: 0, boosts: 0, supers: 0, jams: 1, nukes: 0, wings: [1, 1], racks: [1, 1], guns: [null, null], use: ['rack', 'rack'], hold: [], form: 'ship', on: { missiles: true, jam: true }, born: G.round }); }
  G.foes.forEach((f, k) => { if (f.born === G.round || f.quiet > G.round) return; f.form = 'ship'; const map = G.WS[sys(f)].map, prey = G.P.map((q, i) => ({ q, i })).filter(({ q }) => sys(q) === sys(f) && !q.out && !q.run && !dock(G, q)).sort((a, b) => D.cheb(f, a.q) - D.cheb(f, b.q))[0]; if (!prey) return;
    for (let n = 0; n < MORPH.move && D.cheb(f, prey.q) > 4; n++) { let b = null; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const c = f.c + i, r = f.r + j; if (!i && !j || c < 0 || r < 0 || c > 47 || r > 47 || map.solid.has(D.key(c, r))) continue; const v = Math.hypot(c - prey.q.c, r - prey.q.r); if (!b || v < b.v) b = { v, c, r }; } f.c = b.c; f.r = b.r; } if (D.cheb(f, prey.q) <= D.RANGE && !waiting(G, prey.q)) { f.quiet = G.round + MORPH.rest; G.raids.push([k, prey.i]); } });
}
const raid = (G, [k, i]) => { const f = G.foes[k], q = G.P[i]; return f && q && !q.out && !dock(G, q) ? { a: f, b: q, n: 1 } : null; };
// ---- the computer pilot
const prey = G => { const p = me(G), rich = bigShip(p) && (p.nukes || p.credits >= SHOP.nuke); for (const k of free3(G)) { const seen = G.found[G.where + BIG[k].f], o = [G.known[k] ? G.hide[k] : seen ? rich ? coin() : 1 + Math.floor(Math.random() * 2) : rich ? Math.floor(Math.random() * 2) : 1]; if (o[0] || rich) return k + ':' + o[0]; } return null; };
function wants(G) {
  const p = me(G), can = w => { const q = price(G, w); return q.n > 0 && q.cost <= p.credits ? q.cost : 0; }, spare = p.credits; if (can('wing')) return 'wing'; if (can('rack')) return 'rack'; if (dent(p) >= 20 && can('fix')) return 'fix'; if (can('missile') && p.missiles < 25) return 'missile'; if (p.rank > 1 && !p.jams && can('jam') && spare > 4000) return 'jam'; if (can('kit') && spare > 8000) return 'kit'; if (can('boost') && spare > 3 * price(G, 'boost').cost) return 'boost'; if (p.rank > 0 && !p.guns[1] && p.mark && can('wg:1:laser') && spare > 12000) return 'wg:1:laser';
  if (p.mark < p.rank && can('mark') && spare > price(G, 'mark').cost + 1000) return 'mark'; const worth = g => H.gunDice(g)[0] * (H.gunDice(g)[1] + 1);
  let b = null; for (const t in H.GUNS) for (let k = Math.max(0, p.mark - 1); k <= p.mark; k++) { const c = can('gun:' + t + ':' + k), w = worth({ type: t, tier: k }); if (c && c < spare - 1500 && w > worth(p.gun) && (!b || w > b.w)) b = { w, k: 'gun:' + t + ':' + k }; } if (b && (p.mark >= p.rank || p.mark === 2)) return b.k; if (p.mark >= Math.min(2, p.rank)) for (const k of ['suit', 'arm', 'gen', 'mech']) { const c = can(k); if (c && spare > c + (k === 'suit' || k === 'arm' ? 1000 : 9000)) return k; }
  if (p.rank === 3 && p.mark === 2) { if (can('nuke') && p.nukes < H.NUKE_MAX && spare > 9000) return 'nuke'; if (can('super') && spare > 4000) return 'super'; } return null;
}
const heavy = (p, q) => q.shield <= 15 ? p.nukes > 1 ? 'nuke' : p.supers && q.mines < 3 ? 'super' : undefined : undefined;   // the computer saves the big ones for a ship with its shield nearly gone
function think(G) {
  const p = me(G); if (p.run) return { do: 'aboard' };
  if (p.foe) { if (p.acted) return { do: 'end' }; if (p.boosts && (p.hold.length || p.shield + p.hull <= 40)) return { do: 'face', how: 'boost' }; if (p.shield + p.hull <= 2 * HURT) { if (p.shieldfix && p.shield < H.full(p).shield) return { do: 'kit', k: 'shieldfix' }; if (p.repair && p.hull < H.full(p).hull) return { do: 'kit', k: 'repair' }; } return { do: 'face', how: p.foe.left > H.HIT && p.mines >= NUM.mineGroup + 4 ? 'mines' : 'fight' }; }
  if (p.fight && quick(p)) { if (p.shield + p.hull <= MISS) { if (p.shieldfix && p.shield < H.full(p).shield) return { do: 'kit', k: 'shieldfix' }; if (p.repair && p.hull < H.full(p).hull) return { do: 'kit', k: 'repair' }; } return { do: 'try', x: need(p) > 4 && p.nukes ? 'nuke' : need(p) > 3 && p.supers ? 'super' : '' }; }
  if (p.fight) { const b = H.boss(p), low = p.hull + p.shield <= (b ? H.BOSS[p.job.rank].gun[0] * H.BOSS[p.job.rank].gun[1] * .8 : 20); if (low && !(b && p.left < 9)) { if (p.shieldfix && p.shield < H.full(p).shield) return { do: 'kit', k: 'shieldfix' }; if (p.repair && p.hull < H.full(p).hull) return { do: 'kit', k: 'repair' }; } if (p.nukes && p.rolls === H.ROLLS && p.left > (b ? 25 : 5)) return { do: 'nuke' }; return b ? { do: 'shot', big: p.supers > 0 && p.left > 12 } : { do: 'roll' }; }
  if (p.job && !p.job.free && p.rolled && !p.flown && (p.job.rank > p.rank + (p.rank === 0 && p.mark && p.job.kind !== 'board' ? 1 : 0) || (p.job.rank < p.rank && p.rolled < 2))) return { do: 'drop' }; if (p.acted) return { do: 'end' };
  if (dock(G, p) && shielded(p) && !p.nukes) { const q = price(G, 'nuke'); if (q.n && q.cost <= p.credits) return { do: 'buy', w: 'nuke' }; return { do: 'drop' }; }
  if (dock(G, p)) { let pick; const w = wants(G); if (w) return { do: 'buy', w }; if (canRoll(G) && !p.hold.length) return { do: 'mission', b: canFree(G) && p.rank > 1 && (p.nukes || p.credits >= SHOP.nuke) && (holds(G, p.side) || Math.random() < .5) ? 'free' : ready(p) && (pick = prey(G)) ? 'hunt:' + pick : !p.rolled && p.rank < 3 && bigShip(p) && (p.nukes || p.credits >= 5000) && Math.random() < .35 ? 'board' : p.rank < 2 && p.credits < 1500 ? 'lane' : 'bounty' }; }
  const T = targets(G), fit = p.missiles > 8 && p.hull > H.full(p).hull * .6, t = T.filter(i => i < 100 && (G.P[i].hold.length || G.P[i].hull < 30 || Math.random() < .3 && G.P[i].hull + G.P[i].shield <= p.hull + p.shield + 10)).sort((a, b) => G.P[b].hold.length - G.P[a].hold.length); if (t.length && !p.hold.length && fit) return { do: 'attack', i: t[0] };
  const cy = T.find(i => i >= 100); if (cy && fit && p.mark && !p.hold.length && (who(G, cy).hull < 40 || Math.random() < .5)) return { do: 'attack', i: cy };
  if (p.mad != null) { const i = p.mad; p.mad = null; if ((G.P[i].human || Math.random() < .5) && T.includes(i) && fit) return { do: 'attack', i }; }   // shot at: shoot back
  if (!p.flown) { const g = way(G), q = g ? routes(G, g) : {}, c = q.around && (p.hold.length || p.shield + p.hull <= 40) ? q.around : q.thru; if (c) return { do: 'fly', k: c.k, cells: c.cells, safe: c === q.around }; } if (digs(G) && !p.hold.length && p.shield + p.hull > 40) return { do: 'dig' }; return { do: 'end' };
}
// Through a jump gate. It takes the whole turn, and you finish or drop your mission first. What you're bringing in comes along
const gate = G => { const p = me(G), id = Object.keys(JUMP).find(k => G.W.pos[k] && near(p, G.W.pos[k])); return id && G.WS[JUMP[id][0]] && G.over === null && !p.job && !p.acted && !p.fight && !p.run && !p.foe ? { id, to: JUMP[id][0], n: SYS[JUMP[id][0]].n } : null; };
function jump(G) { const g = gate(G), p = me(G); if (!g) return null; p.sys = g.to; G.W = world4(G, p); const q = G.W.pos[JUMP[g.id][1]]; Object.assign(p, { c: q.c, r: q.r, course: null, chase: null, clear: false, acted: true, flown: true }); const e = { to: g.to, first: !p.been }; p.been = true; return e; }
// ---- keep a game for later: everything but the board itself, which never changes
const CARD = Object.fromEntries(CARDS.map(c => [c.id, c]));
function pack(G) { return JSON.stringify({ ...G, W: undefined, WS: undefined }, (k, v) => v instanceof Set ? { $set: [...v] } : v instanceof Map ? { $map: [...v] } : k === 'cards' && v && !Array.isArray(v) ? Object.keys(v).filter(i => i.includes('#')) : v); }
function unpack(WS, s) {
  WS = WS.pos ? { solara: WS } : WS; const W = WS.solara;
  const G = JSON.parse(s, (k, v) => v && v.$set ? new Set(v.$set) : v && v.$map ? new Map(v.$map) : v); G.WS = WS; G.W = W; G.where = G.where || 'solara'; if (!G.hid) { G.hid = { solara: { Imperium: 'violet-reach', Orion: 'frost-veil', Unity: 'lantern-cloud' } }; for (const p of G.P) if (p.side === 'Imperium' && !DOCKS.includes(p.base)) p.base = 'carrier-imperium'; } park(G); G.W = world4(G, me(G)); G.big = G.big || { kraeg: null, rynn: null, voss: null }; if (!G.hide) conceal(G); G.P.forEach(p => { p.points = p.points || 0; p.side = p.side || 'Unity'; for (const k of ['suit', 'arm', 'mech', 'gen']) p[k] = p[k] || 0; refit(p); });
  for (const p of G.P) if (p.run) { const r = p.run, own = r.cards; r.rnd = Math.random; r.cards = Object.fromEntries(CARDS.filter(c => c.deck === r.deck.split('-')[0]).map(c => [c.id, c])); for (const id of own) { const src = id.split('#')[0]; r.cards[id] = { ...CARD[src], id, src }; } for (const q of r.placed) if (!r.cards[q.id]) r.cards[q.id] = CARD[q.id]; }
  return G;
}
const api = { NUM, H, D, R, pack, unpack, boarded, quick, need, bonus, hits, attempt, MISS, LANE, SHOP, UPGRADE, UNITY, DOCKS, SIDES, side, homes, docks, BOARD, LANES, SECTORS, world, game, me, dock, leg, goal, way, waiting, end, reach, path, track, dent, FIX, ways, fly, dig, digs, DIG, canRoll, mission, preview, hunt, talks, talk, hides, carriers, cloudOf, holds, RESCUES, BIG, free3, SYS, sys, gate, jump, world4, WING, RACK, SIDE2, guns3, refit, JAMS, OUT, rescue, canFree, jailed, shielded, bigShip, ready, GEAR, GEN, UPGRADE, drop, shoot, blast, nuke, kit, price, buy, targets, who, friends, engage, hit, skirmish, raid, MORPH, BT, think, course, routes, zone, ZONE, SHOOT, face };
if (node) module.exports = api; else root.GAME = api;
})(this);
