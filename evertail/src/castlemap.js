/* Castle and cave plans. Pure data and tile drawing, no 3D, so tools/solve.mjs can prove every castle can be finished.
   Rooms are 15 x 11 tiles on a grid. at:[column,row], b: a band that splits the room (v = left/right, h = top/bottom) and needs an item to cross.
   links: o open, k small key, m master key, c opens when the first room is cleared, t opens when its torches burn, b cracked wall.
   Chests: k small key, K master key, I the castle's item, H heart piece, G gems, S stew, P potions, B bombs, O ingots. "!" appears when the room is cleared.  */
export const RW = 15, RD = 11;
export const NEED = { '%': 'hook', W: 'gloves', I: 'fire', J: 'ice', N: 'hammer', R: 'mirror', '^': 'ember', '~': 'boots' };
export const ITEMS = {
  hook: { n: 'Hookshot', t: 'Aim at a ring or a post, then fire. It pulls you across gaps, and it stuns enemies.', use: 1 },
  gloves: { n: 'Power Gloves', t: 'Push into a heavy stone block to lift and throw it out of the way.' },
  bow: { n: 'Bow', t: 'Hold to draw, turn with the stick, let go to shoot. It goes exactly where you point it.', use: 1 },
  fire: { n: 'Fire Rod', t: 'Shoots flame. It melts ice, lights torches and burns enemies.', use: 1 },
  ice: { n: 'Ice Rod', t: 'Freezes whatever it crosses: enemies, fire, water and lava. Run, the path melts fast.', use: 1 },
  hammer: { n: 'Storm Hammer', t: 'Slams the ground. It drives iron pegs down and flips armored enemies.', use: 1 },
  mirror: { n: 'Mirror Shield', t: 'Hold GUARD to bounce beams and magic back. Walk into a light beam while guarding to break it.' },
  ember: { n: 'Ember Boots', t: 'They resist the heat. Freeze lava with the Ice Rod and you can run over the black glass.' },
  nine: { n: 'Nine Flames', t: 'Your fox light never runs out, and your fox pounce burns.' }
};
export const CASTLES = {
  gloom: { n: 'Gloomroot Keep', lv: 1, item: 'hook', boss: 'spiderqueen', foes: ['spider', 'vamp', 'raider'], mini: 'brute',
    rooms: { E: { at: [1, 3], t: 'hall' }, H: { at: [1, 2], t: 'ring', e: 3 }, A: { at: [0, 2], t: 'pots', e: 4, c: '!k' }, B: { at: [2, 2], t: 'pools', e: 2, c: 'G' }, I: { at: [1, 1], t: 'open', mini: 1, c: '!I' }, P: { at: [2, 1], b: 'v%', c: 'K:e' }, Q: { at: [0, 1], t: 'pots', e: 3, c: '!H' }, Z: { at: [1, 0], t: 'boss' } },
    links: ['EHo', 'HAo', 'HBo', 'HIk', 'IPo', 'IQo', 'IZm'] },
  cliff: { n: 'Windbreak Castle', lv: 2, item: 'gloves', boss: 'tuskking', foes: ['viking', 'scout', 'sword'], mini: 'brute',
    rooms: { E: { at: [1, 3], t: 'hall', e: 1 }, H: { at: [1, 2], t: 'pools', e: 3 }, A: { at: [0, 2], b: 'v%', c: 'k:w' }, B: { at: [2, 2], t: 'ring', e: 4 }, C: { at: [2, 1], t: 'pots', e: 3, c: '!k' }, D: { at: [1, 1], t: 'open', mini: 1, c: '!I' }, F: { at: [0, 1], b: 'vW', e: 1, c: 'K:w' }, G: { at: [2, 3], b: 'vW', c: 'H:e' }, Z: { at: [1, 0], t: 'boss' } },
    links: ['EHo', 'EGo', 'HAo', 'HBo', 'BCc', 'HDk', 'DFk', 'DZm'] },
  desert: { n: 'Sunscar Citadel', lv: 3, item: 'fire', boss: 'wyrm', foes: ['bandit', 'sandmage', 'tigerf'], mini: 'pharaoh',
    rooms: { E: { at: [1, 3], t: 'hall', e: 2 }, H: { at: [1, 2], t: 'cross', e: 3 }, A: { at: [0, 2], b: 'vW', c: 'k:w' }, B: { at: [2, 2], t: 'ring', e: 4, c: '!P' }, C: { at: [3, 2], b: 'v%', c: 'k:e' }, D: { at: [1, 1], t: 'open', mini: 1, c: '!I' }, F: { at: [2, 1], t: 'torch', e: 2 }, G: { at: [3, 1], t: 'pots', e: 3, c: '!K' }, T: { at: [0, 1], t: 'pots', c: 'H' }, Z: { at: [1, 0], t: 'boss' } },
    links: ['EHo', 'HAo', 'HBo', 'BCo', 'HDk', 'DFo', 'FGt', 'DTk', 'DZm'] },
  frost: { n: 'Castle Frostmaw', lv: 4, item: 'ice', boss: 'frostmaw', foes: ['viking', 'wolff', 'icewitch'], mini: 'jarl',
    rooms: { E: { at: [1, 3], t: 'hall', e: 2 }, a: { at: [0, 3], b: 'vI', c: 'k:w' }, H: { at: [1, 2], t: 'pools', e: 3 }, A: { at: [0, 2], t: 'torch', e: 3 }, U: { at: [0, 1], t: 'pots', e: 3, c: '!k' }, B: { at: [2, 2], t: 'ring', e: 4, c: '!G' }, C: { at: [3, 2], b: 'v%', c: 'k:e' }, D: { at: [1, 1], t: 'open', mini: 1, c: '!I' }, F: { at: [2, 1], b: 'vJ', e: 2 }, G: { at: [3, 1], t: 'cross', e: 4, c: '!K' }, s: { at: [2, 3], b: 'vW', c: 'H:e' }, Z: { at: [1, 0], t: 'boss' } },
    links: ['Eao', 'Eso', 'EHo', 'HAo', 'AUt', 'HBk', 'BCo', 'HDk', 'DFo', 'FGk', 'DZm'] },
  tide: { n: 'Tidehollow Fort', lv: 5, item: 'hammer', boss: 'brine', foes: ['pirate', 'reefguard', 'scout'], mini: 'seaking',
    rooms: { E: { at: [1, 3], t: 'pools', e: 2 }, S: { at: [2, 3], b: 'v%', c: 'k:e' }, H: { at: [1, 2], t: 'cross', e: 3 }, A: { at: [0, 2], b: 'v~', c: 'k:w' }, B: { at: [2, 2], b: 'vJ', e: 2 }, C: { at: [3, 2], t: 'ring', e: 5, c: '!k' }, D: { at: [1, 1], t: 'open', mini: 1, c: '!I' }, F: { at: [2, 1], b: 'vN', e: 2 }, G: { at: [3, 1], t: 'pots', e: 4, c: '!K' }, U: { at: [0, 1], b: 'vW', c: 'H:w' }, Z: { at: [1, 0], t: 'boss' } },
    links: ['ESo', 'EHo', 'HAo', 'HBo', 'BCo', 'HDk', 'DFo', 'FGk', 'DUk', 'DZm'] },
  ruins: { n: 'Sunken Cathedral', lv: 6, item: 'mirror', boss: 'shellback', foes: ['bogman', 'mushroom', 'spider'], mini: 'bogking',
    rooms: { E: { at: [1, 3], t: 'pools', e: 3 }, a: { at: [0, 3], b: 'vN', c: 'k:w' }, b: { at: [2, 3], t: 'ring', e: 5 }, C: { at: [2, 2], b: 'hI', e: 2 }, G: { at: [2, 1], t: 'pots', e: 4, c: '!k' }, W: { at: [3, 1], t: 'pools', c: 'H' }, H: { at: [1, 2], t: 'torch', e: 4 }, A: { at: [0, 2], t: 'cross', e: 4, c: '!k' }, D: { at: [1, 1], t: 'open', mini: 1, c: '!I' }, F: { at: [0, 1], b: 'vR', e: 2, c: 'K:w' }, Z: { at: [1, 0], t: 'boss' } },
    links: ['Eao', 'Ebo', 'bCc', 'CGo', 'GWk', 'EHk', 'HAt', 'HDk', 'DFo', 'DZm'] },
  under: { n: 'Crystal Underkeep', lv: 7, item: 'ember', boss: 'nyx', foes: ['skeleton', 'hexer', 'spider'], mini: 'bonelord',
    rooms: { E: { at: [1, 3], t: 'hall', e: 3 }, H: { at: [1, 2], t: 'ring', e: 4 }, A: { at: [0, 2], b: 'vR', c: 'k:w' }, B: { at: [2, 2], b: 'v%', e: 0 }, C: { at: [3, 2], t: 'pots', e: 5, c: '!k' }, U: { at: [3, 1], b: 'hN', e: 2 }, V: { at: [3, 0], t: 'cross', e: 4, c: '!k' }, D: { at: [1, 1], t: 'open', mini: 1, c: '!I' }, F: { at: [2, 1], b: 'v^', c: 'K:e' }, G: { at: [0, 1], b: 'vW', c: 'H:w' }, Z: { at: [1, 0], t: 'boss' } },
    links: ['EHo', 'HAo', 'HBo', 'BCo', 'CUk', 'UVo', 'HDk', 'DFo', 'DGk', 'DZm'] },
  ember: { n: 'Throne of Embers', lv: 8, item: 'nine', boss: 'guardian', foes: ['firebrand', 'warhorn', 'hexer', 'skeleton'], mini: 'sunlord',
    rooms: { E: { at: [1, 4], t: 'hall', e: 3 }, S: { at: [2, 4], t: 'pots', c: 'H' }, H: { at: [1, 3], t: 'cross', e: 4 }, A: { at: [0, 3], b: 'v^', c: 'k:w' }, B: { at: [2, 3], b: 'v%', e: 0 }, C: { at: [3, 3], t: 'ring', e: 5, c: '!k' }, c: { at: [3, 2], b: 'hN', e: 2 }, d: { at: [3, 1], t: 'pots', e: 4, c: '!k' }, D: { at: [1, 2], t: 'open', mini: 1, c: '!I' }, F: { at: [0, 2], b: 'vJ', e: 2, c: 'k:w' }, G: { at: [2, 2], b: 'vR', c: 'S:e' }, M: { at: [1, 1], t: 'torch', e: 6 }, N: { at: [0, 1], t: 'ring', e: 5, c: '!K' }, O: { at: [2, 1], b: 'vI', c: 'O:e' }, Z: { at: [1, 0], t: 'boss' } },
    links: ['EHo', 'ESk', 'HAo', 'HBo', 'BCo', 'Cck', 'cdo', 'HDk', 'DFo', 'DGo', 'DMk', 'MNt', 'MOo', 'MZm'] }
};
/* small places: one or two rooms */
export const NOOKS = {
  mine: { rooms: { E: { at: [0, 1], t: 'ore' }, A: { at: [0, 0], t: 'ore', e: 2, c: 'O' } }, links: ['EAo'] },
  mine2: { rooms: { E: { at: [0, 0], t: 'ore', e: 2 }, A: { at: [1, 0], t: 'ore', e: 3, c: '!H' } }, links: ['EAo'] },
  cave: { rooms: { E: { at: [0, 1], t: 'pots', e: 2 }, A: { at: [0, 0], t: 'ring', e: 4, c: '!H' } }, links: ['EAc'] },
  shrine: { rooms: { E: { at: [0, 0], t: 'shrine' } }, links: [] }
};
const TPL = {
  open: [], hall: [[3, 2, 'P'], [11, 2, 'P'], [3, 5, 'P'], [11, 5, 'P'], [3, 8, 'P'], [11, 8, 'P'], [1, 9, 'o'], [13, 9, 'o'], [1, 1, 'o'], [13, 1, 'o']], ring: [[4, 3, 'P'], [10, 3, 'P'], [4, 7, 'P'], [10, 7, 'P'], [1, 1, 'o'], [13, 9, 'o']], pots: [[1, 1, 'o'], [2, 1, 'o'], [13, 1, 'o'], [12, 1, 'o'], [1, 9, 'o'], [13, 9, 'o'], [3, 7, 'P'], [11, 7, 'P']],
  cross: [[5, 3, 'P'], [9, 3, 'P'], [5, 7, 'P'], [9, 7, 'P'], [2, 2, 'o'], [12, 2, 'o'], [2, 8, 'o'], [12, 8, 'o']], torch: [[2, 2, 'f'], [12, 2, 'f'], [2, 8, 'f'], [12, 8, 'f']], boss: [[2, 2, 'P'], [12, 2, 'P'], [2, 8, 'P'], [12, 8, 'P']], shrine: [[3, 3, 'P'], [11, 3, 'P'], [3, 7, 'P'], [11, 7, 'P']], ore: [[2, 2, '*'], [4, 1, '*'], [10, 1, '*'], [12, 2, '*'], [1, 5, '*'], [13, 7, '*'], [3, 8, '*'], [11, 9, '*']]
};
export function plan(sp, seed = 1) { // -> tiles and lists
  const ids = Object.keys(sp.rooms), gw = Math.max(...ids.map(i => sp.rooms[i].at[0])) + 1, gd = Math.max(...ids.map(i => sp.rooms[i].at[1])) + 1, w = gw * RW, d = gd * RD, T = [...Array(d)].map(() => Array(w).fill(' ')), doors = [], chests = [], foes = [], hooks = [], locks = [], torches = [], ores = []; let s = seed * 7919; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const O = id => [sp.rooms[id].at[0] * RW, sp.rooms[id].at[1] * RD];
  for (const id of ids) { const R = sp.rooms[id], [ox, oz] = O(id), set = (x, z, c) => { T[oz + z][ox + x] = c; }; for (let z = 0; z < RD; z++) for (let x = 0; x < RW; x++) set(x, z, x === 0 || z === 0 || x === RW - 1 || z === RD - 1 ? '#' : '.'); set(3, 0, 'L'); set(11, 0, 'L'); for (const [x, z, c] of TPL[R.t] || []) set(x, z, c);
    if (R.t === 'pools') for (const [a, b] of [[2, 2], [10, 2], [2, 7], [10, 7]]) for (let x = 0; x < 3; x++) for (let z = 0; z < 2; z++) set(a + x, b + z, sp.lv >= 8 ? '^' : '~'); if (R.t === 'shrine') for (let x = 5; x < 10; x++) for (let z = 4; z < 7; z++) if (!((x === 5 || x === 9) && (z === 4 || z === 6))) set(x, z, '~');
    if (R.b) { const [ax, k] = R.b, V = ax === 'v'; if ('%^~'.includes(k)) { for (let x = 3; x < 12; x++) for (let z = 1; z < RD - 1; z++) set(x, z, k); if (k === '%') for (const x of [1, 13]) { set(x, 3, '.'); hooks.push({ x: ox + x + .5, z: oz + 3.5, room: id }); } } else { for (let q = 1; q < (V ? RD : RW) - 1; q++) V ? set(7, q, '#') : set(q, 5, '#'); const x = V ? 7 : 7, z = 5; set(x, z, 'q'); locks.push({ x: ox + x + .5, z: oz + z + .5, k, V, id: id + k, room: id }); set(2, 1, 'o'); set(12, 1, 'o'); set(2, 9, 'o'); set(12, 9, 'o'); } } }
  sp.links.forEach((l, i) => { const [a, b, k] = l, A = sp.rooms[a].at, B = sp.rooms[b].at, dx = B[0] - A[0], dz = B[1] - A[1]; if (Math.abs(dx) + Math.abs(dz) !== 1) throw Error('not next to each other: ' + l); const up = dz < 0 ? A : B, lo = dz < 0 ? B : A; let c1, c2; if (dx) { const L = dx > 0 ? A : B, Rr = dx > 0 ? B : A; c1 = [L[0] * RW + 14, L[1] * RD + 5]; c2 = [Rr[0] * RW, Rr[1] * RD + 5]; if (dx < 0) [c1, c2] = [c2, c1]; } else { c1 = [A[0] * RW + 7, dz < 0 ? A[1] * RD : A[1] * RD + 10]; c2 = [B[0] * RW + 7, dz < 0 ? B[1] * RD + 10 : B[1] * RD]; } T[c1[1]][c1[0]] = k === 'o' ? '.' : 'd'; T[c2[1]][c2[0]] = '.'; if (k !== 'o') doors.push({ id: 'd' + a + b, k, x: c1[0], z: c1[1], side: !!dx, a, b, back: dz > 0 }); });
  { const [ox, oz] = O('E'); T[oz + 10][ox + 7] = 'x'; }
  for (const id of ids) { const R = sp.rooms[id], [ox, oz] = O(id); for (let z = 1; z < RD - 1; z++) for (let x = 1; x < RW - 1; x++) { const c = T[oz + z][ox + x]; if (c === 'f') torches.push({ x: ox + x + .5, z: oz + z + .5, room: id }); if (c === '*') { ores.push({ x: ox + x + .5, z: oz + z + .5, gold: r() < .34 }); T[oz + z][ox + x] = '.'; } }
    if (R.c) { const hid = R.c[0] === '!', [k, side] = (hid ? R.c.slice(1) : R.c).split(':'); const p = side === 'w' ? [1, 7] : side === 'e' ? [13, 7] : side === 'n' ? [4, 2] : R.t === 'pools' || R.t === 'cross' || R.t === 'ring' || R.t === 'open' ? [7, 5] : [7, 3]; const at = p; T[oz + at[1]][ox + at[0]] = '.'; chests.push({ id: 'c' + id, k, x: ox + at[0] + .5, z: oz + at[1] + .5, hid, room: id }); }
    const free = () => { for (let q = 0; q < 200; q++) { const x = 2 + r() * 11 | 0, z = 2 + r() * 7 | 0; if (T[oz + z][ox + x] === '.' && !(z > 7 && id === 'E') && !foes.some(f => Math.hypot(f.x - ox - x - .5, f.z - oz - z - .5) < 1.6) && !chests.some(f => Math.hypot(f.x - ox - x - .5, f.z - oz - z - .5) < 1.2)) return [ox + x + .5, oz + z + .5]; } return null; };
    for (let i = 0; i < (R.e || 0); i++) { const p = free(); if (p) foes.push({ x: p[0], z: p[1], room: id, t: sp.foes ? sp.foes[(i + id.charCodeAt(0)) % sp.foes.length] : null }); } if (R.mini) foes.push({ x: ox + 7.5, z: oz + 4.5, room: id, t: sp.mini, mini: 1 }); if (R.t === 'boss') foes.push({ x: ox + 7.5, z: oz + 3.6, room: id, t: sp.boss, boss: 1 }); }
  return { T, w, d, gw, gd, doors, chests, foes, hooks, locks, torches, ores, start: [O('E')[0] + 7.5, O('E')[1] + 9.2], at: Object.fromEntries(ids.map(i => [sp.rooms[i].at.join(), i])) };
}
