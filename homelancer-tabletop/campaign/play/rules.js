// The campaign you can play (owner, Dec 27 to 29, 2026): one pilot, the whole galaxy, ship levels inside each mark, and dealers you go and talk to. The quick game stays as it is.
// Level, shop, price and reputation numbers come from ../campaign.json, pay from the quick game's mission board. Everything marked "first pass" is mine and not approved.
(function (root) {
'use strict';
const BLOC = [['Unity', 'Liberator', 'Elyza', 'Solarion'], ['Imperium', 'Orion', 'Covenant', 'Savagers']], RIVAL = { Unity: 'Imperium', Imperium: 'Unity', Liberator: 'Savagers', Savagers: 'Liberator', Elyza: 'Covenant', Covenant: 'Elyza', Solarion: 'Orion', Orion: 'Solarion' };
const HOME = { Unity: 'solara', Imperium: 'empire_major', Orion: 'omicron_major', Liberator: 'exodus_point' };          // where you start: an ordinary system, not the capital (first pass)
const blocOf = f => BLOC[0].includes(f) ? 0 : BLOC[1].includes(f) ? 1 : -1, DECK = { Imperium: 'ship', Unity: 'unity', Orion: 'orion' };                                                                          // the ships there are room maps for
const LANE = [['Escort supplies', 0, 700], ['Intercept supplies', 0, 1000], ['Escort valuables', 1, 4000], ['Intercept valuables', 1, 5000], ['Escort military cargo', 2, 10000], ['Intercept military cargo', 2, 12000]], BOUNTY = [2000, 8000, 25000], BOARD = [['rescue', 0, 15000], ['rescue', 1, 25000], ['destroy', 1, 35000], ['destroy', 2, 60000], ['capture', 1, 50000], ['capture', 2, 100000]];
const LEADERS = { kraeg: ['Lord Kraeg', 'ship', 1], rynn: ['Admiral Rynn', 'orion', 1], voss: ['Commander Voss', 'unity', 0] }, KIT = 1000, SUPER = 1500, NUKE = 5000, FIX = 50, MISS = 20, SUIT = [0, 2500, 7500], ARM = [0, 3000, 7500], GEN = [2000, 4500, 11000], CANNON = [1000, 4500, 11000], MAX = 3, XP = 2;                             // two points for a pilot rank: an everyday job is one, a boarding is two (first pass)
const d6 = G => 1 + Math.floor((G.rnd || Math.random)() * 6), pickOf = (G, a) => a[Math.floor((G.rnd || Math.random)() * a.length)];
function make(MAP, C, CARDS, MAPS, R) {
  const WAR = typeof module !== 'undefined' ? require('./war.js') : root.WAR;
  const S = k => MAP[k], gates = k => S(k).i.filter(i => i.k === 'g').map(i => i.to), stations = k => S(k).i.filter(i => i.k === 's').map((s, n) => ({ ...s, id: n, f: (s.s.match(/^(\w+) station/) || [])[1] || 'Hostile', main: /home/.test(s.s) }));
  const FAR = {}, far = a => { if (FAR[a]) return FAR[a]; const m = { [a]: 0 }, Q = [a]; for (const k of Q) for (const t of gates(k)) if (!(t in m)) { m[t] = m[k] + 1; Q.push(t); } return FAR[a] = m; };
  const route = (a, b) => { const m = far(b); if (!(a in m)) return null; const p = []; let k = a; while (k !== b) { k = gates(k).sort((x, y) => m[x] - m[y])[0]; p.push(k); } return p; };
  const lv = G => C.levels[G.level - 1], life = G => lv(G).hull + lv(G).shield, rank = G => Math.min(3, Math.floor((G.pr - 1) / 3)), bonus = G => Math.min(2, Math.floor((G.gun + G.gen) / 2)), rep = (G, f) => G.rep[f] === undefined ? 0 : G.rep[f], band = v => C.reputation.find(b => v >= b.lo && v <= b.hi), here = G => stations(G.sys);
  const own = f => blocOf(f) >= 0, hostile = (G, k) => { const f = S(k).f; return own(f) ? rep(G, f) <= -3 : f === 'Enemy' && !(G.fallen || []).includes(k); }, open = (G, st) => own(st.f) ? rep(G, st.f) > -3 : st.f === 'Neutral';
  function game(name, img, side, rnd) {
    const rp = {}; for (const f in RIVAL) rp[f] = f === side ? 1 : f === RIVAL[side] ? -4 : blocOf(f) === blocOf(side) ? 1 : -1;                                                                                              // first pass
    const G = { v: 1, name, img, side, sys: HOME[side], st: 0, at: 'st', day: 1, credits: 1000, level: 1, ship: side, dmg: 0, gun: 0, gen: 0, arm: 0, suit: 0, mech: null, kits: 1, supers: 0, nukes: 0, boosts: 1, pr: 1, rep: rp, job: null, foe: null, run: null, been: [HOME[side]], offers: {}, done: 0, held: [], last: null, rnd };
    const L = stations(G.sys), i = L.findIndex(s => s.f === side && s.main); G.st = i < 0 ? L.findIndex(s => s.f === side) : i; G.last = [G.sys, G.st]; return G;
  }
  // ---- story arcs, artifacts and abilities (campaign.json; owner, Dec 27 and 29, 2026). Every job you finish for a faction moves its arc on. Finish the arc and its ability is yours
  // first pass, mine: an everyday job is one chapter and a boarding is two, 3,000 credits at each of the five big chapters, two, four and six slots by ship mark (the artifact slots on the owner's own mech sheet), and what each ability does to a campaign roll
  const CH = C.arc.chapters, BIGCH = 3000, ab = id => C.abilities.find(a => a.id === id), arcOf = f => C.abilities.find(a => a.faction === f && ['quest', 'relic', 'artifact'].includes(a.how) && a.id !== 'heat-shield' && a.id !== 'nukes'), LIVE = ['super-beam', 'cloak', 'power-shield', 'sword', 'cutter', 'flash', 'heat-shield', 'star-jump', 'run', 'void-shield', 'cold-cell', 'titan-heart', 'living-hull', 'machine-core'];
  const fit = G => { G.arc = G.arc || {}; G.owned = G.owned || []; G.on = G.on || []; G.used = G.used || []; G.mechs = G.mechs || (G.mech ? [G.mech] : []); return G; }, slots = G => (markOf(G.level) + 1) * 2, has = (G, id) => fit(G).owned.includes(id) && (!ab(id).slot || G.on.includes(id)) && (id !== 'sword' || !!G.mech), ready = (G, id) => has(G, id) && !G.used.includes(id);
  function equip(G, id) { fit(G); if (G.foe || G.run || !G.owned.includes(id) || !ab(id).slot) return false; if (G.on.includes(id)) { G.on = G.on.filter(x => x !== id); return true; } if (G.on.length >= slots(G)) return false; G.on.push(id); return true; }
  const wear = (G, n) => { if (!fit(G).mechs.includes(n) || G.run) return false; G.mech = n; return true; };
  function chapter(G, j) { fit(G); const was = G.arc[j.f] || 0, now = Math.min(CH, was + (j.kind === 'board' ? 2 : 1)), a = arcOf(j.f), e = { f: j.f, n: now, was }; if (now === was) return null; G.arc[j.f] = now; e.big = C.arc.anchors.filter(x => x > was && x <= now).length; G.credits += e.got = e.big * BIGCH; if (now >= CH && a && !G.owned.includes(a.id)) { G.owned.push(a.id); if (a.slot && G.on.length < slots(G)) G.on.push(a.id); e.won = a; } return e; }
  const stars = G => fit(G).owned.includes('heat-shield') && G.owned.includes('star-jump') && !G.foe && !G.run && G.st === null ? G.been.filter(k => k !== G.sys && !hostile(G, k)) : [];
  function star(G, k) { if (!stars(G).includes(k)) return false; G.sys = k; G.day++; return true; }
  function power(G, id) { if (!G.foe || !ready(G, id) || !['super-beam', 'cloak'].includes(id)) return null; G.used.push(id); G.foe = null; const e = { id }; if (id === 'super-beam') G.credits += e.got = 500; return e; }
  const guard = G => { const id = ['power-shield', 'flash'].find(i => ready(G, i)); if (id) G.used.push(id); return id || null; }, toss = (G, e) => { e.die = d6(G); if (has(G, 'sword')) { e.two = d6(G); if (e.two > e.die) [e.die, e.two] = [e.two, e.die]; } return e; };
  // ---- the enemy worlds (owner, Dec 29, 2026: "you become a mark three level 12, until you could take on the Cybermorphs and destroy their world", and the other enemy threats)
  // the owner: level 8 and up, and each has an artifact you can't get anywhere else. First pass, mine: what the artifacts are, three fights in a row, the pay, (Flash from the Phenom is the owner's)
  const WORLDS = { void_system: ['Solrath', 'Azrath', 8], cynthara: ['Gadversee', 'The Mother', 12, 'cybernet'], kronos: ['Arctides', 'Vorstane', 8], genesis: ['Kaijurai', 'Vorrax', 8], noctyra: ['Phenom', 'Xerathion', 8], cybernet: ['Cybermorph', 'Prime Nexus', 12] }, STEPS = 3, SPOILS = [30000, 100000];
  const relic = f => C.abilities.find(a => a.faction === f && (a.how === 'world' || a.id === 'flash'));
  // the end of the campaign, in the owner's order (Dec 29, 2026): the Cybermorphs, then the Gadversee, and last the suns, the Coronae, who come for your own home sun (that it's yours is a first pass)
  const fell = (G, k) => (G.fallen || []).includes(k), worldOf = (G, k) => WORLDS[k] || (k === HOME[G.side] && fell(G, 'cynthara') ? ['Coronae', 'The Queen of the Coronae', 12] : null), finale = G => !fell(G, 'cybernet') ? 'cybernet' : !fell(G, 'cynthara') ? 'cynthara' : fell(G, HOME[G.side]) ? null : HOME[G.side];
  const siege = G => { const w = worldOf(G, G.sys); if (!w || (G.fallen || []).includes(G.sys) || G.st !== null || G.foe || G.run) return null; const at = G.siege && G.siege.k === G.sys ? G.siege.n : 0; return { f: w[0], boss: w[1], lvl: w[2], n: at, need: w[3] && !fell(G, w[3]) ? WORLDS[w[3]][0] : null, ok: G.level >= w[2] && (!w[3] || fell(G, w[3])), of: STEPS }; };
  function siegeWon(G) { const w = siege(G); if (!w) return null; const n = w.n + 1; if (n < STEPS) { G.siege = { k: G.sys, n }; return { n, left: STEPS - n }; } G.siege = null; G.fallen = [...(G.fallen || []), G.sys]; const e = { fell: w.f, all: w.f === 'Coronae', next: finale(G), got: w.f === 'Coronae' ? 500000 : SPOILS[['Cybermorph', 'Gadversee'].includes(w.f) ? 1 : 0] }; G.credits += e.got; const a = relic(w.f); if (a && !fit(G).owned.includes(a.id)) { G.owned.push(a.id); if (G.on.length < slots(G)) G.on.push(a.id); e.won = a; } return e; }
  // ---- the fog (owner, Dec 29, 2026): you only know the systems you've been to, the ones next to them, and where your job is
  const seen = G => { const s = new Set(G.been); for (const k of G.been) for (const t of gates(k)) s.add(t); if (G.job) s.add(G.job.sys); if (G.level > 7) { for (const k in WORLDS) s.add(k); s.add(HOME[G.side]); } return s; };
  const station = G => G.st === null || G.st === undefined ? null : here(G)[G.st];
  // ---- flying
  function leave(G) { if (G.foe || G.run) return false; G.st = null; return true; }
  function dock(G, i) { const s = here(G)[i]; if (!s || G.foe || G.run || !open(G, s)) return null; G.st = i; G.last = [G.sys, i]; G.boosts = lv(G).boosts; fit(G).used = []; return pay(G); }
  function jump(G, to) {                                                          // through a gate. In hostile space a patrol may find you
    if (G.foe || G.run || !gates(G.sys).includes(to)) return null; G.sys = to; G.st = null; G.siege = null; G.day++; G.dmg = Math.max(0, G.dmg - (has(G, 'living-hull') ? 20 : 5)); const first = !G.been.includes(to); if (first) G.been.push(to); if (G.mined === G.sys) G.mined = null; const e = { to, first, die: 0 };
    if (G.job && G.job.chase && G.job.stage === 'back') { G.job.chase = 0; e.foe = G.foe = { n: 'crew', chase: 1 }; return e; } const h = hostile(G, to), risk = h ? 3 : own(S(to).f) ? 0 : 1; if (risk) { e.die = d6(G); if (e.die <= risk - (bonus(G) > 1 ? 1 : 0)) { G.foe = { n: h ? own(S(to).f) ? S(to).f + ' patrol' : 'Hostile patrol' : 'Pirates' }; e.foe = G.foe; } } return e;
  }
  const hitNeed = G => 4 - (bonus(G) ? 1 : 0), jobNeed = G => { const g = G.job.rank - rank(G); return g > 2 ? 0 : Math.max(2, 4 + g - bonus(G)); };
  function hurt(G, n) { G.dmg += n; if (G.dmg < life(G)) return false; [G.sys, G.st] = G.last; G.dmg = Math.floor(life(G) / 2); G.foe = null; G.siege = null; G.job = null; G.day++; G.lostN = (G.lostN || 0) + 1; return true; }
  function fight(G) { if (!G.foe) return null; const e = toss(G, { need: hitNeed(G) }); e.hit = e.die >= e.need; if (e.hit) { G.foe = null; G.credits += e.got = 500; } else if (!(e.saved = guard(G))) { e.lost = MISS; e.dead = hurt(G, MISS); } return e; }
  function boost(G) { if (!G.foe || !G.boosts) return false; G.boosts--; G.foe = null; return true; }
  // Bounties are hunts (owner, Dec 29, 2026): a few points to fight or search your way through, then the target, and on the way home their crew tries to take them back. The harder the target the more points, and a really big payout. The payouts are a first pass
  const HUNT = [{ steps: ['wing', 'last'], pay: 5000 }, { steps: ['wing', 'trail', 'last'], pay: 40000, chase: 1 }, { steps: ['wing', 'trail', 'guard', 'last'], pay: 120000, chase: 1 }, { steps: ['wing', 'trail', 'guard', 'last'], pay: 200000, chase: 1 }];
  const step = j => j.kind === 'bounty' && j.steps ? j.steps[j.leg - 1] : 'last';
  function beat(G) {
    const j = G.job; if (step(j) === 'last') { j.stage = 'back'; return { job: j }; } j.leg++; j.miss = 0; const last = step(j) === 'last', L = within(G, 1, 2).filter(k => k !== G.sys && !WORLDS[k] && !(last && stations(k).some(s => s.f === j.f))); if (L.length) j.sys = pickOf(G, L); return { fled: j.sys };   // the last one is never at your own faction's door, so there is always a way home
  }
  function trail(G) { if (!atJob(G) || step(G.job) !== 'trail') return null; const e = { die: d6(G) }; if (e.die > 4) G.credits += e.got = e.die * 200; e.fled = beat(G).fled; if (e.die < 3) { G.foe = { n: 'Pirates' }; e.foe = G.foe; } return e; }
  // ---- a ship battle (war.js) is over
  function warWon(G, job) { if (job) return beat(G); G.foe = null; G.credits += 500; return { got: 500 }; }
  const warLost = G => { hurt(G, 1e6); return { dead: true }; };
  function heal(G) { if (!G.kits || !G.dmg) return 0; G.kits--; const n = Math.min(20, G.dmg); G.dmg -= n; return n; }
  const belt = G => S(G.sys).i.find(i => i.k === 'b');
  function mine(G) { if (!belt(G) || G.st !== null || G.foe || G.mined === G.sys + G.day) return null; G.mined = G.sys + G.day; const e = { die: d6(G) }; if (e.die === 1) { G.foe = { n: 'Pirates' }; e.foe = G.foe; } else G.credits += e.got = e.die === 6 ? 1000 : e.die * 100; return e; }                         // first pass
  // ---- missions
  const within = (G, lo, hi) => { const m = far(G.sys); return Object.keys(m).filter(k => m[k] >= lo && m[k] <= hi && S(k).f !== 'Heart' && S(k).f !== 'Hidden'); };
  function offers(G) {                                                            // three jobs on the board. They change after you finish one, or after a few days
    const s = station(G); if (!s || !own(s.f)) return []; const k = G.sys + G.st, o = G.offers[k]; if (o && G.day - o.day < 4 && o.done === G.done) return o.l; const r = rank(G), L = [], q = Math.min(2, r), enemy = BLOC[1 - blocOf(s.f)], add = j => L.push({ ...j, f: s.f, from: G.sys, stage: 'go' });
    const a = pickOf(G, LANE.filter(x => x[1] === q)); add({ kind: 'lane', n: a[0], rank: a[1], pay: a[2], sys: pickOf(G, within(G, 1, 2)), foe: 'Pirates' });
    const b = Math.min(2, r + (d6(G) > 4 ? 1 : 0)); const bf = pickOf(G, enemy), top = r === 3, hu = HUNT[top ? 3 : b]; add({ kind: 'bounty', n: 'Bounty', who: top ? 4 : 1 + b, rank: b, leg: 1, legs: hu.steps.length, steps: hu.steps, chase: hu.chase, wanted: top, pay: hu.pay, sys: pickOf(G, within(G, 1, 3)), foe: bf });
    const c = pickOf(G, BOARD.filter(x => x[1] === q)), cf = pickOf(G, enemy.filter(f => DECK[f])); add({ kind: 'board', id: c[0], n: { rescue: 'Rescue the hostage', destroy: 'Destroy the ship', capture: 'Capture the target' }[c[0]], rank: c[1], pay: c[2], sys: pickOf(G, within(G, 1, 3)), foe: cf, deck: DECK[cf] });
    if (r === 3 && G.level > 8 && rep(G, s.f) > 7 && S(G.sys).r === 'capital') for (const id in LEADERS) if (LEADERS[id][2] !== blocOf(s.f) && !G.held.includes(id)) add({ kind: 'board', id, n: 'Capture ' + LEADERS[id][0], rank: 3, pay: 50000, sys: pickOf(G, within(G, 3, 6)), foe: Object.keys(DECK).find(f => DECK[f] === LEADERS[id][1]), deck: LEADERS[id][1], big: 1 });
    G.offers[k] = { day: G.day, done: G.done, l: L }; return L;
  }
  function accept(G, i) { const o = offers(G)[i]; if (!o || G.job) return false; G.job = { ...o }; (G.tally = G.tally || {})[o.kind] = (G.tally[o.kind] || 0) + 1; return true; }
  function drop(G) { if (!G.job || G.run && !G.run.over) return false; G.job = null; G.run = null; return true; }
  const atJob = G => !!G.job && G.job.stage === 'go' && G.sys === G.job.sys && G.st === null && !G.foe && !G.run;
  function attempt(G, x) { const beam = x === 'beam'; if (beam) { if (!ready(G, 'super-beam')) return null; x = undefined; }                                                        // an everyday mission is one roll
    if (!atJob(G) || G.job.kind === 'board' || step(G.job) === 'trail' || x && !G[x + 's']) return null; if (x) G[x + 's']--; if (beam) G.used.push('super-beam'); const e = toss(G, { plus: beam ? 2 : x === 'super' ? 1 : x === 'nuke' ? 2 : 0, need: jobNeed(G) }); e.hit = e.need > 0 && e.die + e.plus >= e.need; if (e.hit) { const w = beat(G); if (w.fled) e.fled = w.fled; } else if (!(e.saved = guard(G))) { e.lost = MISS; e.dead = hurt(G, MISS); } return e;
  }
  function board(G) {
    if (!atJob(G) || G.job.kind !== 'board') return null; const j = G.job, t = Math.min(2, j.rank), id = j.id; G.run = R.game(CARDS, j.deck, id, Math.max(0, j.rank - rank(G)), G.rnd || Math.random, t, R.setmap(MAPS, j.deck, j.rank, id), { suit: G.suit, arm: G.arm, mech: G.mech ? mechOf(G.mech).k : 0 }); G.run.pay = j.pay; if (has(G, 'cutter')) G.run.items.push('charge'); if (has(G, 'run')) G.run.runner = true; if (has(G, 'titan-heart')) { G.run.life += 20; G.run.max += 20; } return G.run;
  }
  function out(G) { const r = G.run; if (!r || !r.over) return null; G.run = null; if (r.over === 'lost') { const j = G.job; hurt(G, 1e6); return { dead: true, job: j }; } G.credits += r.credits; G.job.stage = 'back'; return { win: true, credits: r.credits }; }
  function shift(G, f, n) { G.rep[f] = Math.max(-10, Math.min(10, rep(G, f) + n)); }
  function pay(G) {                                                               // any station of the faction that hired you pays you
    const e = { dock: station(G) }, j = G.job; if (!j || j.stage !== 'back' || e.dock.f !== j.f) return e; const r = rank(G), n = 1; G.credits += j.pay; shift(G, j.f, n); if (own(j.foe)) shift(G, j.foe, -1); if (j.rank >= r) { G.xp = (G.xp || 0) + (j.kind === 'board' ? 2 : 1); while (G.xp >= XP) { G.xp -= XP; G.pr++; } } if (j.big) G.held.push(j.id); G.done++; G.job = null; const arc = chapter(G, j); return Object.assign(e, { arc, paid: j.pay, job: j, rep: n, up: rank(G) > r ? rank(G) : null, champ: j.big && Object.keys(LEADERS).filter(k => LEADERS[k][2] !== blocOf(G.side)).every(k => G.held.includes(k)) });
  }
  // ---- the dealers. Reputation decides who sells to you, and where (campaign.json)
  const fac = f => C.factions.find(x => x.name === f), markOf = l => l < 5 ? 0 : l < 9 ? 1 : 2, tierOk = (G, s, t) => { const v = rep(G, s.f), cap = S(G.sys).r === 'capital' && S(G.sys).f === s.f; return t === 0 ? v >= 1 : t === 1 ? v >= 4 && (s.main || cap) : v >= 8 && cap; };
  const WHY = (f, t) => t === 0 ? 'You need to be Accepted by ' + f + ', reputation 1.' : t === 1 ? 'You need to be Friendly with ' + f + ', reputation 4, at the main station of one of its systems.' : 'You need to be Trusted by ' + f + ', reputation 8, at its capital, ' + fac(f).capital + '.';
  const mechOf = n => { const m = C.mechs.find(x => x.name === n), i = C.mechs.indexOf(m); return { ...m, img: i + 1, k: m.price < 34000 ? 1 : 2 }; }, sells = k => C.mechs.filter(m => m.sold.some(n => n === S(k).n)).map(m => mechOf(m.name));      // k: Mark Two under 34,000 credits, Mark Three from there up (first pass)
  const look = G => G.style && G.style !== 'f' ? G.style : '';                  // the picture of the build you fly: scout, balanced or gunship
  function shop(G, room) {
    const s = station(G), L = [], put = (id, n, cost, why, o = {}) => L.push({ id, n, cost, why: why || (cost > G.credits ? 'You need ' + (cost - G.credits).toLocaleString('en-US') + ' more credits.' : ''), ...o }); if (!s) return L; const mk = markOf(G.level), f = s.f, ok = own(f);
    if (room === 'ships') {
      if (G.dmg) put('fix', 'Repair ' + G.dmg + ' life', Math.min(G.dmg * FIX, Math.max(FIX, Math.floor(G.credits / FIX) * FIX)), G.credits < FIX ? 'You need credits.' : ''); if (ok && G.level < 12) { const n = C.levels[G.level]; if (n.cost === 'ship') { const sh = fac(f).ships[n.mark - 1]; put('level', sh.name, sh.price, tierOk(G, s, n.mark - 1) ? '' : WHY(f, n.mark - 1), { sub: 'Level ' + n.level + '. ' + n.new, img: '../../battle/' + f.toLowerCase() + n.mark + look(G) + '.webp' }); } else put('level', 'Ship level ' + n.level, n.cost, tierOk(G, s, 0) ? '' : WHY(f, 0), { sub: n.new + '. ' + (n.hull + n.shield) + ' life' }); }
    }
    if (room === 'ships' && ok) for (const k of ['s', 'f', 'g']) { const q = WAR.STYLES[k], on = (G.style || 'f') === k; put('style:' + k, q.n, 0, on ? 'You fly this one.' : '', { sub: q.t + '. Free to change', img: '../../battle/' + G.ship.toLowerCase() + (mk + 1) + (k === 'f' ? '' : k) + '.webp' }); }
    if (room === 'guns' && ok) {
      if (G.gun < 2) put('gun', ['', 'Medium cannon', 'High cannon'][G.gun + 1], CANNON[G.gun + 1], !tierOk(G, s, G.gun + 1) ? WHY(f, G.gun + 1) : G.gun + 1 > mk ? 'Your ship has to be Mark ' + ['One', 'Two', 'Three'][G.gun + 1] + ' first.' : '', { sub: 'Helps you roll better', img: '../../gear/laser' + (G.gun + 1) + '.webp' });
      for (const [k, T, n, sub] of [['arm', ARM, 'pilot weapon', ' more damage a shot aboard'], ['suit', SUIT, 'pilot armor', ' more HP aboard, and you carry one more thing in']]) if (G[k] < 2) put(k, 'Mark ' + ['One', 'Two', 'Three'][G[k] + 1] + ' ' + n, T[G[k] + 1], !tierOk(G, s, 0) ? WHY(f, 0) : G[k] + 1 > mk ? 'Your ship has to be Mark ' + ['One', 'Two', 'Three'][G[k] + 1] + ' first.' : '', { sub: '10' + sub, img: k === 'arm' ? '../../gear/arm' + (G.arm + 1) + '.webp' : null });
    }
    if (room === 'supplies') {
      const no = ok && rep(G, f) < 0 ? 'They don’t trust you yet.' : ''; put('kit', 'Repair kit', KIT, G.kits >= MAX ? 'You can carry three.' : no, { sub: 'Repairs 20 life out in space. You have ' + G.kits }); put('super', 'Super Missile', SUPER, G.supers >= MAX ? 'You can carry three.' : no, { sub: 'Adds 1 to a mission roll. You have ' + G.supers, img: '../../gear/super.webp' });
      if (G.gen <= mk && G.gen < 3) put('gen', 'Shield generator', GEN[G.gen], ok && !tierOk(G, s, 0) ? WHY(f, 0) : '', { sub: 'Helps you roll better. You have ' + G.gen }); if (f === 'Solarion' && !fit(G).owned.includes('heat-shield')) put('heat-shield', 'Heat Shield', 6000, tierOk(G, s, 1) ? '' : WHY(f, 1), { sub: ab('heat-shield').does }); if (f === 'Imperium') put('nuke', 'Nuke', NUKE, !lv(G).nukes ? 'It takes a level 8 ship to carry one.' : G.nukes >= lv(G).nukes ? 'Your ship can’t carry more.' : no, { sub: 'Adds 2 to a mission roll. Only the Imperium sells them' });
    }
    if (room === 'mechs') for (const m of sells(G.sys)) put('mech:' + m.name, m.name, m.price, fit(G).mechs.includes(m.name) ? 'It’s yours.' : ok && !tierOk(G, s, 0) ? WHY(f, 0) : G.level < 4 ? 'It takes a level 4 ship to carry a mech.' : '', { sub: 'Your mech does ' + m.k * 10 + ' more a shot, and takes ' + (m.k + 1) * 10 + ' HP of hits for you', img: '../../battle/mech' + m.img + '.webp', tall: 1 });
    return L;
  }
  function buy(G, room, id) {
    const q = shop(G, room).find(x => x.id === id); if (!q || q.why || q.cost > G.credits) return null; G.credits -= q.cost; if (id === 'fix') G.dmg = Math.max(0, G.dmg - Math.floor(q.cost / FIX)); else if (id === 'level') { G.level++; if (C.levels[G.level - 1].cost === 'ship') { G.ship = station(G).f; G.dmg = 0; } G.boosts = lv(G).boosts; } else if (id.startsWith('style:')) G.style = id.slice(6); else if (id.startsWith('mech:')) { G.mech = id.slice(5); if (!fit(G).mechs.includes(G.mech)) G.mechs.push(G.mech); } else if (id === 'heat-shield') fit(G).owned.push(id); else if (id === 'kit' || id === 'super' || id === 'nuke') G[id + 's']++; else G[id]++; return q;
  }
  const whereMech = G => C.mechs.map(m => mechOf(m.name)).map(m => ({ m, at: m.sold.map(n => Object.keys(MAP).find(k => S(k).n === n)).filter(Boolean).map(k => ({ k, n: far(G.sys)[k] })).sort((a, b) => a.n - b.n)[0] })).filter(x => x.at).sort((a, b) => a.at.n - b.at.n);
  // Auto play: the next button to press. It works its way up the ranks, buys what helps, and goes for the leaders at the end
  function think(G) {
    if (G.foe && ready(G, 'super-beam')) return 'power:super-beam'; if (G.foe) return G.dmg + 20 >= life(G) && G.boosts ? 'boost' : G.dmg > 10 && G.kits ? 'heal' : 'fight'; const st = station(G), side = G.side, near = f => { const m = far(G.sys); return Object.keys(m).filter(k => stations(k).some(s => s.f === f)).sort((a, b) => m[a] - m[b])[0]; }, cap = Object.keys(MAP).find(k => S(k).f === side && S(k).r === 'capital'), top = rep(G, side) >= 8 && (G.level === 8 || rank(G) === 3 || G.gun === 1 && G.level > 8);
    if (atJob(G)) return G.job.kind === 'board' ? 'board' : step(G.job) === 'trail' ? 'trail' : jobNeed(G) > 3 && G.supers ? 'try:super' : 'try'; if (st && !G.job) {
      for (const r of ['ships', 'guns', 'supplies', 'mechs']) { const q = shop(G, r).find(q => !q.why && q.id !== 'nuke' && !q.id.startsWith('style') && !(q.id.startsWith('mech') && G.mech)); if (q) return { room: r, buy: q.id }; }
      if (st.f === side && !(top && G.sys !== cap)) { const O = offers(G), i = O.findIndex(o => o.big), T = G.tally || {}, v = O.map((o, i) => [(T[o.kind] || 0) * (o.kind === 'lane' ? 2 : 1) + (o.kind === 'board' && G.done < 3 ? 9 : 0) + (o.rank > rank(G) ? .5 : 0) + (o.kind === 'lane' ? .2 : 0), i])   /* the kind you've done least comes next, so the mix keeps going */.sort((a, b) => a[0] - b[0])[0][1]; return { room: 'missions', take: i < 0 ? v : i }; }
    }
    const to = G.job ? G.job.stage === 'go' ? G.job.sys : near(G.job.f) : top ? cap : near(side), f = G.job ? G.job.f : side; if (to === G.sys && !(G.job && G.job.stage === 'go')) { const i = here(G).findIndex(s => s.f === f && s.main), j = i < 0 ? here(G).findIndex(s => s.f === f) : i; return 'dock:' + j; } if (st) return 'leave'; return 'jump:' + route(G.sys, to)[0];
  }
  const pack = G => JSON.stringify({ ...G, rnd: undefined, run: G.run ? { ...G.run, cards: Object.keys(G.run.cards).filter(k => k.includes('#')) } : null }, (k, v) => v instanceof Set ? { $set: [...v] } : v instanceof Map ? { $map: [...v] } : v);
  function unpack(s) {
    const G = JSON.parse(s, (k, v) => v && v.$set ? new Set(v.$set) : v && v.$map ? new Map(v.$map) : v), r = G.run; if (r) { r.rnd = Math.random; const own = r.cards; r.cards = Object.fromEntries(CARDS.filter(c => c.deck === r.deck.split('-')[0]).map(c => [c.id, c])); for (const id of own) { const src = id.split('#')[0]; r.cards[id] = { ...CARDS.find(c => c.id === src), id, src }; } for (const q of r.placed) if (!r.cards[q.id]) r.cards[q.id] = CARDS.find(c => c.id === q.id); } return fit(G);
  }
  return { worldOf, finale, look, step, trail, HUNT, fit, slots, has, ready, equip, wear, arcOf, ab, stars, star, power, seen, CH, LIVE, game, S, gates, stations, station, here, route, far, leave, dock, jump, fight, boost, warWon, warLost, WORLDS, relic, siege, siegeWon, heal, mine, belt, offers, accept, drop, atJob, attempt, board, out, shop, buy, lv, life, rank, bonus, rep, band, own, open, hostile, hitNeed, jobNeed, mechOf, sells, whereMech, markOf, think, pack, unpack, LEADERS, blocOf };
}
const api = { make, HOME, BLOC, RIVAL };
if (typeof module !== 'undefined') module.exports = api; else root.CAMPAIGN = api;
})(typeof window === 'undefined' ? this : window);
