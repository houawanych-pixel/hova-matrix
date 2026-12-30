// The campaign's ship battles (owner, Dec 29, 2026): the same attack, answer and third attack as the board game (play/battle.js), you against one ship, round after round until one of you is gone.
// Everything marked "first pass" is mine: how strong each enemy is, that racks and mines are full at the start of a battle, and that torn-off wings are fixed after it.
(function (root) {
'use strict';
const node = typeof module !== 'undefined', BT = node ? require('../../play/battle.js') : root.BATTLE, D = node ? require('../../duel/rules.js') : root.DUEL;
const N = {                                                                       // first pass, by Mark One, Two, Three
  missiles: [12, 18, 24], mines: [2, 3, 4], shieldBack: BT.N.shieldBack, hullBack: BT.N.hullBack, rounds: 5,
  pirate: { hull: [12, 45, 62], shield: [5, 15, 25], tubes: [1, 4, 5], mines: [1, 2, 3], gun: [1, 2, 2], mech: 0 },
  patrol: { hull: [14, 50, 84], shield: [5, 15, 30], tubes: [2, 5, 5], mines: [1, 3, 3], gun: [2, 2, 2], mech: 0 },
  bounty: { hull: [25, 80, 102], shield: [10, 25, 35], tubes: [2, 3, 5], mines: [1, 3, 3], gun: [1, 2, 2], mech: 1 },
  boss: { hull: [44, 115, 150], shield: [10, 30, 60], tubes: [2, 4, 5], mines: [1, 3, 4], gun: [2, 2, 2], mech: 1 }                       // tuned by playing thousands: pirates lose about 9 in 10, a bounty at your level about 2 in 3, a boss about half
};
// three builds of every ship (owner, Dec 29, 2026: a fast scout, a heavy gunship and a balanced one). What they do is a first pass
const STYLES = { s: { ...BT.STYLES.s, t: 'Dodges on a 3, and two free boosts every battle. A little less hull' }, f: { ...BT.STYLES.f, t: 'Dodges on a 4. Good at everything' }, g: { ...BT.STYLES.g, t: 'One more die for the core cannon, and a little more hull. Dodges only on a 6' } };
function style(p, k) { const s = STYLES[k] || STYLES.f; BT.build(p, k); p.top = { ...p.top, hull: Math.round(p.top.hull * s.hull) }; p.hull = Math.max(1, Math.round(p.hull * s.hull)); if (p.you) p.boosts += s.boost; return p; }
const mark = l => l < 5 ? 0 : l < 9 ? 1 : 2;
// your ship as it is right now. Hull goes with the life you have left, and the shield is always back up
function you(G, X, C) {
  const l = C.levels[G.level - 1], m = mark(G.level), life = l.hull + l.shield, k = G.mech ? X.mechOf(G.mech) : null, top = { hull: l.hull, shield: l.shield + 10 * G.gen }; if (X.has(G, 'titan-heart')) top.hull += 20; if (X.has(G, 'void-shield')) top.shield += 20;
  return style({ you: 1, human: true, name: G.name, side: G.ship, mark: m, top, hull: Math.max(1, Math.round(top.hull * (life - G.dmg) / life)), shield: top.shield, gun: { type: 'laser', tier: G.gun }, missiles: N.missiles[m], mines: N.mines[m], boosts: G.boosts, supers: G.supers, jams: 0, nukes: G.nukes, wings: [1, 1], racks: [1, 1], guns: [null, null], use: ['rack', 'rack'], hold: [], form: 'ship', turned: !k, nomech: !k, mech: k ? k.k : 0, sword: X.has(G, 'sword') ? 1 : 0, core: X.has(G, 'machine-core') ? 1 : 0, cold: X.has(G, 'cold-cell') ? 3 : 1, grow: X.has(G, 'living-hull') ? 5 : 0, art: k ? k.img : 0 }, G.style);
}
function foe(kind, m, name, side, o = {}) { const t = N[kind], top = { hull: t.hull[m], shield: t.shield[m] }; return { name, side, kind, foe: 1, mark: m, top, ...top, gun: { type: 'laser', tier: t.gun[m] }, missiles: t.tubes[m] * 4, tubesTop: t.tubes[m], mines: t.mines[m], boosts: 0, supers: 0, jams: 0, nukes: 0, wings: [1, 1], racks: [1, 1], guns: [null, null], use: ['rack', 'rack'], hold: [], form: 'ship', turned: !t.mech, nomech: !t.mech, mech: m, ...o }; }
// one fight of a hunt: the wing, the right hand, the target, and the crew who want them back. A little lighter when your ship is new to its Mark, so a whole hunt can be won
const HUNT = { wing: 'pirate', guard: 'patrol', last: 'bounty', crew: 'patrol', wanted: 'boss' };
function hunt(step, level, rank, name, side, o = {}) { const m = Math.min(mark(level), rank), kind = HUNT[step], ease = m < mark(level) ? 1 : [[.9, 1, 1, 1], [.52, .85, 1, 1.05], [.92, 1.15, 1.25, 1.25]][m][level - [1, 5, 9][m]] * (step === 'wanted' ? .66 : 1), t = { hull: Math.round(N[kind].hull[m] * ease), shield: Math.round(N[kind].shield[m] * ease) }; return foe(kind, m, name, side, { top: t, ...t, ...o }); }
// an enemy home world: a patrol, the guard, and then the one who runs it. Only the machines have mechs of their own
// the last enemy, the suns (owner, Dec 28 and 29, 2026): "just huge energy threats", "you can only beat them with certain weapons that destroy shields". All shield and no hull: missiles and nukes go right through, so your core cannon is the Nexus Blue. How strong they are is a first pass
const SUNS = [{ name: 'Coronae swarm', kindName: 'Beings of light', shield: 80, tier: 1, pic: 'corona-swarm' }, { name: 'The great Corona', kindName: 'As big as a battleship', shield: 100, tier: 1, pic: 'corona-giant' }, { name: 'The Queen of the Coronae', kindName: 'She eats star systems', shield: 140, tier: 2, pic: 'corona' }];
function sun(n) { const c = SUNS[n], top = { hull: 1, shield: c.shield }, q = foe('boss', 2, c.name, 'Coronae', { kindName: c.kindName, top, ...top, energy: 1, nomech: true, turned: true, mines: 0, missiles: 0, tubesTop: 0, racks: [0, 0], gun: { type: 'plasma', tier: c.tier } }); q.guns = [{ type: 'plasma', tier: c.tier }, { type: 'plasma', tier: c.tier }]; q.use = ['gun', 'gun']; q.pic = c.pic; return q; }
// against the suns only the blue cannon does anything. What you carry comes back home with you
function light(p) { p.kept = { supers: p.supers, nukes: p.nukes }; p.gun = { ...p.gun, type: 'pulse' }; p.missiles = p.supers = p.nukes = p.mines = 0; p.racks = [0, 0]; p.nomech = p.turned = true; return p; }
function world(w) { if (w.f === 'Coronae') return sun(w.n); const m = 2, no = w.f === 'Cybermorph' ? {} : { nomech: true, turned: true }; if (w.n < 1) return foe('patrol', m, w.f + ' Patrol', w.f, { kindName: 'Patrol ship' }); if (w.n < 2) return foe('bounty', m, w.f + ' Guard', w.f, { kindName: 'Home guard', ...no }); const t = w.f === 'Cybermorph' ? { hull: 170, shield: 70 } : w.f === 'Gadversee' ? { hull: 150, shield: 60 } : { hull: 130, shield: 50 }; return foe('boss', m, w.boss, w.f, { kindName: w.f === 'Gadversee' ? 'She grows back every round' : 'Leader of the ' + w.f, grow: w.f === 'Gadversee' ? 10 : 0, top: t, ...t, ...no }); }
const begin = (p, q) => ({ p, q, round: 1, turn: 0, n: 1 });
const d0 = n => 1 + Math.floor(Math.random() * n);
function tear(p, loss, d) {                                                       // half the hull gone: one wing. A quarter left: the other one
  const h = p.top.hull, was = p.hull + loss, L = [.5, .25].filter(k => was > h * k && p.hull <= h * k); let out = null; for (const _ of L) { const up = [0, 1].filter(i => p.wings[i]); if (!up.length) break; const i = up[d(up.length) - 1]; p.wings[i] = 0; p.racks[i] = 0; out = out ? 'both' : BT.WINGS[i]; } return out;
}
// one attack lands: a fires, b answers
function hit(W, a, b, s, r, n, d = d0) {
  const h0 = b.hull; let sure = b.sure && r.move === 'dodge'; if (sure) b.sure = 0; const e = BT.land(null, s, a, b, r, x => sure ? (sure = false, 6) : d(x), false); e.last = n >= BT.N.chain; if (!e.dead) { e.wing = tear(b, h0 - b.hull, d); e.back = !e.last && (r.move === 'turn' || r.move === 'fire'); } return e;
}
function volley(p) { const s = BT.volley(p); if (s.mech && p.sword) s.c[0].dice = [s.c[0].dice[0] + p.sword, s.c[0].dice[1]]; if (!s.mech && p.core && s.c[0]) s.c[0].dice = [s.c[0].dice[0] + p.core, s.c[0].dice[1]]; return s; }   // the Boomerang Sword: one more die for your mech
function rest(W) { for (const p of [W.p, W.q]) { p.form = 'ship'; p.dodged = false; p.turned = !!p.nomech; p.shield = Math.min(p.top.shield, p.shield + N.shieldBack[p.mark] * (p.cold || 1)); p.hull = Math.min(p.top.hull, p.hull + (p.you ? N.hullBack[p.mark] : 0) + (p.grow || 0)); } W.round++; }
// after it: what your real ship keeps
function settle(G, p, C) { const l = C.levels[G.level - 1], life = l.hull + l.shield; G.dmg = Math.max(0, Math.min(life - 1, Math.round(life * (1 - p.hull / p.top.hull)))); G.boosts = Math.min(G.boosts, p.boosts); G.supers = p.kept ? p.kept.supers : p.supers; G.nukes = p.kept ? p.kept.nukes : p.nukes; }
// the whole battle by the computer, for auto play and for testing
function chain(W, a, b, d, L) { for (let n = 1; n <= BT.N.chain; n++) { const s = volley(a), r = BT.answer(s, a, b, n >= BT.N.chain), e = hit(W, a, b, s, r, n, d); L.push({ a, b, e }); if (e.dead) return b; if (!e.back) return null; [a, b] = [b, a]; } return null; }
function sim(W, d = d0, max = 12) { const L = []; for (; W.round <= max;) { BT.setup(W.p, W.q); let x = chain(W, W.p, W.q, d, L); if (!x) { BT.setup(W.q, W.p); x = chain(W, W.q, W.p, d, L); } if (x) return { win: x === W.q, rounds: W.round, L }; rest(W); } return { win: false, rounds: max, L, tired: true }; }
const api = { N, STYLES, style, mark, you, foe, hunt, world, light, begin, hit, volley, rest, settle, sim, chain }; if (node) module.exports = api; else root.WAR = api;
})(this);
