// Room cards, laid like dominoes (owner, Dec 24, 2026). Open a door, draw a card, join it door to door.
// Fights are cards (owner, Dec 24, 2026): play enough ammo to take the enemy out, or a little to get away. Come prepared, find more,
// carry only so much, restock at your own ship, and in some places you can't. Big rooms are mech rooms: mechs hit harder and get away free.
// First-pass numbers: 4 life, 8 slots, enemy life, what's in the piles and in your ship.
(function (root) {
'use strict';
const SIDE = ['N', 'E', 'S', 'W'], KEYS = ['Y', 'O', 'R', 'P'], NAME = { Y: 'yellow', O: 'orange', R: 'red', P: 'purple' }, LIFE = 4, SLOTS = 8, BOMB = 30, MECH = 30, SHAPES = ['triangle', 'circle'];
const many = o => Object.entries(o).flatMap(([k, n]) => Array(n).fill(k));
const PILE = many({ ammo: 7, care: 2, grenade: 1, triangle: 1, circle: 1, credits: 1, alarm: 2, empty: 1 }), PRIZES = ['rifle', 'charge', 'belt'], CREDITS = 500;
const START = many({ smg: 1, ammo: 5, care: 1, grenade: 1 }), SHIP = many({ gun: 1, ammo: 4, care: 2, grenade: 1 }), SLOT = { gun: 2, rifle: 0, belt: 0 };            // your pack, and what waits in your ship
// weapons: each ammo card does `each`, plus `plus` on the total. run: ammo cards to get away. hit: lives you lose if you fall back instead
const GUNS = { side: { n: 'Sidearm', each: 10, plus: 0 }, smg: { n: 'Shell SMG', each: 10, plus: 10 }, gun: { n: 'Gunnar Rifle', each: 20, plus: 0 }, rifle: { n: 'Rail Rifle', each: 30, plus: 0 } };
const FOES = {
  sergeant: { n: 'Sergeant', life: 20, run: 1, hit: 1, copies: 3 }, officer: { n: 'Officer', life: 30, run: 1, hit: 1, copies: 3 }, zealot: { n: 'Zealot', life: 40, run: 1, hit: 1, copies: 2 }, warlord: { n: 'Warlord', life: 50, run: 2, hit: 2, copies: 1 },
  mech1: { n: 'Imperium Mech 1', life: 30, run: 0, hit: 1, mech: 1, copies: 3 }, mech2: { n: 'Imperium Mech 2', life: 60, run: 0, hit: 1, mech: 1, copies: 3 }, mech3: { n: 'Imperium Mech 3', life: 90, run: 0, hit: 2, mech: 1, copies: 2 },
  captain: { n: 'Captain', life: 60, hit: 2, boss: 'ship' }, highlord: { n: 'High Lord', life: 70, hit: 2, boss: 'base' }
};
// Unity's and Orion's crews: names and ranks from the game's roster, the same total strength as the Imperium's
const crew = (s, n, foot, boss) => { foot.forEach(([k, name, life, copies]) => { FOES[s + '-' + k] = { n: name, life, run: life > 40 ? 2 : 1, hit: life > 40 ? 2 : 1, copies, side: s }; }); [[30, 1, 3], [60, 1, 3], [90, 2, 2]].forEach(([life, hit, copies], i) => { FOES[s + '-mech' + (i + 1)] = { n: n + ' Mech ' + (i + 1), life, run: 0, hit, mech: 1, copies, side: s }; }); FOES[s + '-boss'] = { n: boss, life: 60, hit: 2, boss: s, side: s }; };
crew('unity', 'Unity', [['trooper', 'Alliance Trooper', 20, 4], ['mira', 'Mira Dane', 30, 1], ['rowan', 'Rowan Hale', 40, 1], ['guard', 'Unity Elite Guard', 40, 2], ['selene', 'Selene Ward', 50, 1]], 'Commander Elara Voss');
crew('orion', 'Orion', [['trooper', 'Orion Survey Trooper', 20, 4], ['ryan', 'Ryan Solace', 30, 1], ['syra', 'Syra N’Tel', 40, 1], ['guard', 'Orion Vanguard', 40, 2], ['korvax', 'Korvax', 50, 1]], 'Admiral Caleb Rynn');
const ITEM = { ammo: 'Ammo', smg: 'Shell SMG', gun: 'Gunnar Rifle', triangle: 'Triangle piece', circle: 'Circle piece', care: 'Care kit', grenade: 'Stun grenade', credits: '500 credits', alarm: 'Alarm', empty: 'Nothing', rifle: 'Rail Rifle', charge: 'Breaching Charge', belt: 'Shield Belt' };
// the Boarding Operations rows of the owner's mission board: job, tier (0 low, 1 medium, 2 high), pay
const BOARD = [['rescue', 0, 15000], ['rescue', 1, 25000], ['destroy', 1, 35000], ['destroy', 2, 60000], ['capture', 1, 50000], ['capture', 2, 100000]];
const JOBS = { capture: 'Capture the target', rescue: 'Rescue the hostage', destroy: 'Destroy it' };
const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dims = r => r % 2 ? [16, 24] : [24, 16];
const turn = (x, y, r) => r === 0 ? [x, y] : r === 1 ? [16 - y, x] : r === 2 ? [24 - x, 16 - y] : [y, 24 - x];                                  // a point on the card, after r quarter turns clockwise
const cellOf = (p, x, y) => { x -= p.x; y -= p.y; const r = p.r; return r === 0 ? [x, y] : r === 1 ? [y, 15 - x] : r === 2 ? [23 - x, 15 - y] : [23 - y, x]; };
const MID = { N: [12, 0], S: [12, 16], W: [0, 8], E: [24, 8] }, OUT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const doorsOf = (card, p) => Object.keys(card.doors).map(d => { const [x, y] = turn(...MID[d], p.r), s = (SIDE.indexOf(d) + p.r) % 4; return { d, key: card.doors[d], x: p.x + x, y: p.y + y, s }; });
const hits = (a, b) => { const [w, h] = dims(a.r), [u, v] = dims(b.r); return a.x < b.x + u && b.x < a.x + w && a.y < b.y + v && b.y < a.y + h; };
// Two ways to play (owner): the fixed map, every card in its set place so you know where to go, or the randomizer, drawn as you open doors.
// On the fixed map a new room is your action for the turn, just like opening a door.
function game(cards, deck, job, gap, rnd = Math.random, tier = 0, map = null) {
  const crewOf = LETTER[deck] ? deck : undefined, all = cards.filter(c => c.deck === deck), is = k => all.find(c => c.kind === k), mix = f => shuffle(all.filter(c => c.kind === 'room' && f(c)).map(c => c.id), rnd), wide = c => Object.keys(c.doors).length > 2;
  // twelve cards a mission: the start, three guard rooms, four other rooms, then the armory, the safe, the boss and the objective
  const guard = mix(c => c.guard).slice(0, 3), wides = mix(c => !c.guard && wide(c)).slice(0, 2), thin = mix(c => !c.guard && !wide(c)).slice(0, 2), first = shuffle([...wides, guard[0]], rnd), rest = shuffle([guard[1], guard[2], ...thin, is('loot').id, is('safe').id, is('boss').id, is(job).id], rnd);
  const G = { cards: Object.fromEntries(all.map(c => [c.id, c])), deck, job, gap, noship: tier > 1, foot: shuffle(many(Object.fromEntries(Object.entries(FOES).filter(([, f]) => !f.boss && !f.mech && f.side === crewOf).map(([k, f]) => [k, f.copies]))), rnd), mechs: shuffle(many(Object.fromEntries(Object.entries(FOES).filter(([, f]) => f.mech && f.side === crewOf).map(([k, f]) => [k, f.copies]))), rnd), chief: Object.keys(FOES).find(k => FOES[k].boss === deck), stack: [...first, ...rest], placed: [], state: {}, pile: shuffle(PILE, rnd), prizes: shuffle(PRIZES, rnd), keys: [], items: [...START], ship: [...SHIP], life: LIFE, max: LIFE, credits: 0, goal: false, over: null, fight: null, turns: 1, acted: false, rnd, jam: new Set(), lifts: [] };
  if (map) { G.fixed = true; G.stack = []; G.ship.push('ammo', 'ammo', 'ammo'); for (const [id, x, y, r] of map) lay(G, id, { x, y, r }); G.placed.sort((a, b) => (G.cards[b.id].kind === 'start') - (G.cards[a.id].kind === 'start')); } else lay(G, is('start').id, { x: 0, y: 0, r: 0 }); G.state[is('start').id].seen = true; const s = doorsOf(is('start'), G.placed[0]).find(d => d.key === 'start'), o = OUT[s.s]; G.home = [s.x - (o[0] > 0 ? 1 : 0) + (o[0] ? 0 : -1), s.y - (o[1] > 0 ? 1 : 0) + (o[1] ? 0 : -1)]; G.at = [...G.home]; return G;
}
const LETTER = { unity: 'U', orion: 'O' };                                          // Unity's and Orion's ships are the same class layout as the Imperium's
const setmap = (maps, deck) => LETTER[deck] ? maps.ship.map(([id, ...p]) => [LETTER[deck] + id.slice(1), ...p]) : maps[deck];
function lay(G, id, p) { const c = G.cards[id], q = { id, ...p }; G.placed.push(q); G.state[id] = { guards: c.kind === 'boss' || c.guard ? 1 : 0, floor: [], boss: c.kind === 'boss', searched: false, seen: false }; return q; }
const cardAt = (G, x, y) => G.placed.find(p => { const [w, h] = dims(p.r); return x >= p.x && y >= p.y && x < p.x + w && y < p.y + h; });
const sq = (G, x, y) => { const p = cardAt(G, x, y); if (!p) return ' '; const [i, j] = cellOf(p, x, y); return G.cards[p.id].cells[j][i]; };
const key = a => a.join();
function doors(G) {                                                              // every door on the table: joined, open to draw, or blocked by a wall
  const D = G.placed.flatMap(p => doorsOf(G.cards[p.id], p).map(d => ({ ...d, id: p.id })));
  for (const d of D) { const m = D.find(e => e.id !== d.id && e.x === d.x && e.y === d.y); if (m) { d.to = m.id; d.lock = [d.key, m.key].find(k => KEYS.includes(k)) || null; } else { const o = OUT[d.s]; d.shut = G.fixed || d.key === 'start' || G.jam.has(key([d.x, d.y])) || !!cardAt(G, d.x + (o[0] < 0 ? -1 : 0) + (o[0] ? 0 : 0), d.y + (o[1] < 0 ? -1 : 0)); } }
  return D;
}
const can = (G, k) => !k || G.keys.includes(k) || G.forced === k;
const sides = d => { const o = OUT[d.s]; return o[0] ? [[d.x - (o[0] > 0 ? 1 : 0), d.y - 1], [d.x - (o[0] > 0 ? 1 : 0), d.y]] : [[d.x - 1, d.y - (o[1] > 0 ? 1 : 0)], [d.x, d.y - (o[1] > 0 ? 1 : 0)]]; };        // the two squares just inside a door
function reach(G, from = G.at, max = 1e9, free = false) {
  const gates = new Map(); for (const d of doors(G)) if (d.to) for (const c of sides(d)) gates.set(key(c), { o: OUT[d.s], open: can(G, d.lock) || G.opened && G.opened.has(key([d.x, d.y])) });
  const seen = new Map([[key(from), { d: 0, from: null }]]), Q = [from];
  for (const [x, y] of Q) {
    const n = seen.get(key([x, y])).d; if (n >= max) continue; const here = cardAt(G, x, y); if (!free && n > 0 && (!G.state[here.id].seen || G.state[here.id].guards)) continue;        // you stop as soon as you step into a new room, or one with an enemy in it
    for (const l of G.lifts) for (const [a, b] of [l, [l[1], l[0]]]) if (key(a) === key([x, y]) && !seen.has(key(b))) { seen.set(key(b), { d: n + 1, from: key(a) }); Q.push(b); }
    for (const o of OUT) { const k = [x + o[0], y + o[1]], s = key(k); if (seen.has(s) || sq(G, ...k) !== '.') continue; if (cardAt(G, ...k) !== here) { const g = gates.get(key([x, y])); if (!g || !g.open || g.o[0] !== o[0] || g.o[1] !== o[1]) continue; if (G.fixed && G.acted && !G.state[cardAt(G, ...k).id].seen) continue; } seen.set(s, { d: n + 1, from: key([x, y]) }); Q.push(k); }
  }
  return seen;
}
const path = (seen, k) => { const p = []; while (k) { p.unshift(k.split(',').map(Number)); k = seen.get(k).from; } return p; };
function fits(G, id, d) {                                                        // every way this card can join that door
  const c = G.cards[id], out = [];
  for (let r = 0; r < 4; r++) for (const e of doorsOf(c, { x: 0, y: 0, r })) { if (e.key === 'start' || e.s !== (d.s + 2) % 4) continue; const p = { x: d.x - e.x, y: d.y - e.y, r }; if (!G.placed.some(q => hits(p, q)) && !out.some(q => q.x === p.x && q.y === p.y && q.r === p.r)) out.push(p); }
  return out;
}
const mine = (G, d) => sides(d).some(c => key(c) === key(G.at));
const here = G => cardAt(G, ...G.at);
function openable(G) { return G.fight || G.over || G.acted ? [] : doors(G).filter(d => !d.to && !d.shut && mine(G, d)); }
const leaves = (G, id, p) => { G.placed.push({ id, ...p }); const n = doors(G).some(d => !d.to && !d.shut); G.placed.pop(); return n; };       // never close the last open door
function draw(G, d) {                                                            // open a door: turn cards until one fits
  const tried = []; let hit = null; while (G.stack.length) { const id = G.stack.shift(); let f = fits(G, id, d); if (G.stack.length + tried.length) f = f.filter(p => leaves(G, id, p)); if (f.length) { hit = { id, f, d }; break; } tried.push(id); }
  G.stack.push(...tried); G.acted = true; if (!hit) G.jam.add(key([d.x, d.y])); return hit;
}
const noDoors = G => G.stack.length > 0 && !doors(G).some(d => !d.to && !d.shut);
function lift(G) {                                                               // every door used up: the lift in the first room takes you to the next card, laid on its own
  if (!noDoors(G) || G.fight || G.over || G.acted) return null; let i = G.stack.findIndex(id => Object.keys(G.cards[id].doors).length > 1); if (i < 0) i = 0; const id = G.stack.splice(i, 1)[0];
  const x = Math.max(...G.placed.map(p => p.x + dims(p.r)[0])) + 26, y = G.placed[0].y, p = lay(G, id, { x, y, r: 0 }), d = doorsOf(G.cards[id], p)[0]; G.jam.add(key([d.x, d.y])); G.lifts.push([G.home, sides(d)[0]]); G.acted = true; return { id, key: KEYS.includes(d.key) ? d.key : null };
}
const settle = (G, h, i) => lay(G, h.id, h.f[i % h.f.length]);
const spot = G => { const p = here(G); return p && G.cards[p.id]; };
// ---- fights
const count = (G, i) => G.items.filter(k => k === i).length, used = G => G.items.reduce((n, k) => n + (SLOT[k] ?? 1), 0), room = (G, i) => used(G) + (SLOT[i] ?? 1) <= SLOTS;
const spend = (G, i, n = 1) => { if (count(G, i) < n) return false; while (n--) G.items.splice(G.items.indexOf(i), 1); return true; };
const gain = (G, i) => { if (room(G, i)) { G.items.push(i); return true; } G.state[here(G).id].floor.push(i); return false; };
const foe = (G, k) => { const f = FOES[k]; return { ...f, k, life: f.life + G.gap * (f.mech ? 30 : 10) }; };
const boss = G => foe(G, G.chief);
function shots(G, life, mech) {                                                  // the fewest ammo cards that do it, and with which weapon
  if (mech) return { n: Math.ceil(life / MECH), w: 'mech' }; let b = null; for (const w of ['side', 'smg', 'gun', 'rifle']) if (w === 'side' || G.items.includes(w)) { const g = GUNS[w], n = Math.max(1, Math.ceil((life - g.plus) / g.each)); if (!b || n < b.n) b = { n, w }; } return b;
}
function face(G, alarm) { const c = spot(G), s = G.state[c.id]; if (!s.foe) { const pile = c.mech ? G.mechs : G.foot; s.foe = s.boss ? G.chief : pile.shift(); if (!s.boss) pile.push(s.foe); s.alarm = !!alarm; } G.fight = { id: c.id, boss: s.boss, alarm: s.alarm, e: foe(G, s.foe) }; return { t: 'fight', boss: s.boss, e: G.fight.e }; }
function odds(G) {                                                               // what this fight takes
  const f = G.fight; if (!f) return null; const e = f.e, a = count(G, 'ammo'), k = shots(G, e.life, e.mech), b = !e.mech && count(G, 'grenade') ? e.life <= BOMB ? { n: 0, w: k.w } : shots(G, e.life - BOMB) : null;
  return { have: a, kill: k, canKill: a >= k.n, bomb: b, canBomb: !!b && a >= b.n, run: f.boss ? null : e.run, canRun: !f.boss && a >= e.run };
}
function down(G) {
  const f = G.fight, s = G.state[f.id]; s.guards = 0; s.foe = null; G.fight = null; let got = null; if (f.boss) got = 'P'; else if (!f.alarm) got = KEYS.slice(0, 3).find(k => !G.keys.includes(k)) || null; if (got) G.keys.push(got); const drop = !got && !f.boss && !f.alarm ? 2 : 0; for (let i = 0; i < drop; i++) gain(G, 'ammo'); return { key: got, drop, boss: f.boss, e: f.e };
}
function kill(G, bomb) { const o = odds(G); if (!o || !(bomb ? o.canBomb : o.canKill)) return null; const p = bomb ? o.bomb : o.kill; if (bomb) spend(G, 'grenade'); spend(G, 'ammo', p.n); return { t: 'kill', n: p.n, w: p.w, bomb: !!bomb, ...down(G) }; }
const back = G => { G.at = [...G.back]; G.fight = null; };
function flee(G) { const o = odds(G); if (!o || !o.canRun) return null; spend(G, 'ammo', o.run); const e = G.fight.e; back(G); return { t: 'flee', n: o.run, e }; }
function hurt(G) { if (!G.fight) return null; const e = G.fight.e; G.life = Math.max(0, G.life - e.hit); if (!G.life) { G.over = 'lost'; G.fight = null; } else back(G); return { t: 'hurt', n: e.hit, e }; }
function enter(G) {                                                              // what happens in the room you just walked into
  const c = spot(G), s = G.state[c.id]; if (G.fixed && !s.seen) G.acted = true; s.seen = true; if (s.guards > 0) return face(G);
  if (c.kind === 'start' && G.goal && key(G.at) === key(G.home)) { G.over = 'win'; return { t: 'win' }; } return null;
}
// ---- your pack and your ship
const docked = G => !G.over && !G.fight && spot(G).kind === 'start' && (!G.noship || !G.left);
function load(G, i) { const k = G.ship.indexOf(i); if (!docked(G) || k < 0 || !room(G, i)) return false; G.ship.splice(k, 1); G.items.push(i); return true; }
function store(G, i) { if (!docked(G) || !spend(G, i)) return false; G.ship.push(i); return true; }
function leave(G, i) { if (G.fight || G.over || !spend(G, i)) return false; G.state[here(G).id].floor.push(i); return true; }
function take(G, i) { const f = G.state[here(G).id].floor, k = f.indexOf(i); if (G.fight || G.over || k < 0 || !room(G, i)) return false; f.splice(k, 1); G.items.push(i); return true; }
function stock(G) {                                                              // pack it the sensible way: the rifle, one care kit, a grenade, the rest ammo
  if (!docked(G)) return false; for (const i of [...G.items]) if (['smg', 'care', 'grenade', 'ammo', 'gun'].includes(i)) store(G, i); let any = 0; for (const i of ['gun', 'care', ...Array(9).fill('ammo'), 'grenade', 'care']) if (load(G, i)) any++; if (!G.items.includes('gun')) load(G, 'smg'); G.stocked = true; return any > 0;
}
function go(G, k) { const seen = reach(G); if (!seen.has(k) || !seen.get(k).d || G.fight || G.over) return null; const p = path(seen, k), home = here(G).id; G.at = p[p.length - 1]; let b = p[0]; for (let i = p.length - 2; i >= 0; i--) if (cardAt(G, ...p[i]).id !== here(G).id) { b = p[i]; break; } G.back = b; if (here(G).id !== home || spot(G).kind !== 'start') G.left = true; return p; }
function end(G) { G.turns++; G.acted = false; }
function use(G, i) {
  if (G.over) return null; if (i === 'care') { if (G.life >= G.max || !spend(G, i)) return null; G.life++; return { t: 'care' }; }
  return null;
}
function lootable(G) { const c = spot(G); if (!c || G.fight || G.over || G.acted) return null; const s = G.state[c.id]; if (c.kind === 'safe') return s.done ? null : { t: 'safe', ok: SHAPES.every(k => G.items.includes(k)), need: SHAPES.filter(k => !G.items.includes(k)) }; if (c.kind === 'loot') return s.done ? null : { t: 'armory' }; if (c.kind === G.job) return G.goal ? null : { t: 'goal' }; if (c.kitroom && !s.searched) return { t: 'medbay' }; if (c.kind === 'room' && !s.searched) return { t: 'search' }; return null; }
function loot(G) {
  const l = lootable(G); if (!l) return null; const c = spot(G), s = G.state[c.id]; if (l.t === 'safe' && !l.ok) return null; G.acted = true;
  if (l.t === 'safe') { SHAPES.forEach(k => spend(G, k)); s.done = true; const g = G.prizes.shift(); G.items.push(g); if (g === 'belt') { G.max += 2; G.life += 2; } return { t: 'safe', got: g }; }
  if (l.t === 'armory') { s.done = true; ['ammo', 'ammo', 'ammo', 'grenade'].forEach(i => gain(G, i)); return { t: 'armory', got: 'ammo' }; }
  if (l.t === 'goal') { G.goal = true; return { t: 'goal' }; }
  s.searched = true; if (l.t === 'medbay') { gain(G, 'care'); return { t: 'medbay', got: 'care' }; }
  const g = G.pile.shift() || 'empty'; let full = false; if (g === 'credits') G.credits += CREDITS; else if (g === 'alarm') { s.guards = 1; face(G, true); } else if (g !== 'empty') full = !gain(G, g); return { t: 'search', got: g, full };
}
function blast(G, d) { if (!d.lock || !spend(G, 'charge')) return false; (G.opened = G.opened || new Set()).add(key([d.x, d.y])); G.acted = true; return true; }
const locked = G => doors(G).filter(d => d.to && d.lock && !can(G, d.lock) && !(G.opened && G.opened.has(key([d.x, d.y]))) && mine(G, d));
// ---- the computer's plan, used by the tests and the "play it for me" button
function plan(G) {
  if (G.over) return null; if (G.life < G.max && G.items.includes('care') && G.life <= 2) return { do: 'use', i: 'care' };
  if (G.fight) { const o = odds(G); if (o.canKill && (o.kill.n < 3 || G.fight.boss || !o.canBomb)) return { do: 'kill' }; if (o.canBomb) return { do: 'bomb' }; if (o.canKill) return { do: 'kill' }; if (o.canRun) return { do: 'flee' }; return { do: 'hurt' }; }
  const s0 = G.state[here(G).id]; for (const i of s0.floor) if (room(G, i)) return { do: 'take', i }; for (const i of s0.floor) if ([...SHAPES, 'ammo'].includes(i)) for (const x of ['smg', 'grenade', 'care', ...(i === 'ammo' ? [] : ['ammo'])]) if (G.items.includes(x) && !(x === 'smg' && !G.items.includes('gun')) && !(x === 'care' && i === 'ammo' && count(G, 'care') < 2)) return { do: 'leave', i: x };
  const inShip = G.ship.filter(i => i === 'ammo').length, low = count(G, 'ammo') < 4 && Math.min(inShip + count(G, 'ammo'), SLOTS - 3 - G.items.filter(i => ['triangle', 'circle', 'charge'].includes(i)).length) > count(G, 'ammo'); if (docked(G) && (!G.stocked || low)) return { do: 'stock' };
  const l = lootable(G); if (l && (l.t !== 'safe' || l.ok)) return { do: 'loot' };
  if (!G.goal) { const o = openable(G); if (o.length) return { do: 'open', d: o[0] }; }
  if (!G.goal && !G.acted && noDoors(G)) return { do: 'lift' };
  const far = reach(G), D = doors(G), aims = [], a = count(G, 'ammo'), g = !!count(G, 'grenade');
  const ready = id => { const s = G.state[id]; if (!s.guards) return true; if (!s.foe && !s.boss) return a > 1; const e = foe(G, s.foe || G.chief); return a >= shots(G, e.life, e.mech).n || !e.mech && g && a >= (e.life <= BOMB ? 0 : shots(G, e.life - BOMB).n); };
  if (G.goal) aims.push([G.home, 0]); else {
    for (const d of D) { if (!d.to && !d.shut) sides(d).forEach(s => aims.push([s, 6])); if (d.to && (!G.state[d.to].seen || G.state[d.to].guards) && can(G, d.lock) && ready(d.to)) { const e = D.find(q => q.id === d.to && q.x === d.x && q.y === d.y); sides(e).forEach(s => aims.push([s, G.fixed && G.state[d.to].guards && !G.state[d.to].boss && G.keys.length > 2 ? 40 : 0])); } }
    for (const p of G.placed) { const q = G.cards[p.id], s = G.state[p.id]; if (!s.guards && (q.kind === G.job || q.kind === 'loot' && !s.done || q.kind === 'room' && !s.searched || q.kind === 'safe' && !s.done && SHAPES.every(k => G.items.includes(k)))) D.filter(e => e.id === p.id).forEach(e => sides(e).forEach(k => aims.push([k, q.kind === G.job ? -50 : 0]))); }
    for (const l of G.lifts) if (!G.state[cardAt(G, ...l[1]).id].seen) aims.push([l[1], 0]);
  }
  if (G.acted && aims.some(a => key(a[0]) === key(G.at))) return { do: 'end' };
  const pick = () => { let b = null; for (const [s, w] of aims) { const n = far.get(key(s)); if (n && n.d && (!b || n.d + w < b.v)) b = { v: n.d + w, k: key(s) }; } return b; }; let best = pick();
  if (!best || !G.goal && !a) { if (!G.noship && low && far.has(key(G.home)) && spot(G).kind !== 'start') best = { k: key(G.home) }; }
  if (!best) return { do: G.acted ? 'end' : 'stuck' };
  return { do: 'go', k: best.k };
}
const api = { setmap, KEYS, NAME, ITEM, JOBS, BOARD, LIFE, PILE, PRIZES, SHAPES, game, dims, cellOf, doorsOf, doors, sides, reach, path, fits, openable, draw, settle, lift, noDoors, enter, go, end, use, loot, GUNS, FOES, SLOTS, SLOT, BOMB, MECH, count, used, room, boss, odds, kill, flee, hurt, docked, load, store, leave, take, stock, lootable, blast, locked, plan, here, spot, cardAt, sq, key, can };
if (typeof module !== 'undefined') module.exports = api; else root.ROOMS = api;
})(typeof window === 'undefined' ? this : window);
