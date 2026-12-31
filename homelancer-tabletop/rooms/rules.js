// Room cards, laid like dominoes (owner, Dec 24, 2026). Open a door, draw a card, join it door to door.
// Lasers never run out (owner, Dec 25, 2026: hunting for ammo only made the game long). Roll the die, times ten. Still standing? It hits you back.
// Heavy weapons are the ones with limited shots: a rocket launcher and grenades. Your ship is your home base; big rooms are mech rooms.
// First-pass numbers: 4 life, 8 slots, enemy life, rocket 50, grenade 30, what's in the piles and in your ship.
(function (root) {
'use strict';
const SIDE = ['N', 'E', 'S', 'W'], KEYS = ['Y', 'O', 'R', 'P'], NAME = { B: 'boss', Y: 'yellow', O: 'orange', R: 'red', P: 'purple' }, LIFE = 4, SLOTS = 8, BOMB = 30, ROCKET = 50, MECH = 30, SHAPES = ['triangle', 'circle'];
const many = o => Object.entries(o).flatMap(([k, n]) => Array(n).fill(k));
const PILE = many({ care: 2, grenade: 3, rocket: 3, triangle: 1, circle: 1, credits: 2, alarm: 3, empty: 1 }), PRIZES = ['rifle', 'charge', 'belt'], CREDITS = 500;
// Searching (owner, Dec 29, 2026): a room holds what that kind of room would hold, and often there's nothing. Roll the die. 1 sets off the alarm; most numbers find nothing. What the good numbers find, by kind of room (first pass):
const FINDS = [[/Workshop|Weapon|Machine Shop|Vehicle/, 'weapons', { 5: 'grenade', 6: 'rocket' }], [/Cargo|Hangar|Store|Loading/, 'crates', { 5: 'grenade', 6: 'care' }], [/Barracks|Crew|Lounge|Security/, 'lockers', { 5: 'credits', 6: 'grenade' }], [/Mess|Galley|Canteen|Lobby/, 'shelves', { 6: 'care' }], [/Engineering|Plant|Coolant|Sensors|Operations|Bio Lab|Customs/, 'desks', { 6: 'credits' }]], finds = c => FINDS.find(f => f[0].test(c.name)) || null;   // halls and passages have nothing to search
const START = many({ care: 1, grenade: 1 }), SHIP = many({ gun: 1, stealth: 1, grenade: 1 }), SLOT = { launcher: 2, rifle: 0, belt: 0, triangle: 0, circle: 0 };            // your pack, and what waits in your ship
// lasers: your roll times ten, plus this
const GUNS = { laser: { n: 'Laser', plus: 0 }, gun: { n: 'Gunnar Rifle', plus: 10 }, rifle: { n: 'Rail Rifle', plus: 20 } };
// mechs are big (owner, Dec 29, 2026): Mark One 50, Mark Two 70, Mark Three 100
const FOES = {
  sergeant: { n: 'Sergeant', life: 20, run: 1, hit: 1, copies: 3 }, officer: { n: 'Officer', life: 30, run: 1, hit: 1, copies: 3 }, zealot: { n: 'Zealot', life: 40, run: 1, hit: 1, copies: 2 }, warlord: { n: 'Warlord', life: 50, run: 2, hit: 2, copies: 1 },
  mech1: { n: 'Imperium Mech 1', life: 50, run: 0, hit: 1, mech: 1, copies: 3 }, mech2: { n: 'Imperium Mech 2', life: 70, run: 0, hit: 1, mech: 1, copies: 3 }, mech3: { n: 'Imperium Mech 3', life: 100, run: 0, hit: 2, mech: 1, copies: 2 },
  captain: { n: 'Captain', life: 80, hit: 2, boss: 'ship' }, highlord: { n: 'High Lord', life: 90, hit: 2, boss: 'base' },
  kraeg: { n: 'Lord Kraeg', life: 100, hit: 2, boss: 'kraeg' },                    // the last boss, on his own capital ship (owner)
  vexa: { n: 'Vexa Drak', life: 50, run: 2, hit: 2, copies: 0 }, garrik: { n: 'Garrik Rend', life: 50, run: 2, hit: 2, copies: 0 }, nyx: { n: 'Nyx Dar’Kesh', life: 50, run: 2, hit: 2, copies: 0 },   // the named villains are rank S (owner): one of them holds the red deck on an Imperium ship
  bio2: { n: 'Bio Weapon, second form', life: 150, hit: 2, beast: 2, copies: 0 }, bio3: { n: 'Bio Weapon, third form', life: 200, hit: 2, beast: 3, copies: 0 },   // it changes when it gets away (owner, Dec 29, 2026)
  bio: { n: 'Bio Weapon', life: 100, hit: 2, beast: 1, copies: 0 }                    // what got out of the tank in the Bio Lab (owner): an alien, and it fights like a boss
};
// Unity's and Orion's crews: names and ranks from the game's roster, the same total strength as the Imperium's
const crew = (s, n, foot, boss) => { foot.forEach(([k, name, life, copies]) => { FOES[s + '-' + k] = { n: name, life, run: life > 40 ? 2 : 1, hit: life > 40 ? 2 : 1, copies, side: s }; }); [[50, 1, 3], [70, 1, 3], [100, 2, 2]].forEach(([life, hit, copies], i) => { FOES[s + '-mech' + (i + 1)] = { n: n + ' Mech ' + (i + 1), life, run: 0, hit, mech: 1, copies, side: s }; }); FOES[s + '-boss'] = { n: boss, life: 80, hit: 2, boss: s, side: s }; };
crew('unity', 'Unity', [['trooper', 'Alliance Trooper', 20, 4], ['mira', 'Mira Dane', 30, 1], ['rowan', 'Rowan Hale', 40, 1], ['guard', 'Unity Elite Guard', 40, 2], ['selene', 'Selene Ward', 50, 1]], 'Commander Elara Voss');
crew('orion', 'Orion', [['trooper', 'Orion Survey Trooper', 20, 4], ['ryan', 'Ryan Solace', 30, 1], ['syra', 'Syra N’Tel', 40, 1], ['guard', 'Orion Vanguard', 40, 2], ['korvax', 'Korvax', 50, 1]], 'Admiral Caleb Rynn');
const ITEM = { launcher: 'Rocket Launcher', rocket: 'Rocket', stealth: 'Stealth Gear', gun: 'Gunnar Rifle', triangle: 'Triangle piece', circle: 'Circle piece', care: 'Care kit', grenade: 'Stun grenade', credits: '500 credits', alarm: 'Alarm', empty: 'Nothing', rifle: 'Rail Rifle', charge: 'Breaching Charge', belt: 'Shield Belt' };
// the Boarding Operations rows of the owner's mission board: job, tier (0 low, 1 medium, 2 high), pay
const BOARD = [['rescue', 0, 15000], ['rescue', 1, 25000], ['destroy', 1, 35000], ['destroy', 2, 60000], ['capture', 1, 50000], ['capture', 2, 100000]];
const JOBS = { visit: 'Look around', capture: 'Capture the target', rescue: 'Rescue the hostage', destroy: 'Destroy it', kraeg: 'Capture Lord Kraeg', voss: 'Capture Commander Voss', rynn: 'Capture Admiral Rynn' };
// the three big bosses (owner): each faction's leader. Two are on their own capital ships, one is down in a planet facility
const CHIEF = { kraeg: 270, rynn: 210, voss: 260 };                                 // the leaders are the hardest fights in the game (owner); first-pass life
const LEADER = { kraeg: 'kraeg', voss: 'unity-boss', rynn: 'orion-boss' };
const shuffle = (a, rnd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dims = p => p.t ? [8, 8] : (p.r ?? p) % 2 ? [16, 24] : [24, 16];                        // p.t: a hall tile, two inches square
const turn = (x, y, r, t) => { const w = t ? 8 : 24, h = t ? 8 : 16; return r === 0 ? [x, y] : r === 1 ? [h - y, x] : r === 2 ? [w - x, h - y] : [y, w - x]; };                                  // a point on the card, after r quarter turns clockwise
const cellOf = (p, x, y) => { x -= p.x; y -= p.y; const r = p.r, w = p.t ? 7 : 23, h = p.t ? 7 : 15; return r === 0 ? [x, y] : r === 1 ? [y, h - x] : r === 2 ? [w - x, h - y] : [w - y, x]; };
const MID = { N: [12, 0], S: [12, 16], W: [0, 8], E: [24, 8] }, TMID = { N: [4, 0], S: [4, 8], W: [0, 4], E: [8, 4] }, OUT = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const doorsOf = (card, p) => Object.keys(card.doors).map(d => { const [x, y] = turn(...(card.tile ? TMID : MID)[d], p.r, card.tile), s = (SIDE.indexOf(d) + p.r) % 4; return { d, key: card.doors[d], x: p.x + x, y: p.y + y, s }; });
const hits = (a, b) => { const [w, h] = dims(a), [u, v] = dims(b); return a.x < b.x + u && b.x < a.x + w && a.y < b.y + v && b.y < a.y + h; };
// Two ways to play (owner). The fixed map: every card in its set place, so you know where to go; a new room is your action for the turn.
// Or roll it (owner, Dec 25, 2026): roll a die for every hall and draw it on the grid. After a set number of halls, that color's room cards come out.
// Every color has its own deck: its rooms, its soldiers, its key card and the next door. What is behind orange stays orange.
// Low missions stop at orange, Medium at red, High goes to purple.
// Only the main rooms are cards; the filler rooms are shelved (owner). Some halls have a guard in them: the die says so, and you can roll to sneak past.
// You start in yellow. Three halls there, four in orange, five in red, six in purple (owner: it grows as it goes), then that color's rooms.
// Two dice a hall: one for its shape, one for its guards. Yellow has one on a 5 or 6; orange on 4 and up, two on a 6; red on 3 and up, two on a 5, three on a 6 (owner).
const HALLS = [0, 3, 4, 5, 6], HALL = [0, '23', '24', '24', '21', '22', '28'], WATCH = [[0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 0, 1, 1], [0, 0, 0, 0, 1, 1, 2], [0, 0, 0, 1, 1, 2, 3], [0, 0, 0, 1, 1, 2, 3]], SNEAK = 4, GATE = { Y: '25', O: '26', R: '27', P: '29' };
// Pilot gear (owner, Dec 25, 2026): armor by mark gives you more HP and lets you carry one, two or three things in from your ship. A life is 10 HP. Your own gun and your mech have marks too.
function equip(G, k) { if (!k) return G; Object.assign(G, { life: LIFE + k.suit, max: LIFE + k.suit, carry: k.suit + 1, brought: 0, arm: ['laser', 'gun', 'rifle'][k.arm], mech: k.mech, plate: k.mech + 1 }); if (k.arm) G.ship = G.ship.map(i => i === 'gun' ? 'care' : i); return G; }
function game(cards, deck, job, gap, rnd = Math.random, tier = 0, map = null, kit = null) {
  const [place, who] = deck.split('-'), crewOf = who || (LETTER[deck] ? deck : undefined), all = cards.filter(c => c.deck === place), is = k => all.find(c => c.kind === k), mix = f => shuffle(all.filter(c => c.kind === 'room' && f(c)).map(c => c.id), rnd), letter = all[0].id[0];
  const ways = map && map.l || [], site = map && map.key || null; if (map && map.p) map = map.p; const G = { ace: shuffle(['vexa', 'garrik', 'nyx'], rnd)[0], cards: Object.fromEntries(all.map(c => [c.id, c])), deck, place: place === 'base' ? 'base' : 'ship', tier, job, gap, side: crewOf, foot: shuffle(many(Object.fromEntries(Object.entries(FOES).filter(([, f]) => !f.boss && !f.mech && f.side === crewOf).map(([k, f]) => [k, f.copies]))), rnd), mechs: shuffle(many(Object.fromEntries(Object.entries(FOES).filter(([, f]) => f.mech && f.side === crewOf).map(([k, f]) => [k, f.copies]))), rnd), chief: LEADER[job] || Object.keys(FOES).find(k => FOES[k].boss === (crewOf || place)), layers: [], placed: [], state: {}, pile: shuffle(PILE, rnd), prizes: shuffle(PRIZES, rnd), keys: [], items: [...START], ship: [...SHIP], life: LIFE, max: LIFE, credits: 0, goal: false, over: null, fight: null, turns: 1, acted: false, rnd, jam: new Set(), lifts: [], n: 0 };
  if (map) {                                                                    // the set map (owner, Dec 25, 2026): every ship and facility is its own place. The same colors, keys and guards as the rolled game, but the halls and rooms stay put
    G.fixed = G.dice = true; G.soldiers = new Map(); G.links = ways; G.site = site; if (!map.some(m => m[0] === '25')) G.keys.push('Y'); G.layers = [0, 1, 2, 3, 4].map(() => ({ halls: 0, cards: [] })); const deep = Math.max(...map.map(m => m[4])), zone = map.find(m => m[0] === is(job)?.id.slice(1)); G.last = zone && !LEADER[job] ? zone[4] : deep; if (job === 'visit') { G.peace = G.stocked = true; G.ship = []; if (!map.length) lay(G, is('start').id, { x: 0, y: 0, r: 0, L: 1 }); }
    for (const [i, x, y, r, L] of map) { const far = /^[A-Z]/.test(i), src = far ? i : letter + i.split('#')[0], id = far ? i : letter + i, c = G.cards[src] = G.cards[src] || cards.find(q => q.id === src); if (id !== src) G.cards[id] = { ...c, id, src }; if (!G.peace && (c.kind === 'hall' || c.kind === 'room' && !c.guard && !c.kitroom && L > 1 && rnd() < .5)) { const n = WATCH[L][die(G)]; if (n) G.soldiers.set(id, n); } lay(G, id, { x, y, r, L }); }
    if (!is('boss')) G.bossDown = true; else if (tier < 2 && !LEADER[job]) { const b = is('boss').id; if (G.state[b]) G.state[b].guards = 0; G.bossDown = true; } if (is('boss') && !G.state[is('boss').id]) G.bossDown = true;
  }
  else {
    const lab = all.find(c => c.id.endsWith('30')).id, g = mix(c => c.guard && c.id !== lab), last = tier + 2, end = k => last === k ? is(job).id : letter + GATE[KEYS[k]], med = all.find(c => c.kitroom).id; G.dice = true; G.last = last; G.soldiers = new Map();
    G.extra = mix(c => !c.guard && !c.kitroom); G.keys.push('Y'); const L = [[], [is('loot').id, g.pop(), end(1)], [is('safe').id, g.pop(), end(2)]]; if (last > 2) L.push([med, place === 'base' || rnd() < .5 ? lab : g.pop(), end(3)]); if (last > 3) L.push(LEADER[job] ? [is('boss').id] : [is('boss').id, is(job).id]);
    G.layers = L.map((c, k) => ({ halls: c.length ? HALLS[k] : 0, cards: shuffle(c, rnd) })); lay(G, is('start').id, { x: 0, y: 0, r: 0, L: 1 });
  }
  G.state[is('start').id].seen = true; const s = doorsOf(is('start'), G.placed[0]).find(d => d.key === 'start'), o = OUT[s.s]; G.home = [s.x - (o[0] > 0 ? 1 : 0) + (o[0] ? 0 : -1), s.y - (o[1] > 0 ? 1 : 0) + (o[1] ? 0 : -1)]; G.at = [...G.home]; return equip(G, kit);
}
const left = (G, k) => { const l = G.layers[k]; return l ? l.halls + l.cards.length : 0; };
const die = G => 1 + Math.floor(G.rnd() * 6);
const LETTER = { unity: 'U', orion: 'O' };                                          // Unity's and Orion's ships are the same class layout as the Imperium's
// Which place a mission is in (owner, Dec 26, 2026). Small missions are on small ships: Low is a frigate, Medium a destroyer or a cruiser, High a capital ship. A facility goes by the mission too: level 1, 2 or 3. Commander Voss's other hiding place is Unity's capital city
const HULL = { frigate: 'Frigate', destroyer: 'Destroyer', cruiser: 'Cruiser', capital: 'Capital Ship', carrier: 'Carrier' }, hull = (deck, job, level) => deck.startsWith('base') ? null : LEADER[job] || level > 1 ? 'capital' : level < 1 ? 'frigate' : job === 'rescue' ? 'destroyer' : 'cruiser';
const place = (deck, level, job) => { const h = hull(deck, job, level); return h ? h === 'capital' ? deck : deck + '/' + h : deck === 'base-unity' && job === 'voss' ? 'city' : (deck === 'base' ? ['mine', 'shaft', 'cold'] : ['dome', 'shaft2', 'relay'])[Math.min(2, level)]; };
const setmap = (maps, deck, level = 2, job = '') => { const k = maps[deck] && !LETTER[deck] && deck !== 'ship' ? deck : place(deck, level, job); return { ...maps[k], key: k }; };
const SITE = { mine: 'Old Mine', shaft: 'Foundry Shaft', cold: 'Cold Store', dome: 'Research Dome', shaft2: 'Foundry Shaft', relay: 'Relay Bunker', city: 'Port Meridian' }, siteName = k => SITE[k] || ({ ship: 'Imperium', unity: 'Unity', orion: 'Orion' }[k.split('/')[0]] || '') + ' ' + HULL[k.split('/')[1] || 'capital'];
function lay(G, id, p) { const c = G.cards[id], q = { L: 0, ...(c.tile ? { t: 1 } : {}), id, ...p }; G.placed.push(q); G.state[id] = { guards: G.soldiers && G.soldiers.get(id) || (c.kind === 'boss' || c.guard ? 1 : 0), L: q.L, floor: [], boss: c.kind === 'boss', searched: false, seen: false }; return q; }
const cardAt = (G, x, y) => G.placed.find(p => { const [w, h] = dims(p); return x >= p.x && y >= p.y && x < p.x + w && y < p.y + h; });
const CLOSED = new WeakMap(), closed = G => { let s = CLOSED.get(G); if (!s) { CLOSED.set(G, s = new Set()); for (const d of doors(G)) if (!d.to && d.key !== 'start') { const c = G.cards[d.id], { d: n, e } = seal(c, d.d), o = OUT[d.s], S = []; for (let i = 0; i < n; i++) for (const [t, k] of sides(d).entries()) for (let j = 0; j < e; j++) { const v = t ? j : -j; S.push(key([k[0] - o[0] * i + (o[1] ? v : 0), k[1] - o[1] * i + (o[0] ? v : 0)])); } if (!S.includes(key(G.at))) S.forEach(k => s.add(k)); } } return s; };
const sq = (G, x, y) => { const p = cardAt(G, x, y); if (!p || G.fixed && G.at && closed(G).has(key([x, y]))) return ' '; const [i, j] = cellOf(p, x, y); return G.cards[p.id].cells[j][i]; };
const key = a => a.join();
// Floors (owner, Dec 26, 2026): every floor is its own map. Floor 1 is green; the color doors are the stairs up to the next floor, one floor at a time. An elevator only stops at some floors, and it needs the key card of the floor you ride to.
const FAR = 1000, floorAt = (G, x) => G.links && G.links.length ? Math.round(x / FAR) : 0, floorOf = (G, p) => floorAt(G, p.x), floors = G => G.links && G.links.length ? Math.max(...G.placed.map(p => floorOf(G, p))) + 1 : 1;
// A doorway to nowhere on a set map is closed up like a real wall: no stub of a hallway pointing out into space (owner, Dec 27, 2026). Gives the pieces of the
// room's own picture to copy over it, in squares: [from x, from y, to x, to y, wide, high]. Side is the picture's own side, before the card is turned.
// If the room has no straight wall there, bars gives a wall to draw: [x, y, wide, high, color].
const SEAL = {}, SKIN = { U: ['#78889f', '#8dceff'], S: ['#64606c', '#f79498'], O: ['#85928a', '#8bfcb1'], T: ['#8a929a', '#fad795'], L: ['#8c8587', '#fba77f'], F: ['#5d7289', '#96d9fe'] };
function seal(c, side) {
  const id = c.id + side; if (SEAL[id]) return SEAL[id]; const W = c.cells[0].length, H = c.cells.length, ns = side === 'N' || side === 'S', L = ns ? W : H, D = ns ? H : W, m = L / 2, at = (d, l) => { const k = side === 'N' || side === 'W' ? d : D - 1 - d; return (ns ? c.cells[k][l] : c.cells[l][k]) || ' '; };
  let e = 1; while (e < m - 1 && at(0, m - e - 1) !== ' ' && at(0, m + e) !== ' ') e++; let d = 0; while (d < D / 2 && at(d, m - e - 1) === ' ' && at(d, m + e) === ' ') d++; const hw = e + .8; const deep = d + .16, name = a => ns ? !c.tile && a < 9 : !c.tile && side === 'W' && (a < 2.6 || a > 11.4);
  const ok = (a, w) => { if (a < 0 || a + w > L || a < m + hw - .1 && a + w > m - hw + .1 || name(a) || name(a + w - .1)) return false; for (let l = Math.floor(a); l < a + w - .01; l++) { if (at(d, l) === ' ') return false; for (let k = 0; k < d; k++) if (at(k, l) !== ' ') return false; } return true; };
  const find = w => { let b = null; for (let a = 0; a + w <= L; a += .1) if (ok(a, w) && (b === null || Math.abs(a + w / 2 - m) < Math.abs(b + w / 2 - m))) b = a; return b; };
  const cut = (a, to, w) => { const e = side === 'N' || side === 'W' ? 0 : D - deep; return ns ? [a, e, to, e, w, deep] : [e, a, e, to, deep, w]; }; let out = [];
  if (d) for (const n of [1, 2]) { const w = 2 * hw / n, a = find(w); if (a !== null) { for (let i = 0; i < n; i++) out.push(cut(a, m - hw + i * w, w)); break; } }
  const [wall, glow] = SKIN[c.id[0]] || SKIN.F, bar = (from, deep, col, w = 2 * hw - .2) => { const e = side === 'N' || side === 'W' ? from : D - from - deep; return ns ? [m - w / 2, e, w, deep, col] : [e, m - w / 2, deep, w, col]; };
  return SEAL[id] = { d, e, cut: out, bars: out.length ? [] : [...(d ? [bar(0, d - .4, '#070d18')] : []), bar(Math.max(0, d - .42), .34, wall, 2 * hw - .5), bar(Math.max(.33, d - .1), .11, glow, 2 * hw - 1.3)] };
}
function doors(G) {                                                              // every door on the table: joined, open to draw, or blocked by a wall
  const D = G.placed.flatMap(p => doorsOf(G.cards[p.id], p).map(d => ({ ...d, id: p.id, L: (p.L || 0) + (G.cards[p.id].kind === 'gate' && KEYS.includes(d.key) ? 1 : 0) })));
  for (const d of D) { const m = D.find(e => e.id !== d.id && e.x === d.x && e.y === d.y); if (m) { d.to = m.id; d.lock = [d.key, m.key].find(k => KEYS.includes(k)) || null; if (G.last > 3 && !G.bossDown && [d.id, m.id].some(i => G.cards[i].kind === G.job)) d.lock = 'B'; } else { d.lock = KEYS.includes(d.key) ? d.key : null; const o = OUT[d.s]; d.shut = G.fixed || !left(G, d.L) || d.key === 'start' || G.jam.has(key([d.x, d.y])) || !!cardAt(G, d.x + (o[0] < 0 ? -1 : 0) + (o[0] ? 0 : 0), d.y + (o[1] < 0 ? -1 : 0)); } }
  for (const l of G.links || []) { const E = l.slice(1).map(c => D.find(d => d.x === c[0] && d.y === c[1])); for (const d of E) { d.link = l[0]; d.shut = false; d.stops = E.filter(e => e !== d).map(e => { const n = Math.max(floorAt(G, d.x), floorAt(G, e.x)); return { e, n: floorAt(G, e.x), lock: G.peace ? null : l[0] === 'stairs' ? [d.key, e.key].find(k => KEYS.includes(k)) || null : KEYS[n - 1] }; }); const s = d.stops.find(q => can(G, q.lock)) || d.stops[0]; d.to = s.e.id; d.lock = s.lock; } }
  return D;
}
const can = (G, k) => !k || (k === 'B' ? !!G.bossDown : G.keys.includes(k));
const pass = (G, d) => can(G, d.lock) || !!G.opened && G.opened.has(key([d.x, d.y]));
const sides = d => { const o = OUT[d.s]; return o[0] ? [[d.x - (o[0] > 0 ? 1 : 0), d.y - 1], [d.x - (o[0] > 0 ? 1 : 0), d.y]] : [[d.x - 1, d.y - (o[1] > 0 ? 1 : 0)], [d.x, d.y - (o[1] > 0 ? 1 : 0)]]; };        // the two squares just inside a door
// One-way drops (owner, Dec 25, 2026): the pieces lie like dominoes. If a doorway opens onto the wall of a piece that's already there, you can go in that way, like dropping through a vent, but you can't go back out.
// Only when you roll the halls: the set maps are built so every doorway joins up (owner). Never past a color: you can't drop into a deeper color, a color door, a target or a boss room.
function drops(G) {
  const out = []; if (G.fixed || G.peace) return out; for (const d of doors(G)) {
    if (d.to || KEYS.includes(d.key) || d.key === 'start' || G.cards[d.id].kind === 'gate') continue; const o = OUT[d.s], m = cardAt(G, d.x + (o[0] < 0 ? -1 : 0), d.y + (o[1] < 0 ? -1 : 0)); if (!m || m.id === d.id) continue; const c = G.cards[m.id]; if (c.kind === 'gate' || c.kind === 'boss' || JOBS[c.kind] || (m.L || 0) > d.L) continue;
    const [w, h] = dims(m); let b = null; for (let x = m.x; x < m.x + w; x++) for (let y = m.y; y < m.y + h; y++) if (sq(G, x, y) === '.') { const n = Math.hypot(x + .5 - d.x, y + .5 - d.y); if (!b || n < b.n) b = { n, x, y }; } if (b) out.push({ id: d.id, to: m.id, x: d.x, y: d.y, s: d.s, from: sides(d), land: [b.x, b.y] });
  } return out;
}
function reach(G, from = G.at, max = 1e9, free = false) {
  const gates = new Map(), rides = new Map(); for (const d of doors(G)) if (d.link) { for (const c of sides(d)) rides.set(key(c), d.stops.filter(q => can(G, q.lock) || G.opened && G.opened.has(key([d.x, d.y]))).map(q => sides(q.e)[0])); } else if (d.to) for (const c of sides(d)) gates.set(key(c), { o: OUT[d.s], open: can(G, d.lock) || G.opened && G.opened.has(key([d.x, d.y])) });
  const fall = new Map(); for (const d of drops(G)) for (const c of d.from) fall.set(key(c), d); const seen = new Map([[key(from), { d: 0, from: null }]]), Q = [from];
  for (const [x, y] of Q) {
    const n = seen.get(key([x, y])).d; if (n >= max) continue; const here = cardAt(G, x, y); if (!free && n > 0 && (!G.state[here.id].seen || G.state[here.id].guards || G.hunt && G.hunt.id === here.id)) continue;        // you stop as soon as you step into a new room, or one with an enemy in it
    for (const l of G.lifts) for (const [a, b] of [l, [l[1], l[0]]]) if (key(a) === key([x, y]) && !seen.has(key(b))) { seen.set(key(b), { d: n + 1, from: key(a) }); Q.push(b); }
    for (const b of rides.get(key([x, y])) || []) { const p = cardAt(G, ...b); if (seen.has(key(b)) || G.fixed && G.acted && !G.state[p.id].seen && !G.cards[p.id].tile) continue; seen.set(key(b), { d: n + 1, from: key([x, y]) }); Q.push(b); }
    const v = fall.get(key([x, y])); if (v && !seen.has(key(v.land))) { seen.set(key(v.land), { d: n + 1, from: key([x, y]) }); Q.push(v.land); }
    for (const o of OUT) { const k = [x + o[0], y + o[1]], s = key(k); if (seen.has(s) || sq(G, ...k) !== '.') continue; if (cardAt(G, ...k) !== here) { const g = gates.get(key([x, y])); if (!g || !g.open || g.o[0] !== o[0] || g.o[1] !== o[1]) continue; if (G.fixed && G.acted && !G.state[cardAt(G, ...k).id].seen && !G.cards[cardAt(G, ...k).id].tile) continue; } seen.set(s, { d: n + 1, from: key([x, y]) }); Q.push(k); }
  }
  return seen;
}
const path = (seen, k) => { const p = []; while (k) { p.unshift(k.split(',').map(Number)); k = seen.get(k).from; } return p; };
function fits(G, id, d) {                                                        // every way this card can join that door
  const c = G.cards[id], out = [];
  for (let r = 0; r < 4; r++) for (const e of doorsOf(c, { x: 0, y: 0, r })) { if (e.key === 'start' || e.s !== (d.s + 2) % 4) continue; const p = { x: d.x - e.x, y: d.y - e.y, r, ...(c.tile ? { t: 1 } : {}) }; if (c.kind === 'gate' && KEYS.includes(e.key)) continue; if (!G.placed.some(q => hits(p, q)) && !out.some(q => q.x === p.x && q.y === p.y && q.r === p.r)) out.push(p); }
  return out;
}
const mine = (G, d) => sides(d).some(c => key(c) === key(G.at));
const here = G => cardAt(G, ...G.at);
function openable(G) { return G.fight || G.over || G.acted ? [] : doors(G).filter(d => !d.to && !d.shut && pass(G, d) && mine(G, d)); }
function works(G, id, p, k) {                                                     // can it lie here? colors never mix, and there must be doors left for the rest of this color's cards
  G.placed.push({ id, L: k, ...p }); const D = doors(G); let good = !D.some(d => d.id === id && D.some(e => e.id !== id && e.x === d.x && e.y === d.y && e.L !== d.L));
  for (const q of good ? [k, k + 1] : []) {
    const l = G.layers[q], has = D.filter(d => d.L === q && !d.to && !d.shut); if (!l || !left(G, q) || q > k && G.cards[id].kind !== 'gate') continue; const rest = l.cards.filter(i => i !== id); if (!l.halls && !rest.length) continue;
    const n = has.filter(d => l.halls ? fits(G, G.cross, d).length : rest.some(i => fits(G, i, d).length)).length, more = l.halls ? 0 : rest.reduce((a, i) => a + (G.cards[i].kind === 'gate' ? 1 : Object.keys(G.cards[i].doors).length) - 2, 0); if (!n || n + more < 0) { good = false; break; }
  }
  G.placed.pop(); return good;
}
function draw(G, d) {                                                            // open a door: roll a hall, or turn that color's cards until one fits. Halls are free; a room is your action.
  const l = G.layers[d.L], a = G.placed[0].id[0]; G.cross = a + '22';
  if (l.halls) {
    if (G.extra.length && G.rnd() < .4) { const id = G.extra[0], f = fits(G, id, d).filter(p => works(G, id, p, d.L)); if (f.length) { G.extra.shift(); l.halls--; const eye = die(G), n = WATCH[d.L][eye]; if (n) G.soldiers.set(id, n); return { id, f, d, roll: 0, eye, n, hall: true }; } }   // the digital game mixes the shelved rooms in with the halls (owner: he likes walking through them)
    for (let i = 0; i < 40; i++) { const roll = die(G), src = a + HALL[roll], f = fits(G, src, d).filter(p => works(G, src, p, d.L)); if (f.length) { const id = src + '#' + (++G.n); G.cards[id] = { ...G.cards[src], id, src }; l.halls--; const eye = die(G), n = WATCH[d.L][eye]; if (n) G.soldiers.set(id, n); return { id, f, d, roll, eye, n }; } } l.halls = 0; }
  const tried = []; let hit = null; while (l.cards.length) { const id = l.cards.shift(), f = fits(G, id, d).filter(p => works(G, id, p, d.L)); if (f.length) { hit = { id, f, d }; break; } tried.push(id); }
  l.cards.push(...tried); G.acted = true; if (!hit) G.jam.add(key([d.x, d.y])); return hit;
}
function stuckAt(G) { if (!G.dice) return -1; const D = doors(G); return G.layers.findIndex((l, k) => l.cards.length && G.placed.some(p => p.L === k || p.L === k - 1 && G.cards[p.id].kind === 'gate' && can(G, KEYS[k - 1])) && !D.some(d => d.L === k && !d.to && !d.shut)); }
const noDoors = G => stuckAt(G) >= 0;
function lift(G) {                                                               // every door used up: the lift in the first room takes you to the next card, laid on its own
  if (!noDoors(G) || G.fight || G.over || G.acted) return null; const k = stuckAt(G), l = G.layers[k]; l.halls = 0; let i = l.cards.findIndex(id => G.cards[id].kind !== 'gate' && Object.keys(G.cards[id].doors).length > 1); if (i < 0) i = 0; const id = l.cards.splice(i, 1)[0], c = G.cards[id];
  const x = Math.max(...G.placed.map(p => p.x + dims(p)[0])) + 30, y = G.placed[0].y, p = lay(G, id, { x, y, r: 0, L: k }), d = doorsOf(c, p).find(e => c.kind !== 'gate' || !KEYS.includes(e.key)); G.jam.add(key([d.x, d.y])); G.lifts.push([G.home, sides(d)[0]]); G.acted = true; return { id, key: KEYS.includes(d.key) ? d.key : null };
}
const settle = (G, h, i) => { const p = lay(G, h.id, { ...h.f[i % h.f.length], L: h.d.L }); mend(G); return p; };
// No hallway to nowhere when you roll the halls either (owner, Dec 29, 2026): once a hall's doorway can't lead anywhere, the hall changes to the piece that fits, so a T that only turns becomes a corner
const TILES = { 21: [3, 1, 2], 23: [1, 3], 24: [2, 3], 28: [3] };
function mend(G) {
  if (G.fixed || G.peace) return; const D = doors(G); for (const p of [...G.placed]) {
    const c = G.cards[p.id]; if (!c.tile || c.kind !== 'hall' || !p.id.includes('#') || p === here(G) || G.back && p === cardAt(G, ...G.back)) continue; const E = D.filter(d => d.id === p.id), use = E.filter(d => d.to || !d.shut).map(d => d.s); if (use.length === E.length || !use.length) continue;
    for (const t in TILES) for (let r = 0; r < 4; r++) if (TILES[t].length === use.length && TILES[t].every(s => use.includes((s + r) % 4)) && G.placed.includes(p) && G.cards[p.id] === c) { const src = p.id[0] + t, id = src + p.id.slice(p.id.indexOf('#')), old = p.id; if (!G.cards[src]) return; G.cards[id] = { ...G.cards[src], id, src }; G.state[id] = G.state[old]; if (G.soldiers.has(old)) { G.soldiers.set(id, G.soldiers.get(old)); if (id !== old) G.soldiers.delete(old); } if (G.hunt && G.hunt.id === old) G.hunt.id = id; if (id !== old) delete G.state[old]; p.id = id; p.r = r; }
  }
}
const spot = G => { const p = here(G); return p && G.cards[p.id]; };
// ---- fights
const count = (G, i) => G.items.filter(k => k === i).length, used = G => G.items.reduce((n, k) => n + (SLOT[k] ?? 1), 0), room = (G, i) => used(G) + (SLOT[i] ?? 1) <= SLOTS;
const spend = (G, i, n = 1) => { if (count(G, i) < n) return false; while (n--) G.items.splice(G.items.indexOf(i), 1); return true; };
const gain = (G, i) => { if (room(G, i)) { G.items.push(i); return true; } G.state[here(G).id].floor.push(i); return false; };
const foe = (G, k) => { const f = FOES[k]; return { ...f, k, life: (LEADER[G.job] === k ? CHIEF[G.job] : f.life) + G.gap * (f.mech ? 30 : 10) }; };
const boss = G => foe(G, G.chief);
const gun = G => ['rifle', 'gun'].find(w => G.items.includes(w) || G.arm === w) || 'laser', mechHit = (G, n) => n * MECH + (n ? (G.mech || 0) * 10 : 0);
// who is in there (owner): soldiers are rank C, B or A by the color of the deck, and rank S is only for bosses. Roll: 1 to 3 is the lower rank, 4 to 6 the higher. Each color's own guard holds its key card.
const CREW = { imperium: ['sergeant', 'officer', 'zealot', 'warlord'], unity: ['unity-trooper', 'unity-mira', 'unity-guard', 'unity-selene'], orion: ['orion-trooper', 'orion-ryan', 'orion-guard', 'orion-korvax'] }, RANKS = [[0, 1], [0, 1], [1, 2], [2, 2], [2, 2]], TROOPS = [[0, 1], [1, 2], [2, 2]];   // a facility gets tougher by door color; a ship's troops go by the mission, Low, Medium or High (owner)
const ranksAt = (G, L) => G.place === 'base' ? RANKS[L] : TROOPS[Math.min(2, G.tier)];
const rankOf = f => f.mech ? '' : 'CBAS'[f.life < 30 ? 0 : f.life < 40 ? 1 : f.life < 50 ? 2 : 3];
function face(G, alarm) { const c = spot(G), s = G.state[c.id]; if (!s.foe && G.dice) {
    const w = G.side || 'imperium', pre = G.side ? G.side + '-' : ''; s.alarm = !!alarm; if (s.boss) s.foe = G.chief; else if (c.guard && !alarm && c.id.endsWith('30')) s.foe = 'bio'; else if (c.guard && !alarm && c.mech) s.foe = pre + 'mech' + (s.L < 2 ? 1 : s.L < 4 ? s.L : 3); else if (c.guard && !alarm && s.L) s.foe = s.L > 2 && w === 'imperium' && G.place === 'ship' ? G.ace : CREW[w][s.L > 2 ? 3 : ranksAt(G, s.L)[1]]; else { s.roll = die(G); s.foe = CREW[w][ranksAt(G, s.L)[s.roll > 3 ? 1 : 0]]; }
  } else if (!s.foe) { const pile = c.mech ? G.mechs : G.foot; s.foe = s.boss ? G.chief : pile.shift(); if (!s.boss) pile.push(s.foe); s.alarm = !!alarm; } G.fight = { id: c.id, boss: s.boss, alarm: s.alarm, roll: s.roll, n: s.guards, e: foe(G, s.foe) }; return { t: 'fight', boss: s.boss, e: G.fight.e, roll: s.roll, n: s.guards }; }
// The bio weapon hunts you (owner, Dec 29, 2026). Once you've found it, it doesn't stay in the Bio Lab: get away from it and it comes after you, and it comes back stronger. 100, then 150, then 200.
// While it changes it holds still for a turn. After that it moves at the end of each of your turns, one room or hall, then two, then three as it grows, through any door you've opened. It won't go into a room with a guard, or into the hangar where your ship is.
function loose(G, id) { const h = G.hunt || { L: G.state[id].L, form: 0 }; h.form = Math.min(3, (h.form || 1) + 1); h.id = id; h.wait = 1; G.hunt = h; G.state[id].guards = G.fight && !G.fight.hunt ? 0 : G.state[id].guards; G.state[id].foe = null; return h; }
const beast = h => 'bio' + (h.form > 1 ? h.form : '');
function trail(G) {                                                              // the way from the beast to you, card by card
  if (!G.hunt) return null; const D = doors(G), next = new Map(), add = (a, b) => { if (!next.has(a)) next.set(a, new Set()); next.get(a).add(b); }; for (const d of D) { if (d.link) d.stops.forEach(s => add(d.id, s.e.id)); else if (d.to) { add(d.id, d.to); add(d.to, d.id); } } for (const [a, b] of G.lifts) { const p = cardAt(G, ...a).id, q = cardAt(G, ...b).id; add(p, q); add(q, p); }
  const me = here(G).id, from = new Map([[G.hunt.id, null]]), Q = [G.hunt.id]; for (const a of Q) { if (a === me) break; for (const b of next.get(a) || []) { const s = G.state[b]; if (from.has(b) || !s.seen || s.guards) continue; from.set(b, a); Q.push(b); } }
  if (!from.has(me)) return null; const p = []; for (let k = me; k; k = from.get(k)) p.unshift(k); return p;
}
function prowl(G) {                                                              // the end of your turn: it moves
  const h = G.hunt; if (!h || G.over || G.fight) return null; if (h.wait) { h.wait--; return { t: 'change', form: h.form }; } const p = trail(G); if (!p) return { t: 'lost' }; const dock = k => G.cards[p[k]].kind === 'start'; let i = Math.min(p.length - 1, h.form); if (dock(i)) i += i < p.length - 1 ? 1 : -1; h.id = p[i]; if (dock(p.length - 1) && i === p.length - 2) { h.near = 1; return { t: 'wait' }; } const left = p.length - 1 - i; h.near = left; return left ? { t: 'near', n: left } : { ...pounce(G, p[p.length - 2]) };
}
function pounce(G, from) {                                                       // from: the way it came in. You back out by another door if there is one
  const h = G.hunt, c = spot(G); if (from) { const out = []; for (const d of doors(G)) if (d.id === c.id && d.to && pass(G, d)) for (const e of d.link ? d.stops.filter(s => can(G, s.lock)).map(s => s.e) : [doors(G).find(q => q.id === d.to && q.x === d.x && q.y === d.y)]) { const s = G.state[e.id]; if (s.seen && !s.guards) out.push([sides(e)[0], e.id === from ? 1 : 0]); } out.sort((a, b) => a[1] - b[1]); if (out.length) G.back = out[0][0]; }  G.fight = { id: c.id, hunt: true, boss: false, alarm: false, n: 1, e: foe(G, beast(h)) }; if (h.life) G.fight.e.life = h.life; return { t: 'fight', hunt: true, e: G.fight.e, n: 1 };
}
function odds(G) {                                                               // what this fight takes
  const f = G.fight; if (!f) return null; const e = f.e, w = e.mech ? 'mech' : gun(G), need = Math.max(1, Math.ceil(e.mech ? (e.life - mechHit(G, 1) + MECH) / MECH : (e.life - GUNS[w].plus) / 10));
  return { w, need, rocket: !e.mech && G.items.includes('launcher') && count(G, 'rocket') > 0, bomb: !e.mech && count(G, 'grenade') > 0, cost: f.boss || e.beast ? e.hit : 0 };
}
const S = f => f.life >= 50 && !f.mech && !f.boss;                               // rank S, not the last boss
function down(G) {
  const f = G.fight; if (f.hunt) { const h = G.hunt; G.hunt = null; G.fight = null; const k = h.L === G.last ? 'P' : KEYS[h.L]; let got = null; if (k && !G.keys.includes(k)) G.keys.push(got = k); return { key: got, piece: null, drop: false, boss: false, beast: true, captured: false }; }
  const s = G.state[f.id]; s.guards--; if (s.guards > 0) { f.e = foe(G, s.foe); f.n = s.guards; return { more: s.guards }; } s.guards = 0; s.foe = null; G.fight = null; let got = null; if (f.boss) { G.bossDown = true; if (LEADER[G.job]) { G.goal = true; if (G.dice) return { boss: true, captured: true }; } } if (G.dice) got = !f.boss && !f.alarm && !G.soldiers.has(f.id) ? s.L === G.last ? 'P' : KEYS[s.L] : null; else if (f.boss) got = 'P'; else if (!f.alarm) got = KEYS.slice(0, 3).find(k => !G.keys.includes(k)) || null; if (got && !G.keys.includes(got)) G.keys.push(got);
  const drop = !f.alarm && S(FOES[f.e.k]); if (drop) gain(G, 'rocket'); let piece = null; if (G.dice && got && (s.L === 1 || s.L === 2)) { piece = SHAPES[s.L - 1]; gain(G, piece); }   // rank S leaves a rocket
  // yellow's guard has one piece for the safe, orange's the other
  return { key: got, piece, drop, boss: f.boss, captured: f.boss && !!LEADER[G.job] };
}
function fire(G, how = 'laser') {                                                // laser: roll it. Still standing? It hits you back. Rockets and grenades always hit, and it can't answer
  const o = odds(G); if (!o || how !== 'laser' && !o[how]) return null; const f = G.fight, e = f.e, r = { t: 'fire', how, w: o.w, e, roll: 0, hurt: 0 }; if (how === 'laser') { r.roll = die(G); r.dmg = e.mech ? mechHit(G, r.roll) : r.roll * 10 + GUNS[o.w].plus; } else { spend(G, how === 'bomb' ? 'grenade' : 'rocket'); r.dmg = how === 'bomb' ? BOMB : ROCKET; }
  e.life = Math.max(0, e.life - r.dmg); r.left = e.life; if (!e.life) return Object.assign(r, { dead: true }, down(G));
  if (how === 'laser') { r.block = e.mech ? Math.min(e.hit, G.plate || 0) : 0; if (r.block) G.plate -= r.block; r.hurt = e.hit - r.block; G.life = Math.max(0, G.life - r.hurt); if (!G.life) { G.over = 'lost'; G.fight = null; } } return r;
}
// the pilot's own moves (owner, Dec 30, 2026): "it can work while you're inside the ship. As a pilot. And the pilot can use the sword too". The sword comes back, so it needs no ammo: 50 damage, up to three guards, once a fight. The Cloak walks you right past a guard, and you lift the key card on the way: not a boss, and not the Bio Weapon, it smells you. It never fails, and then it takes four turns to recharge (his: "you can use it once, and then it'll say it's ready again", "maybe 4 turns")
const SWORD = 50, canSword = G => !!G.fight && !!G.sword && !G.fight.swung, CHARGE = 4, canCloak = G => !!G.fight && !!G.cloak && (G.dark || 0) <= G.turns && !G.fight.boss && !G.fight.e.beast;
function sword(G) {
  if (!canSword(G)) return null; const f = G.fight, e = f.e, hit = G.sword > 1 ? G.sword : SWORD, r = { t: 'fire', how: 'sword', w: 'sword', e, roll: 0, hurt: 0, dmg: hit, fell: 0 }; f.swung = 1; let d = null; for (let i = 0; i < 3; i++) { const q = G.fight.e; q.life = Math.max(0, q.life - hit); if (q.life) break; r.fell++; d = down(G); if (!d.more) break; }
  r.left = e.life; return r.fell ? Object.assign(r, { dead: true }, d) : r;
}
function cloak(G) { if (!canCloak(G)) return null; const f = G.fight, e = f.e, n = G.state[f.id].guards; G.dark = G.turns + CHARGE; let d = null; do d = down(G); while (d.more); return { t: 'cloak', e, n, ...d, wait: CHARGE }; }
const back = G => { if (G.fight.e.beast) { const h = loose(G, G.fight.id), e = G.fight.e; h.life = e.beast > 2 ? e.life : 0; } G.at = [...G.back]; G.fight = null; };
const canSneak = G => !!G.fight && !G.fight.hunt && G.dice && G.soldiers.has(G.fight.id) && !G.fight.alarm && !G.state[G.fight.id].spotted;
function sneak(G) {                                                              // roll to slip past a guard in a hall (owner): 4 or more and you're through; if not, they've seen you
  if (!canSneak(G)) return null; const s = G.state[G.fight.id], roll = die(G), e = G.fight.e, ok = roll + (G.items.includes('stealth') ? 1 : 0) >= SNEAK; if (ok) { s.guards = 0; s.foe = null; G.fight = null; } else s.spotted = true; return { t: 'sneak', roll, ok, e };
}
function flee(G) {                                                               // back out the way you came. It's free, except from a boss, and they patch themselves up
  const o = odds(G); if (!o) return null; const e = G.fight.e; G.life = Math.max(0, G.life - o.cost); if (!G.life) { G.over = 'lost'; G.fight = null; } else back(G); return { t: 'flee', n: o.cost, e };
}
function enter(G) {                                                              // what happens in the room you just walked into
  const c = spot(G), s = G.state[c.id]; if (G.fixed && !s.seen && !c.tile && !G.peace) { if (G.runner && !G.ran) G.ran = true; else G.acted = true; }                       // Orion's Run (owner, Dec 29, 2026): two new rooms a turn
  if (!s.seen) G.out = true; s.seen = true; if (G.hunt && G.hunt.id === c.id) return pounce(G); if (s.guards > 0) return face(G, s.hot);
  if (c.kind === 'start' && G.goal && key(G.at) === key(G.home)) { G.over = 'win'; return { t: 'win' }; } return null;
}
// ---- your pack and your ship
const docked = G => !G.over && !G.fight && spot(G).kind === 'start';                 // your ship waits for you, on every mission (owner, Dec 29, 2026)
// Back at your ship you can patch up and restock (owner, Dec 29, 2026): full HP, your mech repaired, and the locker filled up again. It takes your turn, and the locker only fills after you've been out to a new room.
const LOCKER = G => ['care', 'grenade', ...(G.items.includes('launcher') || G.ship.includes('launcher') ? ['rocket', 'rocket'] : [])], canRest = G => docked(G) && !G.peace && !!G.left && !G.acted && (G.life < G.max || !!G.out || (G.plate || 0) < (G.mech === undefined ? 0 : G.mech + 1));
function rest(G) { if (!canRest(G)) return null; const n = G.max - G.life, got = []; G.life = G.max; if (G.mech !== undefined) G.plate = G.mech + 1; if (G.out) { for (const i of new Set(LOCKER(G))) { const want = LOCKER(G).filter(k => k === i).length; while (G.ship.filter(k => k === i).length < want) { G.ship.push(i); got.push(i); } } G.brought = 0; } G.out = false; G.stocked = false; G.acted = true; return { t: 'rest', n, got }; }
const hands = G => G.carry ? G.carry - G.brought : 99;                              // how many more things you can bring in
function load(G, i) { const k = G.ship.indexOf(i); if (!docked(G) || k < 0 || !room(G, i) || hands(G) < 1) return false; if (G.carry) G.brought++; G.ship.splice(k, 1); G.items.push(i); return true; }
function store(G, i) { if (!docked(G) || !spend(G, i)) return false; if (G.carry) G.brought = Math.max(0, G.brought - 1); G.ship.push(i); return true; }
function leave(G, i) { if (G.fight || G.over || !spend(G, i)) return false; G.state[here(G).id].floor.push(i); return true; }
function take(G, i) { const f = G.state[here(G).id].floor, k = f.indexOf(i); if (G.fight || G.over || k < 0 || !room(G, i)) return false; f.splice(k, 1); G.items.push(i); return true; }
function stock(G) {                                                              // take the lot, best things first
  if (!docked(G)) return false; let any = 0; for (const i of ['gun', 'stealth', 'launcher', 'rocket', 'rocket', 'care', 'care', 'care', 'rocket', 'grenade', 'grenade', 'grenade']) if (load(G, i)) any++; G.stocked = true; return any > 0;
}
function go(G, k) { const seen = reach(G); if (!seen.has(k) || !seen.get(k).d || G.fight || G.over) return null; const p = path(seen, k), home = here(G).id; G.at = p[p.length - 1]; let b = p[0]; for (let i = p.length - 2; i >= 0; i--) if (cardAt(G, ...p[i]).id !== here(G).id) { b = p[i]; break; } G.back = b; if (here(G).id !== home || spot(G).kind !== 'start') G.left = true; return p; }
function end(G) { G.turns++; G.acted = false; G.ran = false; mend(G); return G.prowl = prowl(G); }
function use(G, i) {
  if (G.over) return null; if (i === 'care') { if (G.life >= G.max || !spend(G, i)) return null; G.life++; return { t: 'care' }; }
  return null;
}
const MED = G => Math.ceil(G.max * .75);                                        // the medbay heals you up to 75%, one time (owner, Dec 29, 2026)
const searchable = c => c.kind === 'room' && !c.kitroom && !!finds(c);
function lootable(G) { const c = spot(G); if (!c || G.peace || G.fight || G.over) return null; const s = G.state[c.id]; if (c.kind === 'safe') return s.done ? null : { t: 'safe', ok: SHAPES.every(k => G.items.includes(k)), need: SHAPES.filter(k => !G.items.includes(k)) }; if (c.kind === 'loot') return s.done ? null : { t: 'armory' }; if (c.kind === G.job) return G.goal ? null : { t: 'goal' }; if (c.kitroom) return s.searched || s.guards ? null : { t: 'medbay', full: G.life >= MED(G) }; if (searchable(c) && !s.searched) return { t: 'search', what: finds(c)[1] }; return null; }
// The heist's way out (owner, Dec 30, 2026): "you blow their ship and take it. Take the weapon", "it's going to be difficult every time", "not the same". The charge is ticking and the alarm is on: guards are back in some of the rooms between you and the door, and every move you make in a fight takes one off the clock. How many guards and how long is a first pass. G.heist is which heist this is
function way(G) { const f = reach(G, G.at, 1e9, true), k = key(G.home); return f.has(k) ? path(f, k) : []; }
function alarm(G) {
  const me = here(G).id, L = [...new Set(way(G).map(c => cardAt(G, ...c).id))].filter(id => id !== me && G.cards[id].kind !== 'start' && G.state[id].seen && !G.state[id].guards), n = Math.min(L.length, 2 + G.heist, 6); for (let i = 0; i < n; i++) Object.assign(G.state[L[n > 1 ? Math.round(i * (L.length - 1) / (n - 1)) : 0]], { guards: G.heist > 2 && !i ? 2 : 1, foe: null, hot: 1, alarm: true }); G.fuse = FUSE(G.heist);
  let m = n; const first = L[0]; for (let i = 0; i < 4 && n; i++) { const g = G.state[first]; g.guards = 0; const f = reach(G), k = key(G.home), p = f.has(k) ? [...new Set(path(f, k).map(c => cardAt(G, ...c).id))].filter(id => id !== me && id !== first && G.cards[id].kind !== 'start') : []; g.guards = G.heist > 2 ? 2 : 1; if (!p.length) break; Object.assign(G.state[p[p.length - 1]], { guards: 1, foe: null, hot: 1, alarm: true }); m++; }   // no way around: past the first room there is always one more
  return m;
}
const FUSE = n => Math.max(9, 10 - Math.floor(n / 2));
const tick = G => { if (!G.fuse || G.over) return; G.turns++; if (!--G.fuse) { G.over = 'lost'; G.blew = 1; G.fight = null; } }, ticks = f => (G, ...a) => { const r = f(G, ...a); if (r) tick(G); return r; };
function loot(G) {
  const l = lootable(G); if (!l) return null; const c = spot(G), s = G.state[c.id]; if (l.t === 'safe' && !l.ok) return null;                                                      // everything in a room is free: a new room is your action
  if (l.t === 'medbay' && l.full) return null; if (l.t === 'safe') { SHAPES.forEach(k => spend(G, k)); s.done = true; const g = G.prizes.shift(); gain(G, g); if (g === 'belt') { G.max += 2; G.life += 2; } return { t: 'safe', got: g }; }
  if (l.t === 'armory') { s.done = true; ['launcher', 'rocket', 'rocket'].forEach(i => gain(G, i)); return { t: 'armory', got: 'launcher' }; }
  if (l.t === 'goal') { G.goal = true; return { t: 'goal', out: G.heist ? alarm(G) : 0 }; }
  s.searched = true; if (l.t === 'medbay') { const n = MED(G) - G.life; G.life = MED(G); return { t: 'medbay', n }; }                    // the medbay patches you all the way up, once: it stays there until you need it
  const roll = die(G), g = roll === 1 ? 'alarm' : finds(c)[2][roll] || 'empty'; let full = false; if (g === 'credits') G.credits += CREDITS; else if (g === 'alarm') { s.guards = 1; face(G, true); } else if (g !== 'empty') full = !gain(G, g); return { t: 'search', got: g, full, roll };
}
function blast(G, d) { if (!d || d.link === 'lift' || !d.lock || d.lock === 'B' || !spend(G, 'charge')) return false; for (const q of [d, ...(d.stops || []).map(s => s.e)]) (G.opened = G.opened || new Set()).add(key([q.x, q.y])); G.acted = true; return true; }
const locked = G => doors(G).filter(d => (d.to || !d.shut) && d.lock && !pass(G, d) && mine(G, d));
// ---- the computer's plan, used by the tests and the "play it for me" button
function plan(G) {
  if (G.over) return null; if (G.life < G.max && G.items.includes('care') && G.life <= 2) return { do: 'use', i: 'care' };
  if (G.fight) { const o = odds(G), e = G.fight.e; if (canSneak(G)) return { do: 'sneak' }; if (G.fuse && canCloak(G) && o.need > 1) return { do: 'cloak' }; if (canSword(G) && (o.need > 1 || G.fight.n > 1) && (!G.fuse || e.life <= (G.sword > 1 ? G.sword : SWORD))) return { do: 'sword' }; if (canCloak(G) && (o.need > (G.fuse ? 1 : 3) || G.life <= 2)) return { do: 'cloak' }; if (o.need < 3) return { do: 'fire' }; if (o.rocket && (e.life > BOMB || !o.bomb)) return { do: 'rocket' }; if (o.bomb && (e.life <= BOMB || o.need > 4)) return { do: 'bomb' }; return { do: 'fire' }; }
  const s0 = G.state[here(G).id]; for (const i of s0.floor) if (room(G, i) && !(i === 'rocket' && !G.items.includes('launcher')) && !(i === 'grenade' && s0.floor.includes('launcher')) && !(i === 'grenade' && G.items.includes('launcher') && s0.floor.includes('rocket'))) return { do: 'take', i }; for (const i of s0.floor) if (i === 'launcher' || i === 'rocket' && G.items.includes('launcher')) for (const x of ['grenade', ...(i === 'launcher' ? ['rocket'] : [])]) if (G.items.includes(x)) return { do: 'leave', i: x };
  if (canRest(G) && (G.life <= G.max / 2 || G.out && G.life < G.max)) return { do: 'rest' }; if (docked(G) && !G.stocked) return { do: 'stock' };
  const l = lootable(G); if (l && (l.t !== 'safe' || l.ok) && (l.t !== 'medbay' || G.life < MED(G) - 1 || G.life < 2)) return { do: 'loot' };
  if (!G.goal) { const o = openable(G); if (o.length) return { do: 'open', d: o[0] }; }
  if (!G.goal && !G.acted && noDoors(G)) return { do: 'lift' };
  const far = reach(G), D = doors(G), aims = [];
  const hurt = G.life <= 2 && !G.items.includes('care') && G.left && spot(G).kind !== 'start'; if (hurt) { for (const p of G.placed) if (G.cards[p.id].kitroom && G.state[p.id].seen && !G.state[p.id].searched) doors(G).filter(e => e.id === p.id).forEach(e => sides(e).forEach(k => aims.push([k, 0]))); if (G.life < G.max) aims.push([G.home, 0]); }
  if (G.goal) { aims.push([G.home, 0]); if (!far.has(key(G.home))) { const k = way(G).find(c => { const s = G.state[cardAt(G, ...c).id]; return cardAt(G, ...c).id !== here(G).id && (s.guards || !s.seen); }); if (k) aims.push([k, 0]); } } else if (!hurt || !aims.some(a => far.has(key(a[0])))) {
    for (const d of D) { if (d.link) { for (const q of d.stops) if (can(G, q.lock) && (!G.state[q.e.id].seen || G.state[q.e.id].guards)) aims.push([sides(q.e)[0], G.state[q.e.id].guards ? 40 : 0]); continue; } if (!d.to && !d.shut && pass(G, d)) sides(d).forEach(s => aims.push([s, 6])); if (d.to && (!G.state[d.to].seen || G.state[d.to].guards) && can(G, d.lock)) { const e = D.find(q => q.id === d.to && q.x === d.x && q.y === d.y); sides(e).forEach(s => aims.push([s, G.fixed && G.state[d.to].guards && !G.state[d.to].boss && G.keys.length > 2 ? 40 : 0])); } }
    for (const p of G.placed) { const q = G.cards[p.id], s = G.state[p.id]; if (!s.guards && (q.kind === G.job || q.kind === 'loot' && !s.done || (q.kitroom ? !s.searched && G.life < MED(G) - 1 : searchable(q) && !s.searched) || q.kind === 'safe' && !s.done && SHAPES.every(k => G.items.includes(k)))) D.filter(e => e.id === p.id).forEach(e => sides(e).forEach(k => aims.push([k, q.kind === G.job ? -50 : 0]))); }
    for (const l of G.lifts) if (!G.state[cardAt(G, ...l[1]).id].seen) aims.push([l[1], 0]); for (const v of drops(G)) if (!G.state[v.to].seen || G.state[v.to].guards) aims.push([v.land, 4]);
  }
  if (!G.goal && G.acted && aims.some(a => key(a[0]) === key(G.at))) return { do: 'end' };
  const pick = () => { let b = null; for (const [s, w] of aims) { const n = far.get(key(s)); if (n && n.d && (!b || n.d + w < b.v)) b = { v: n.d + w, k: key(s) }; } return b; }; const best = pick();
  if (!best) return { do: G.acted ? 'end' : 'stuck' };
  return { do: 'go', k: best.k };
}
const api = { seal, setmap, hull, place, siteName, HULL, FAR, floorAt, floorOf, floors, LEADER, KEYS, NAME, ITEM, JOBS, BOARD, LIFE, PILE, PRIZES, SHAPES, game, dims, cellOf, doorsOf, doors, drops, sides, reach, path, fits, openable, draw, settle, lift, noDoors, enter, go, end, use, loot, FOES, SLOTS, SLOT, BOMB, ROCKET, MECH, SNEAK, GUNS, gun, count, used, room, boss, odds, fire: ticks(fire), sword: ticks(sword), canSword, cloak: ticks(cloak), canCloak, flee: ticks(flee), way, docked, load, store, hands, leave, take, stock, rest, canRest, MED, trail, beast, foe, searchable, finds, rankOf, canSneak, sneak, lootable, left, pass, blast, locked, plan, here, spot, cardAt, sq, key, can };
if (typeof module !== 'undefined') module.exports = api; else root.ROOMS = api;
})(typeof window === 'undefined' ? this : window);
