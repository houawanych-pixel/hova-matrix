// node tools/cards.mjs > cards.json : every castle as room cards, for the review sheets
import { CASTLES, plan, RW, RD } from '../src/castlemap.js';
const out = {}; for (const id of process.argv.slice(2)) { const sp = CASTLES[id], P = plan(sp, sp.lv); out[id] = { n: sp.n, lv: sp.lv, item: sp.item, boss: sp.boss, mini: sp.mini, T: P.T.map(r => r.join('')), rooms: Object.fromEntries(Object.entries(sp.rooms).map(([k, R]) => [k, { at: R.at, t: R.t || (R.b ? 'band ' + R.b : 'custom'), e: R.e || 0, c: R.c || '', mini: !!R.mini }])), links: sp.links, doors: P.doors, chests: P.chests, hooks: P.hooks, locks: P.locks, warps: P.warps, blocks: P.blocks, crys: P.crys, torches: P.torches, foes: P.foes }; }
console.log(JSON.stringify(out));
