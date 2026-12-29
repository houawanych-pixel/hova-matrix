// Homelancer Tabletop ship fights, from the owner's rules and cards of Dec 24, 2026.
// Waves are quick: ten ships, five a hit, two rolls a turn on one six-sided die. Bosses take weapon dice from the weapons catalog.
(function (root) {
'use strict';
const N = typeof module !== 'undefined' ? require('../numbers.js') : root.HL_NUMBERS;
const RANKS = ['C', 'B', 'A', 'S'], WAVE = 10, HIT = 5, ROLLS = 2, CHUNK = 15, NUKE_LEVEL = N.nukeLevel, NUKE_MAX = N.nukes, NUKE_PRICE = 5000, SUPER_MAX = 4;
// The names are Homelancer Digital's own (scripts/data.gd, the Nexus blasters): Blue is made for shields, Yellow is even, Red is made for hulls
const TIER = ['Mk I', 'Mk II', 'Mk III'], GUNS = {                                            // the catalog: dice per shot and price, by tier
  pulse: { n: 'Nexus Blue Shieldbreaker', s: 6, price: [1000, 3000, 7500] }, laser: { n: 'Nexus Yellow Balancer', s: 8, price: [1500, 4500, 11000] }, plasma: { n: 'Nexus Red Ripper', s: 10, price: [2000, 6000, 15000] }
}, SHOTS = { regular: [3, 6], super: [4, 8], nuke: [6, 10] };
const gunDice = g => [g.tier + 2, GUNS[g.type].s], gunName = g => GUNS[g.type].n + ' ' + TIER[g.tier], words = ([n, s]) => n + 'd' + s;
// first-pass numbers, not yet approved by the owner: life by mark, boss life and guns, kits
const LIFE = [{ shield: 20, hull: 40 }, { shield: 30, hull: 60 }, { shield: 40, hull: 80 }], BOSS = [{ hp: 30, gun: [2, 6] }, { hp: 50, gun: [3, 6] }, { hp: 80, gun: [3, 8] }, { hp: 120, gun: [4, 8] }], KIT = 20, full = p => p.top ? { ...p.top } : ({ shield: LIFE[p.mark].shield + 10 * (p.gen || 0), hull: LIFE[p.mark].hull });   // each shield generator adds 10
// One shot on a ship: the shield takes it first, and what gets through hits the hull. Each kind of weapon is better at one or the other (owner, Dec 27, 2026)
function strikes(p, dmg, kind) {
  const a = N.against[kind] || N.against.laser, e = { shield: 0, hull: 0 }; let left = dmg; if (p.shield > 0) { const s = Math.round(left * a.shield); e.shield = Math.min(p.shield, s); p.shield -= e.shield; left = s > e.shield ? (s - e.shield) / a.shield : 0; }
  if (left > 0) { e.hull = Math.min(p.hull, Math.round(left * a.hull)); p.hull -= e.hull; } return e;
}
function superHit(p, top, dmg) { const e = { shield: 0, hull: 0 }; if (p.shield > 0) { e.shield = Math.min(p.shield, dmg); p.shield -= e.shield; } else { e.hull = Math.min(p.hull, Math.ceil(top * N.superHull)); p.hull -= e.hull; } return e; }   // on a shield it's just a big hit, and nothing gets through
const JOBS = [
  { id: 'vexa', kind: 'bounty', name: 'Vexa Drak', role: 'Strike Pilot', rank: 0, pay: 2000, waves: 2 }, { id: 'garrik', kind: 'bounty', name: 'Garrik Rend', role: 'Veteran Pilot', rank: 1, pay: 8000, waves: 2 },
  { id: 'nyx', kind: 'bounty', name: 'Nyx Dar’Kesh', role: 'Assassin, Elite Pilot', rank: 2, pay: 25000, waves: 2 }, { id: 'kraeg', kind: 'bounty', name: 'Lord Kraeg', role: 'Faction Commander', rank: 3, pay: 50000, waves: 2 },
  { id: 'escort', kind: 'escort', name: 'Escort supplies', role: 'One ambush', rank: 0, pay: 700, waves: 1 }, { id: 'convoy', kind: 'escort', name: 'Escort valuables', role: 'Two ambushes', rank: 1, pay: 4000, waves: 2 }
];
const need = (mine, theirs) => { const g = Math.max(0, theirs - mine); return g > 2 ? 0 : 4 + g; };   // 0 = no roll can do it
const markOf = level => level <= 4 ? 0 : level <= 8 ? 1 : 2, mark = level => ['Mark One', 'Mark Two', 'Mark Three'][markOf(level)];
const pilot = (name, rank, level, job, nukes, type) => { const m = markOf(level); return { name, rank, level, mark: m, ...LIFE[m], missiles: 30, repair: 1, shieldfix: 1, supers: 0, gun: { type: type || 'pulse', tier: m }, job: JOBS.find(j => j.id === job), nukes: level >= NUKE_LEVEL ? Math.min(NUKE_MAX, nukes) : 0, stage: 0, left: WAVE, rolls: ROLLS, used: 0, done: null }; };
const job = p => p.leg || p.job, hasBoss = p => job(p).kind === 'bounty', stages = p => job(p).waves + (hasBoss(p) ? 1 : 0), boss = p => hasBoss(p) && p.stage >= job(p).waves, target = p => need(p.rank, p.job.rank);
const toss = (d, [n, s]) => Array.from({ length: n }, () => d(s)), sum = a => a.reduce((x, y) => x + y, 0);
function hurt(p, n) { const a = Math.min(p.shield, n); p.shield -= a; p.hull = Math.max(0, p.hull - (n - a)); if (!p.hull) { p.done = 'lost'; p.rolls = 0; } return n; }
function clear(p, e) {                                                                      // the wave or the boss is beaten: your turn is over
  if (p.left > 0) return e; p.stage++; p.rolls = 0; e.cleared = true; if (p.stage >= stages(p)) { p.done = 'won'; e.won = true; } else p.left = boss(p) ? BOSS[p.job.rank].hp : WAVE; return e;
}
function reply(p, e, d) { if (boss(p) && !p.done && !e.cleared && p.rolls < 1) { e.back = toss(d, BOSS[p.job.rank].gun); hurt(p, sum(e.back)); } return e; }   // the boss fires once after your last shot
function roll(p, d) {                                                                       // one roll against a wave
  if (p.done || p.rolls < 1 || boss(p) || !target(p)) return null; p.rolls--; const die = d(6), e = { die, hit: die >= target(p), down: 0 };
  if (e.hit) { e.down = Math.min(p.left, Math.max(1, Math.min(HIT, p.missiles))); p.missiles -= Math.min(p.missiles, e.down); p.left -= e.down; return clear(p, e); }
  e.lost = p.shield > 0 ? 'shield' : 'hull'; hurt(p, CHUNK); return e;
}
function shot(p, d, big) {                                                                  // one shot at a boss: the cannon, or a Super Missile
  if (p.done || p.rolls < 1 || !boss(p) || (big && p.supers < 1)) return null; if (big) p.supers--; p.rolls--;
  const e = { shot: true, big: !!big, dice: toss(d, big ? SHOTS.super : gunDice(p.gun)) }; e.dmg = Math.min(p.left, sum(e.dice)); p.left -= e.dmg; return reply(p, clear(p, e), d);
}
function use(p, kit, d) {                                                                   // a kit takes the place of one roll
  const at = kit === 'repair' ? 'hull' : 'shield', top = full(p)[at]; if (p.done || p.rolls < 1 || p[kit] < 1 || p[at] >= top) return null; p[kit]--; p[at] = Math.min(top, p[at] + KIT); p.rolls--; return reply(p, { kit }, d);
}
function nuke(p, d) {                                                                       // the whole turn: a wave gone, or 6d10 on the boss
  if (p.done || p.nukes < 1 || p.rolls < ROLLS) return null; p.nukes--; p.used++; p.rolls = 0; const e = { nuke: true }; if (boss(p)) { e.dice = toss(d, SHOTS.nuke); e.dmg = Math.min(p.left, sum(e.dice)); p.left -= e.dmg; } else p.left = 0; return reply(p, clear(p, e), d);
}
const api = { N, strikes, superHit, full, RANKS, JOBS, WAVE, HIT, ROLLS, CHUNK, LIFE, BOSS, KIT, TIER, GUNS, SHOTS, SUPER_MAX, NUKE_LEVEL, NUKE_MAX, NUKE_PRICE, need, mark, markOf, pilot, stages, boss, target, roll, shot, use, nuke, toss, sum, gunDice, gunName, words };
if (typeof module !== 'undefined') module.exports = api; else root.HUNT = api;
})(this);
