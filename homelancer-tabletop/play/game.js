// Homelancer Tabletop, the Solara test game. Ship fights come from ../bounty/rules.js, ship against ship from ../duel/rules.js.
(function (root) {
'use strict';
const node = typeof module !== 'undefined', H = node ? require('../bounty/rules.js') : root.HUNT, D = node ? require('../duel/rules.js') : root.DUEL;
const LANE = 4, SHOP = { missile: 10, mine: 60, nuke: 400, kit: 100 }, UPGRADE = [0, 3000, 7000], LEVEL = [4, 8, 12];
const AT = { vexa: ['lantern-cloud'], garrik: ['crossing-rocks'], nyx: ['outer-drift'], kraeg: ['violet-reach'], escort: ['liberty-crossing'], convoy: ['liberty-crossing', 'gate-veranthos'] };
const TO = { escort: 'liberator-freeport', convoy: 'haven-station' }, UNITY = ['liberty-hub', 'haven-station'], DOCKS = [...UNITY, 'liberator-freeport'];
const near = (p, q) => D.cheb(p, q) <= 1;
function world(S) {
  const map = D.terrain(S.places), pos = {}, lane = new Set(); S.places.forEach(p => { pos[p.id] = { c: Math.floor((p.x - 1) * D.Q), r: Math.floor((p.y - 1) * D.Q), n: p.n }; });
  for (const [a, b] of S.lanes) { const p = pos[a], q = pos[b], n = Math.max(Math.abs(p.c - q.c), Math.abs(p.r - q.r)); for (let i = 0; i <= n; i++) lane.add(D.key(Math.round(p.c + (q.c - p.c) * i / n), Math.round(p.r + (q.r - p.r) * i / n))); }
  return { map, pos, lane };
}
function fresh(p) { Object.assign(p, { hull: 4, shield: 2, missiles: 30, mines: D.MARKS[p.mark].mines, boosts: D.MARKS[p.mark].boosts, tubes: D.MARKS[p.mark].tubes, repair: 2, shieldfix: 2, nukes: 0 }); }
const pilot = (W, name, human) => { const p = { name, human, rank: 0, mark: 0, level: 4, credits: 0, c: W.pos['liberty-hub'].c, r: W.pos['liberty-hub'].r, job: null, stage: 0, left: 10, rolls: 0, used: 0, done: null, hold: [] }; fresh(p); return p; };
function game(W, list) { const G = { W, P: list.map(([n, h]) => pilot(W, n, h)), turn: 0, over: null, round: 1 }; begin(G); return G; }
const me = G => G.P[G.turn];
const dock = (G, p) => DOCKS.find(d => near(p, G.W.pos[d])) || null;
const stop = p => p.job ? AT[p.job.id][p.job.kind === 'escort' ? p.stage : 0] : null;       // where the next fight waits
function goal(G, p) {                                                                        // the place to fly to now
  if (p.job) return stop(p) || TO[p.job.id]; if (p.hold.length) return UNITY.slice().sort((a, b) => D.cheb(p, G.W.pos[a]) - D.cheb(p, G.W.pos[b]))[0]; return null;
}
const waiting = (G, p) => { const s = stop(p); return !!s && near(p, G.W.pos[s]); };
function begin(G) { const p = me(G); p.flown = p.acted = false; p.fight = waiting(G, p); p.rolls = p.fight ? H.ROLLS : 0; if (dock(G, p)) { p.hull = 4; p.shield = 2; p.boosts = D.MARKS[p.mark].boosts; } }
function end(G) { if (G.over !== null) return; G.turn = (G.turn + 1) % G.P.length; if (!G.turn) G.round++; begin(G); }
function reach(G) {
  const p = me(G), out = new Map(); if (G.over !== null || p.flown || p.fight || p.acted) return out; const m = D.MARKS[p.mark].move, on = G.W.lane.has(D.key(p.c, p.r)) || DOCKS.some(d => near(p, G.W.pos[d]));
  for (const [k, d] of D.flood(G.W.map, p.c, p.r, m + LANE)) if (d <= m || (on && G.W.lane.has(k))) out.set(k, d); return out;
}
function fly(G, k) {
  const p = me(G); if (!reach(G).has(k)) return null; [p.c, p.r] = k.split(',').map(Number); p.flown = true; const e = { at: k, dock: dock(G, p) };
  if (e.dock) { p.hull = 4; p.shield = 2; p.boosts = D.MARKS[p.mark].boosts; Object.assign(e, hand(G, p, e.dock)); } if (waiting(G, p)) e.found = true; return e;
}
function hand(G, p, d) {                                                                     // payday
  const e = { paid: 0, names: [] }; if (p.job && p.job.kind === 'escort' && !stop(p) && TO[p.job.id] === d) { e.paid += p.job.pay; e.cargo = true; p.job = null; }
  if (UNITY.includes(d)) for (const id of p.hold.splice(0)) { const j = H.JOBS.find(x => x.id === id); e.paid += j.pay; e.names.push(j.name); if (j.rank >= p.rank && p.rank < 3) { p.rank++; e.rank = p.rank; } if (id === 'kraeg') G.over = G.P.indexOf(p); }
  p.credits += e.paid; return e;
}
function jobs(G) { const p = me(G), d = dock(G, p); if (!d || p.job || !UNITY.includes(d)) return []; return H.JOBS.filter(j => !p.hold.includes(j.id) && (j.kind === 'bounty' || d === 'liberty-hub')); }
function take(G, id) { const p = me(G), j = jobs(G).find(x => x.id === id); if (!j) return false; Object.assign(p, { job: j, stage: 0, left: H.WAVE, done: null }); return true; }
function drop(G) { const p = me(G); if (!p.job) return false; p.job = null; p.fight = false; p.rolls = 0; return true; }
function settle(G, p, e) {                                                                   // after a roll or a nuke
  if (!e) return e; p.acted = true; if (p.done === 'lost') { lost(G, p); e.lostShip = true; } else if (p.done === 'won') { p.done = null; if (p.job.kind === 'bounty') { p.hold.push(p.job.id); e.got = p.job.name; p.job = null; } else e.through = true; }
  if (p.rolls < 1) p.fight = false; return e;
}
const shoot = (G, die) => { const p = me(G); return p.fight ? settle(G, p, H.roll(p, die)) : null; };
const nuke = G => { const p = me(G); return p.fight ? settle(G, p, H.nuke(p)) : null; };
function kit(G, k) { const p = me(G); if (p.fight) { const ok = H.use(p, k); if (ok) { p.acted = true; if (p.rolls < 1) p.fight = false; } return ok; } const at = k === 'repair' ? 'hull' : 'shield', top = k === 'repair' ? 4 : 2; if (p.acted || !p[k] || p[at] >= top) return false; p[k]--; p[at]++; p.acted = true; return true; }
function lost(G, p) { const h = G.W.pos['liberty-hub']; p.job = null; p.hold = []; p.done = null; p.fight = false; p.rolls = 0; p.c = h.c; p.r = h.r; fresh(p); }
// ---- shop
function price(G, w) {
  const p = me(G), m = D.MARKS[p.mark], n = { missile: 30 - p.missiles, mine: m.mines - p.mines, kit: 4 - p.repair - p.shieldfix, nuke: p.level >= H.NUKE_LEVEL && p.nukes < H.NUKE_MAX ? 1 : 0 }[w];
  if (w === 'mark') return p.mark < 2 ? { n: 1, cost: UPGRADE[p.mark + 1] } : { n: 0, cost: 0 }; const can = Math.min(n, Math.floor(p.credits / SHOP[w])); return { n: can || n, cost: (can || n) * SHOP[w], full: n };
}
function buy(G, w) {
  const p = me(G), q = price(G, w); if (!dock(G, p) || q.n < 1 || q.cost > p.credits) return false; p.credits -= q.cost;
  if (w === 'missile') p.missiles += q.n; else if (w === 'mine') p.mines += q.n; else if (w === 'nuke') p.nukes++; else if (w === 'kit') for (let i = 0; i < q.n; i++) { if (p.repair <= p.shieldfix) p.repair++; else p.shieldfix++; }
  else { const m0 = D.MARKS[p.mark]; p.mark++; p.level = LEVEL[p.mark]; const m = D.MARKS[p.mark]; p.mines += m.mines - m0.mines; p.boosts = m.boosts; p.tubes = m.tubes; } return true;
}
// ---- pilot against pilot: a duel game around the two of them, for one volley
function targets(G) { const p = me(G); if (G.over !== null || p.acted || p.fight || dock(G, p)) return []; return G.P.map((q, i) => i).filter(i => i !== G.turn && !dock(G, G.P[i]) && !waiting(G, G.P[i]) && D.cheb(p, G.P[i]) <= D.RANGE); }
function attack(G, i, n) { if (!targets(G).includes(i)) return null; const g = D.game(G.W.map, me(G), G.P[i]), s = D.fire(g, n); if (!s) return null; me(G).acted = me(G).flown = true; return { g, s, i }; }
function strike(G, v, boost) { D.finish(v.g, v.s, boost); if (v.g.over !== null) { const a = me(G), b = G.P[v.i]; v.took = b.hold.slice(); a.hold.push(...v.took.filter(x => !a.hold.includes(x))); lost(G, b); v.kill = true; } return v; }
// ---- the computer pilot
function think(G) {
  const p = me(G), d = dock(G, p), die = 0;
  if (p.fight) { if (p.hull <= 1 && !p.shield) { if (p.shieldfix) return { do: 'kit', k: 'shieldfix' }; if (p.repair) return { do: 'kit', k: 'repair' }; } if (p.nukes && p.rolls === H.ROLLS && p.left > 5) return { do: 'nuke' }; return { do: 'roll' }; }
  if (p.acted) return { do: 'end' };
  if (d) { for (const w of ['mark', 'missile', 'kit', 'nuke']) { const q = price(G, w); if (q.n > 0 && q.cost <= p.credits && (w !== 'mark' || p.credits > q.cost + 400) && (w !== 'nuke' || p.credits > 1500)) return { do: 'buy', w }; }
    if (!p.job && !p.hold.length && jobs(G).length) return { do: 'take', id: ['vexa', 'garrik', 'nyx', 'kraeg'][p.rank] }; }
  const t = targets(G).filter(i => G.P[i].hold.length || G.P[i].hull < 4); if (t.length && !p.hold.length && p.missiles > 12 && p.hull > 2) return { do: 'attack', i: t[0], n: Math.min(p.tubes, p.missiles) };
  if (!p.flown) { const g = goal(G, p) || 'liberty-hub', k = best(G, g); if (k) return { do: 'fly', k }; } return { do: 'end' };
}
function best(G, id) { const t = G.W.pos[id], p = me(G); let b = null; const far = D.cheb(p, t); if (far <= 1) return null; const back = G.W['d' + id] || (G.W['d' + id] = D.flood(G.W.map, t.c, t.r, 99)); for (const [k, d] of reach(G)) { const v = k === D.key(t.c, t.r) ? 0 : back.has(k) ? back.get(k) : 99; const w = Math.max(v, 1) * 100 + d + v * .1 - (G.W.lane.has(k) ? 60 : 0) * (v > 1 ? 1 : 0); if (!b || w < b.w) b = { w, k }; } return b && b.k; }
const api = { H, D, LANE, SHOP, UPGRADE, AT, TO, UNITY, DOCKS, world, game, me, dock, stop, goal, waiting, end, reach, fly, jobs, take, drop, shoot, nuke, kit, price, buy, targets, attack, strike, think, best };
if (node) module.exports = api; else root.GAME = api;
})(this);
