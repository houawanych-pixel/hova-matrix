// Ship against ship, a chain of attacks (owner, Dec 29, 2026): "it's almost like a cat and mouse game". You set up your ship first: what is on each wing, and which missiles are switched on. Then you attack, and it all fires.
// The other pilot sees it coming and answers: drop mines, boost away, dodge the cannon fire, or turn into a mech and fire straight back. Then it's your turn to answer, and you can turn too, for a third attack.
(function (root) {
'use strict';
const node = typeof module !== 'undefined', H = node ? require('../bounty/rules.js') : root.HUNT, D = node ? require('../duel/rules.js') : root.DUEL;
const N = {
  mineKills: 2,                // his: one mine destroys two missiles
  chain: 3,                    // his: attack, answer, and a third attack
  dodge: 4,                    // first pass: roll this or more to dodge the cannon fire
  battery: [1000, 3000, 6000], // his: the first boost battery is cheap, the last one isn't
  hullBack: [1, 2, 3], shieldBack: [5, 6, 8],                                   // first pass: what comes back each turn, by the ship's mark
  mech: [[2, 8], [3, 8], [4, 8]]                                                // first pass: the mech's own cannon, by the mech's mark
}, KINDS = ['pulse', 'laser', 'plasma'], WINGS = ['left', 'right'], sum = H.sum;
const LOAD = () => ({ missiles: true, super: false, jam: false, nuke: false }), load = p => p.on = p.on || LOAD();
// three builds of every ship (owner, Dec 29, 2026: a fast scout, a heavy gunship and a balanced one). What they do is a first pass. hull and boost are the campaign's
const STYLES = { s: { n: 'Fast setup', t: 'Dodges on a 3 or more', hull: .9, dodge: 3, boost: 2, die: 0 }, f: { n: 'Balanced setup', t: 'Dodges on a 4 or more', hull: 1, dodge: 4, boost: 0, die: 0 }, g: { n: 'Heavy setup', t: 'One more die for the core cannon, but it dodges only on a 6', hull: 1.05, dodge: 6, boost: 0, die: 1 } };
// the F-42 Raven (owner's own ship, Dec 30, 2026): no faction builds it, so it isn't one of the three free setups. What it does is a first pass
const RAVEN = { n: 'F-42 Raven', t: 'One more die for the core cannon, and a little more hull. Dodges on a 5', hull: 1.05, dodge: 5, boost: 0, die: 1 };
function build(p, k) { const s = k === 'r' ? RAVEN : STYLES[k] || STYLES.f; p.style = k === 'r' || STYLES[k] ? k : 'f'; p.dodge = s.dodge; p.heavy = s.die; return p; }
// what a wing carries: a missile launcher or its own cannon. Lose the wing and it's gone, and the mech's arm on that side with it (owner)
const arm = (p, i) => !(p.wings || [1, 1])[i] ? null : (p.use || [])[i] === 'gun' && (p.guns || [])[i] ? 'gun' : (p.racks || [1, 1])[i] ? 'rack' : null;
const tubes = p => { const t = p.tubesTop || D.MARKS[p.mark].tubes, n = [t - (t >> 1), t >> 1]; return n.reduce((a, v, i) => a + (arm(p, i) === 'rack' ? v : 0), 0); };
const wingDice = g => [g.tier + 1, H.GUNS[g.type].s], mechGun = p => N.mech[Math.min(2, p.mech || 0)];
function ready(p) {                                                              // what goes out if you attack now
  const o = load(p), c = []; if (p.form === 'mech') c.push({ w: 'mech', n: p.arm || 'Mech cannon', type: 'laser', dice: mechGun(p) }); else c.push({ w: 'core', n: 'Core cannon', type: p.gun.type, dice: ((g, x) => [g[0] + x, g[1]])(H.gunDice(p.gun), p.heavy || 0) });
  [0, 1].forEach(i => { if (arm(p, i) === 'gun') c.push({ w: WINGS[i], n: (i ? 'Right' : 'Left') + (p.form === 'mech' ? ' arm' : ' wing') + ' cannon', type: p.guns[i].type, dice: wingDice(p.guns[i]) }); });
  return { mech: p.form === 'mech', c, m: o.missiles ? Math.min(tubes(p), p.missiles) : 0, super: !!(o.super && p.supers), jam: !!(o.jam && p.jams), nuke: !!(o.nuke && p.nukes) };
}
function volley(p) { const s = ready(p); p.missiles -= s.m; if (s.super) p.supers--; if (s.jam) p.jams--; if (s.nuke) p.nukes--; return s; }
const useful = s => Math.ceil(s.m / N.mineKills) + (s.super ? 1 : 0);            // the most mines that do any good
// answers: how many mines, and one move: stay, dodge, boost, turn (into a mech, and fire back) or fire (already a mech, fire back)
const moves = (p, last) => { const l = ['stay']; if (p.form === 'mech') { if (!last) l.push('fire'); if (!p.turned) { if (!p.dodged) l.push('dodge'); if (p.boosts > 0) l.push('boost'); } } else { if (!p.dodged) l.push('dodge'); if (p.boosts > 0) l.push('boost'); if (!last && !p.turned) l.push('turn'); } return l; };
function land(map, s, a, b, r, d, cover) {
  if (b.form === 'mech' && (r.move === 'boost' || r.move === 'dodge')) { b.form = 'ship'; b.turned = true; }                              // back into a ship first, once a turn (owner)
  const e = { s, mines: Math.min(r.mines || 0, b.mines), move: r.move, dmg: { shield: 0, hull: 0 }, shot: [], wing: null }; b.mines -= e.mines; let m = e.mines; const h0 = b.hull, s0 = b.shield;
  if (s.jam) { if (m) { e.swept = m; m = 0; } else e.jammed = true; }                                                   // a disruptor destroys the mines. No mines out there, and it knocks out the boost instead (owner)
  if (r.move === 'boost') { if (e.jammed) e.stuck = true; else { b.boosts--; e.boosted = true; return e; } }            // a boost gets away from everything
  let sup = s.super; if (sup && m) { m--; sup = false; e.supStopped = true; } e.stopped = Math.min(s.m, m * N.mineKills); const left = s.m - e.stopped, half = v => cover ? Math.ceil(v / 2) : v; let dodge = false; if (r.move === 'dodge') { b.dodged = true; e.die = d(6); dodge = e.dodged = e.die >= (b.dodge || N.dodge); }
  for (const c of s.c) { const q = c.flat ? [c.flat] : H.toss(d, c.dice); const no = dodge && !c.sure; e.shot.push({ n: c.n, dice: q, miss: no }); if (!no) { if (c.pierce) b.hull = Math.max(0, b.hull - half(sum(q))); else H.strikes(b, half(sum(q)), c.type); } }
  for (let i = 0; i < left; i++) { const q = H.toss(d, H.SHOTS.regular); e.shot.push({ n: 'Missile', dice: q }); H.strikes(b, half(sum(q)), 'missile'); }
  if (sup) { const q = H.toss(d, H.SHOTS.super); e.shot.push({ n: 'Super Missile', dice: q }); e.bare = !b.shield; H.superHit(b, cover ? H.full(b).hull / 2 : H.full(b).hull, half(sum(q))); }
  if (s.nuke) { e.shot.push({ n: 'Nuke', dice: [] }); if (b.shield > 0) b.shield = 0; else b.hull = 0; } e.cover = cover; e.dmg = { shield: s0 - b.shield, hull: h0 - b.hull }; if (r.move === 'turn' && b.hull > 0) { b.form = 'mech'; b.turned = true; e.turned = true; } e.dead = b.hull <= 0; return e;
}
// ---- the computer
const avg = ([n, s]) => n * (s + 1) / 2, power = (s, b) => { const c = s.c.reduce((a, q) => a + avg(q.dice) * ((H.N.against[q.type] || {})[b.shield > 0 ? 'shield' : 'hull'] || 1), 0); return c + s.m * 10.5 * (b.shield > 12 ? .5 : 1) + (s.super ? 20 : 0) + (s.nuke ? 50 : 0); };
function answer(s, a, b, last, rnd = Math.random) {                              // it sees the missiles coming, but not whether there's a disruptor
  const can = moves(b, last), life = b.shield + b.hull, hit = power(s, b), fear = b.boosts > 0 && rnd() < .45 ? 1 : 0, want = Math.min(b.mines, useful(s)); if (b.npc) return { mines: 0, move: can.includes('turn') ? 'turn' : can.includes('fire') ? 'fire' : 'stay' };
  if (can.includes('boost') && (s.nuke || hit * 1.25 >= life || (b.hold || []).length && hit > 14)) return { mines: Math.min(b.mines, fear), move: 'boost' };
  const back = power({ ...ready({ ...b, form: 'mech' }) }, a), strong = b.hull > hit * .7 && (back > (a.shield + a.hull) * .3 || rnd() < .5); if (can.includes('fire')) return { mines: want, move: 'fire' }; if (can.includes('turn') && strong) return { mines: want, move: 'turn' };
  return { mines: want, move: can.includes('dodge') ? 'dodge' : 'stay' };
}
function setup(p, q) { const o = load(p); o.missiles = true; o.jam = p.jams > 0 && q.boosts > 0; o.nuke = p.nukes > 1 && q.shield <= 15; o.super = !o.nuke && p.supers > 0 && q.shield <= 15 && q.mines < 3; }
const api = { N, STYLES, RAVEN, build, KINDS, WINGS, load, arm, tubes, wingDice, mechGun, ready, volley, useful, moves, land, answer, setup, power };
if (node) module.exports = api; else root.BATTLE = api;
})(this);
