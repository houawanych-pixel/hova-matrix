// Homelancer Tabletop ship fights with dice, from the owner's rules of Dec 24, 2026.
// Ten ships a wave, five a hit, two rolls a turn, hits carry over. One six-sided die.
(function (root) {
'use strict';
const RANKS = ['C', 'B', 'A', 'S'], WAVE = 10, HIT = 5, ROLLS = 2, NUKE_LEVEL = 8, NUKE_MAX = 5, NUKE_PRICE = 400;
const START = { hull: 4, shield: 2, missiles: 30, repair: 2, shieldfix: 2 };                // first-pass numbers, not yet approved by the owner
const JOBS = [
  { id: 'vexa', kind: 'bounty', name: 'Vexa Drak', role: 'Strike Pilot', rank: 0, pay: 1200, at: 'Lantern Cloud', sq: 'D6', waves: 2 },
  { id: 'garrik', kind: 'bounty', name: 'Garrik Rend', role: 'Veteran Pilot', rank: 1, pay: 1800, at: 'Crossing Rocks', sq: 'D8', waves: 2 },
  { id: 'nyx', kind: 'bounty', name: 'Nyx Dar’Kesh', role: 'Assassin, Elite Pilot', rank: 2, pay: 2400, at: 'Outer Drift', sq: 'H9', waves: 2 },
  { id: 'kraeg', kind: 'bounty', name: 'Lord Kraeg', role: 'Faction Commander', rank: 3, pay: 3600, at: 'Violet Reach', sq: 'B2', waves: 2 },
  { id: 'escort', kind: 'escort', name: 'Cargo run, short', role: 'Escort, one ambush', rank: 0, pay: 700, at: 'Liberty Hub to Liberator Freeport', waves: 1 },
  { id: 'convoy', kind: 'escort', name: 'Cargo run, long', role: 'Escort, two ambushes', rank: 1, pay: 1600, at: 'Liberty Hub to Haven Station', waves: 2 }
];
const need = (mine, theirs) => { const g = Math.max(0, theirs - mine); return g > 2 ? 0 : 4 + g; };   // 0 = no roll can do it
const mark = level => level <= 4 ? 'Mark One' : level <= 8 ? 'Mark Two' : 'Mark Three';
const pilot = (name, rank, level, job, nukes) => ({ name, rank, level, job: JOBS.find(j => j.id === job), ...START, nukes: level >= NUKE_LEVEL ? Math.min(NUKE_MAX, nukes) : 0, stage: 0, left: WAVE, rolls: ROLLS, used: 0, done: null });
const stages = p => p.job.waves + (p.job.kind === 'bounty' ? 1 : 0);
const boss = p => p.stage >= p.job.waves;
const target = p => need(p.rank, p.job.rank);
function clear(p, e) {                                                                      // the wave is beaten: your turn is over
  if (p.left > 0) return e; p.stage++; p.rolls = 0; e.cleared = true;
  if (p.stage >= stages(p)) { p.done = 'won'; e.won = true; } else p.left = WAVE; return e;
}
function roll(p, die) {
  if (p.done || p.rolls < 1 || !target(p)) return null; p.rolls--;
  const e = { die, hit: die >= target(p), down: 0 };
  if (e.hit) { e.down = Math.min(p.left, Math.max(1, Math.min(HIT, p.missiles))); e.spent = Math.min(p.missiles, e.down); p.missiles -= e.spent; p.left -= e.down; return clear(p, e); }
  if (p.shield > 0) { p.shield--; e.lost = 'shield'; } else { p.hull--; e.lost = 'hull'; } if (p.hull <= 0) { p.done = 'lost'; p.rolls = 0; } return e;
}
function use(p, kit) {                                                                      // a kit takes the place of one roll
  const at = kit === 'repair' ? 'hull' : 'shield'; if (p.done || p.rolls < 1 || p[kit] < 1 || p[at] >= START[at]) return false; p[kit]--; p[at]++; p.rolls--; return true;
}
function nuke(p) {                                                                          // the whole turn: a wave gone, or one hit on the boss
  if (p.done || p.nukes < 1 || p.rolls < ROLLS) return null; p.nukes--; p.used++; p.rolls = 0; const e = { nuke: true, down: boss(p) ? Math.min(p.left, HIT) : p.left }; p.left -= e.down; return clear(p, e);
}
const api = { RANKS, JOBS, WAVE, HIT, ROLLS, START, NUKE_LEVEL, NUKE_MAX, NUKE_PRICE, need, mark, pilot, stages, boss, target, roll, use, nuke };
if (typeof module !== 'undefined') module.exports = api; else root.HUNT = api;
})(this);
