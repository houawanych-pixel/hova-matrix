(() => {
'use strict';
const R = window.ROOMS, $ = id => document.getElementById(id), M = window.MARKERS, pick = { deck: 'ship', row: 0, rank: 0, who: 'hova', map: 'fixed' };
const ROWS = [...R.BOARD, ['kraeg', 3, 50000], ['rynn', 3, 50000], ['voss', 3, 50000]], HOME = { kraeg: 'ship', rynn: 'orion', voss: 'base-unity' };   // six on the die, and the three big bosses in their own places
const B = window.BOARDING(Object.fromEntries(['board', 'room', 'say', 'acts', 'life', 'keys', 'items', 'left', 'foe'].map(k => [k, $(k)])), { idle: () => window.ROOM_CARDS.find(c => c.deck === pick.deck.split('-')[0] && c.kind === (HOME[ROWS[pick.row][0]] ? 'boss' : ROWS[pick.row][0])).id, change: G => { $('new').textContent = G.over ? 'Play again' : 'New mission'; } });
// ---- setup
$('who').innerHTML = M.map(m => '<button data-v="' + m.id + '" aria-label="' + m.n + '"><img src="../markers/' + m.id + '.webp" alt="" width="100" height="100" loading="lazy"></button>').join('');
const TIER = ['Low', 'Medium', 'High', 'S rank']; $('row').innerHTML = ROWS.map(([j, t, p], i) => '<button data-v="' + i + '"><b>' + (i + 1) + '</b><span>' + R.JOBS[j] + ' <small>' + TIER[t] + '</small></span><span>' + p.toLocaleString() + '</span></button>').join('');
$('d6').onclick = () => { const n = 1 + Math.floor(Math.random() * 6); pick.row = n - 1; $('d6').textContent = 'You rolled ' + n + '. Roll again'; marks(); B.draw(); };
function marks() { for (const id of ['deck', 'row', 'rank', 'who', 'map']) [...$(id).children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(pick[id]))); }
for (const id of ['deck', 'row', 'rank', 'who', 'map']) $(id).onclick = e => { const b = e.target.closest('button'); if (b) { pick[id] = id === 'row' || id === 'rank' ? +b.dataset.v : b.dataset.v; if (id === 'row' && HOME[ROWS[pick.row][0]]) pick.deck = HOME[ROWS[pick.row][0]]; if (id === 'deck' && HOME[ROWS[pick.row][0]] && HOME[ROWS[pick.row][0]] !== pick.deck) pick.row = 0; if (id === 'deck' || id === 'row') { const them = /unity|orion/.test(pick.deck), imp = M.find(m => m.id === pick.who).f === 'Imperium'; if (them !== imp) pick.who = them ? 'vexa' : 'hova'; } marks(); B.draw(); } };
function begin() { const G = R.game(window.ROOM_CARDS, pick.deck, ROWS[pick.row][0], Math.max(0, ROWS[pick.row][1] - pick.rank), Math.random, ROWS[pick.row][1], pick.map === 'fixed' ? R.setmap(window.ROOM_MAPS, pick.deck, ROWS[pick.row][1], ROWS[pick.row][0]) : null); G.pay = ROWS[pick.row][2]; $('setup').hidden = true; $('game').hidden = false; $('side').scrollTop = 0; B.set(G, '../markers/' + pick.who + '.webp'); }
$('start').onclick = begin; $('new').onclick = () => { if (B.G.over) { begin(); return; } B.set(null); $('setup').hidden = false; $('game').hidden = true; $('side').scrollTop = 0; };
window.MAPVIEW.bind($('me'), $('whole'), B.view); let on = false;
window.MAPVIEW.addAuto(async n => { const MV = window.MAPVIEW; if (!n || on) return; if (!B.G || B.G.over) { MV.stopAuto(); return; } on = true; while (MV.auto && B.G && !B.G.over) { if (B.busy) { await new Promise(k => setTimeout(k, 120)); continue; } if (!await B.auto(() => !MV.auto)) break; const x = B.G && !B.G.over && R.plan(B.G); if (!x || x.do === 'stuck') break; B.act('end'); await new Promise(k => setTimeout(k, 400 * MV.pace)); } on = false; if (!B.G || B.G.over) MV.stopAuto(); }); $('in').onclick = () => B.zoom(1.35); $('out').onclick = () => B.zoom(1 / 1.35);
marks();
const q = new URLSearchParams(location.search); if (['ship', 'unity', 'orion', 'base', 'base-unity', 'base-orion'].includes(q.get('deck'))) { pick.deck = q.get('deck'); marks(); }
B.draw(); window.BOARD = B;
})();
if (window.UI) window.UI.start();
