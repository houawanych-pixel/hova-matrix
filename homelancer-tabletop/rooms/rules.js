// Room cards, laid like dominoes (owner, Dec 24, 2026). Open a door, draw a card, join it door to door.
// First-pass numbers: 4 life, one hit clears guards, two hits beat the boss, what's in the search pile.
(function (root) {
'use strict';
const SIDE = ['N', 'E', 'S', 'W'], KEYS = ['Y', 'O', 'R', 'P'], NAME = { Y: 'yellow', O: 'orange', R: 'red', P: 'purple' }, LIFE = 4, SHAPES = ['triangle', 'circle'];
const PILE = ['triangle', 'circle', 'care', 'care', 'grenade', 'credits', 'alarm', 'empty'], PRIZES = ['rifle', 'charge', 'belt'], CREDITS = 500;
const ITEM = { triangle: 'Triangle key piece', circle: 'Circle key piece', care: 'Care kit', grenade: 'Stun grenade', credits: '500 credits', alarm: 'Alarm', empty: 'Nothing', rifle: 'Rail Rifle', charge: 'Breaching Charge', belt: 'Shield Belt' };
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
function game(cards, deck, job, gap, rnd = Math.random) {
  const all = cards.filter(c => c.deck === deck), is = k => all.find(c => c.kind === k), mix = f => shuffle(all.filter(c => c.kind === 'room' && f(c)).map(c => c.id), rnd), wide = c => Object.keys(c.doors).length > 2;
  // twelve cards a mission: the start, three guard rooms, four other rooms, then the armory, the safe, the boss and the objective
  const guard = mix(c => c.guard).slice(0, 3), wides = mix(c => !c.guard && wide(c)).slice(0, 2), thin = mix(c => !c.guard && !wide(c)).slice(0, 2), first = shuffle([...wides, guard[0]], rnd), rest = shuffle([guard[1], guard[2], ...thin, is('loot').id, is('safe').id, is('boss').id, is(job).id], rnd);
  const G = { cards: Object.fromEntries(all.map(c => [c.id, c])), deck, job, need: Math.min(6, 4 + gap), stack: [...first, ...rest], placed: [], state: {}, pile: shuffle(PILE, rnd), prizes: shuffle(PRIZES, rnd), keys: [], items: ['care', 'care'], life: LIFE, max: LIFE, credits: 0, goal: false, over: null, fight: null, turns: 1, acted: false, rnd, jam: new Set(), lifts: [] };
  lay(G, is('start').id, { x: 0, y: 0, r: 0 }); G.state[is('start').id].seen = true; const s = doorsOf(is('start'), G.placed[0]).find(d => d.key === 'start'), o = OUT[s.s]; G.home = [s.x - (o[0] > 0 ? 1 : 0) + (o[0] ? 0 : -1), s.y - (o[1] > 0 ? 1 : 0) + (o[1] ? 0 : -1)]; G.at = [...G.home]; return G;
}
function lay(G, id, p) { const c = G.cards[id], q = { id, ...p }; G.placed.push(q); G.state[id] = { guards: c.kind === 'boss' ? 2 : c.guard ? 1 : 0, boss: c.kind === 'boss', searched: false, seen: false }; return q; }
const cardAt = (G, x, y) => G.placed.find(p => { const [w, h] = dims(p.r); return x >= p.x && y >= p.y && x < p.x + w && y < p.y + h; });
const sq = (G, x, y) => { const p = cardAt(G, x, y); if (!p) return ' '; const [i, j] = cellOf(p, x, y); return G.cards[p.id].cells[j][i]; };
const key = a => a.join();
function doors(G) {                                                              // every door on the table: joined, open to draw, or blocked by a wall
  const D = G.placed.flatMap(p => doorsOf(G.cards[p.id], p).map(d => ({ ...d, id: p.id })));
  for (const d of D) { const m = D.find(e => e.id !== d.id && e.x === d.x && e.y === d.y); if (m) { d.to = m.id; d.lock = [d.key, m.key].find(k => KEYS.includes(k)) || null; } else { const o = OUT[d.s]; d.shut = d.key === 'start' || G.jam.has(key([d.x, d.y])) || !!cardAt(G, d.x + (o[0] < 0 ? -1 : 0) + (o[0] ? 0 : 0), d.y + (o[1] < 0 ? -1 : 0)); } }
  return D;
}
const can = (G, k) => !k || G.keys.includes(k) || G.forced === k;
const sides = d => { const o = OUT[d.s]; return o[0] ? [[d.x - (o[0] > 0 ? 1 : 0), d.y - 1], [d.x - (o[0] > 0 ? 1 : 0), d.y]] : [[d.x - 1, d.y - (o[1] > 0 ? 1 : 0)], [d.x, d.y - (o[1] > 0 ? 1 : 0)]]; };        // the two squares just inside a door
function reach(G, from = G.at, max = 1e9, free = false) {
  const gates = new Map(); for (const d of doors(G)) if (d.to) for (const c of sides(d)) gates.set(key(c), { o: OUT[d.s], open: can(G, d.lock) || G.opened && G.opened.has(key([d.x, d.y])) });
  const seen = new Map([[key(from), { d: 0, from: null }]]), Q = [from];
  for (const [x, y] of Q) {
    const n = seen.get(key([x, y])).d; if (n >= max) continue; const here = cardAt(G, x, y); if (!free && n > 0 && !G.state[here.id].seen) continue;       // you stop as soon as you step into a new room
    for (const l of G.lifts) for (const [a, b] of [l, [l[1], l[0]]]) if (key(a) === key([x, y]) && !seen.has(key(b))) { seen.set(key(b), { d: n + 1, from: key(a) }); Q.push(b); }
    for (const o of OUT) { const k = [x + o[0], y + o[1]], s = key(k); if (seen.has(s) || sq(G, ...k) !== '.') continue; if (cardAt(G, ...k) !== here) { const g = gates.get(key([x, y])); if (!g || !g.open || g.o[0] !== o[0] || g.o[1] !== o[1]) continue; } seen.set(s, { d: n + 1, from: key([x, y]) }); Q.push(k); }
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
function enter(G) {                                                              // what happens in the room you just walked into
  const c = spot(G), s = G.state[c.id]; s.seen = true; if (s.guards > 0) { G.fight = { id: c.id, boss: s.boss, left: s.guards }; return { t: 'fight', boss: s.boss }; }
  if (c.kind === 'start' && G.goal && key(G.at) === key(G.home)) { G.over = 'win'; return { t: 'win' }; } return null;
}
function go(G, k) { const seen = reach(G); if (!seen.has(k) || !seen.get(k).d || G.fight || G.over) return null; const p = path(seen, k), n = seen.get(k).d; G.at = p[p.length - 1];  return p; }
function end(G) { G.turns++; G.acted = false; if (G.fight) G.fight.rolled = 0; }
function hitGuards(G) {
  const f = G.fight, s = G.state[f.id]; f.left--; s.guards = f.left; if (f.left > 0) return { hit: true, left: f.left };
  G.fight = null; let got = null; if (f.boss) got = 'P'; else if (!f.alarm) got = KEYS.slice(0, 3).find(k => !G.keys.includes(k)) || null; if (got) G.keys.push(got); return { hit: true, left: 0, key: got, boss: f.boss };
}
function roll(G, n) {
  const f = G.fight; if (!f || (f.rolled || 0) >= 2 || G.over) return null; f.rolled = (f.rolled || 0) + 1; const need = Math.max(2, G.need - (G.items.includes('rifle') ? 1 : 0)), die = n || 1 + Math.floor(G.rnd() * 6);
  if (die >= need) return { die, need, ...hitGuards(G) }; G.life--; if (G.life <= 0) G.over = 'lost'; return { die, need, hit: false };
}
const spend = (G, i) => { const k = G.items.indexOf(i); if (k < 0) return false; G.items.splice(k, 1); return true; };
function use(G, i) {
  if (G.over) return null; if (i === 'care') { if (G.life >= G.max || !spend(G, i)) return null; G.life++; return { t: 'care' }; }
  if (i === 'grenade') { if (!G.fight || !spend(G, i)) return null; return { t: 'grenade', ...hitGuards(G) }; } return null;
}
function lootable(G) { const c = spot(G); if (!c || G.fight || G.over || G.acted) return null; const s = G.state[c.id]; if (c.kind === 'safe') return s.done ? null : { t: 'safe', ok: SHAPES.every(k => G.items.includes(k)), need: SHAPES.filter(k => !G.items.includes(k)) }; if (c.kind === 'loot') return s.done ? null : { t: 'armory' }; if (c.kind === G.job) return G.goal ? null : { t: 'goal' }; if (c.kitroom && !s.searched) return { t: 'medbay' }; if (c.kind === 'room' && !s.searched) return { t: 'search' }; return null; }
function loot(G) {
  const l = lootable(G); if (!l) return null; const c = spot(G), s = G.state[c.id]; if (l.t === 'safe' && !l.ok) return null; G.acted = true;
  if (l.t === 'safe') { SHAPES.forEach(k => spend(G, k)); s.done = true; const g = G.prizes.shift(); G.items.push(g); if (g === 'belt') { G.max += 2; G.life += 2; } return { t: 'safe', got: g }; }
  if (l.t === 'armory') { s.done = true; G.items.push('grenade', 'grenade'); return { t: 'armory', got: 'grenade' }; }
  if (l.t === 'goal') { G.goal = true; return { t: 'goal' }; }
  s.searched = true; if (l.t === 'medbay') { G.items.push('care'); return { t: 'medbay', got: 'care' }; }
  const g = G.pile.shift() || 'empty'; if (g === 'credits') G.credits += CREDITS; else if (g === 'alarm') { s.guards = 1; G.fight = { id: c.id, left: 1, alarm: true }; } else if (g !== 'empty') G.items.push(g); return { t: 'search', got: g };
}
function blast(G, d) { if (!d.lock || !spend(G, 'charge')) return false; (G.opened = G.opened || new Set()).add(key([d.x, d.y])); G.acted = true; return true; }
const locked = G => doors(G).filter(d => d.to && d.lock && !can(G, d.lock) && !(G.opened && G.opened.has(key([d.x, d.y]))) && mine(G, d));
// ---- the computer's plan, used by the tests and the "play it for me" button
function plan(G) {
  if (G.over) return null; if (G.life < G.max && G.items.includes('care') && (G.life <= 2)) return { do: 'use', i: 'care' };
  if (G.fight) { if (G.items.includes('grenade')) return { do: 'use', i: 'grenade' }; return (G.fight.rolled || 0) < 2 ? { do: 'roll' } : { do: 'end' }; }
  const l = lootable(G); if (l && (l.t !== 'safe' || l.ok)) return { do: 'loot' };
  if (!G.goal) { const o = openable(G); if (o.length) return { do: 'open', d: o[0] }; }
  if (!G.goal && !G.acted && noDoors(G)) return { do: 'lift' };
  const far = reach(G), D = doors(G), aims = []; const c = spot(G);
  if (G.goal) aims.push([G.home, 0]); else {
    for (const d of D) { if (!d.to && !d.shut) sides(d).forEach(s => aims.push([s, 6])); if (d.to && !G.state[d.to].seen && can(G, d.lock)) { const e = D.find(q => q.id === d.to && q.x === d.x && q.y === d.y); sides(e).forEach(s => aims.push([s, 0])); } }
    for (const p of G.placed) { const q = G.cards[p.id], s = G.state[p.id]; if (q.kind === G.job || q.kind === 'loot' && !s.done || q.kind === 'room' && !s.searched || q.kind === 'safe' && !s.done && SHAPES.every(k => G.items.includes(k))) D.filter(e => e.id === p.id).forEach(e => sides(e).forEach(k => aims.push([k, q.kind === G.job ? -50 : 0]))); }
  }
  if (G.acted && aims.some(a => key(a[0]) === key(G.at))) return { do: 'end' };
  if (!G.goal) for (const l of G.lifts) if (!G.state[cardAt(G, ...l[1]).id].seen) aims.push([l[1], 0]);
  let best = null; for (const [s, w] of aims) { const n = far.get(key(s)); if (n && n.d && (!best || n.d + w < best.v)) best = { v: n.d + w, k: key(s) }; }
  if (!best) return G.acted ? { do: 'end' } : { do: 'stuck' };
  const p = path(far, best.k); return { do: 'go', k: key(p[p.length - 1]) };
}
const api = { KEYS, NAME, ITEM, JOBS, BOARD, LIFE, PILE, PRIZES, SHAPES, game, dims, cellOf, doorsOf, doors, sides, reach, path, fits, openable, draw, settle, lift, noDoors, enter, go, end, roll, use, loot, lootable, blast, locked, plan, here, spot, cardAt, sq, key, can };
if (typeof module !== 'undefined') module.exports = api; else root.ROOMS = api;
})(typeof window === 'undefined' ? this : window);
