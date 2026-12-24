(() => {
'use strict';
const R = window.DUEL, S = window.SOLARA, $ = i => document.getElementById(i), map = R.terrain(S.places), still = matchMedia('(prefers-reduced-motion: reduce)'), wait = ms => new Promise(k => setTimeout(k, still.matches ? 15 : ms));
const COL = ['#60b8ff', '#ff6058'], NAME = ['Blue', 'Red'], pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), L = 'ABCDEFGHIJ', sq = s => L[Math.floor(s.c / 4.8)] + (Math.floor(s.r / 4.8) + 1), die = () => crypto.getRandomValues(new Uint32Array(1))[0] % 6 + 1;
let G, two = false, busy = false, id = 0, sel = null;
const human = i => two || i === 0, who = i => !two && i === 0 ? 'You' : NAME[i], verb = (i, a, b) => who(i) + ' ' + (who(i) === 'You' ? a : b);
for (const k of [0, 1]) $('m' + k).innerHTML = R.MARKS.map((m, i) => '<option value="' + i + '">' + m.n + '</option>').join('');
const B = window.SPACE($('board'), { map }, S, '../', k => { if (!k || busy || !human(G.turn)) return; sel = k; show(); });
function board() {
  const on = G.over === null && !busy && human(G.turn), go = on ? R.reach(G) : null, [a, b] = G.s, u = R.me(G); if (sel && !(go && go.has(sel))) sel = null; const at = sel && { c: +sel.split(',')[0], r: +sel.split(',')[1] };
  B.set({ reach: go, sel, cover: true, line: at ? [u, at] : R.cheb(a, b) <= R.RANGE ? [a, b, '#ffd440'] : null, range: G.over === null ? { c: u.c, r: u.r, n: R.RANGE } : null, tokens: G.s.map((s, i) => ({ c: s.c, r: s.r, col: COL[i], img: ['hova', 'judi'][i], on: G.turn === i && G.over === null, dead: s.hull <= 0 })) });
  const bar = (n, t, c, w) => '<div class="bar" style="--c:' + c + '" role="img" aria-label="' + w + ' ' + n + ' of ' + t + '">' + Array.from({ length: t }, (_, i) => '<i class="' + (i < n ? '' : 'x') + '"></i>').join('') + '</div>', row = (n, v) => '<p><span>' + n + '</span><span>' + v + '</span></p>';
  $('ships').innerHTML = G.s.map((s, i) => '<div class="sh' + (G.turn === i && G.over === null ? ' on' : '') + '" style="--k:' + COL[i] + '"><b>' + who(i) + '</b><small>' + R.MARKS[s.mark].n + ', ' + sq(s) + (map.cover.has(R.key(s.c, s.r)) ? ', in cover' : '') + '</small>' + bar(s.shield, 2, '#60b8ff', 'Shield') + bar(s.hull, 4, '#ff9650', 'Hull') + row('Missiles', s.missiles) + row('Mines', s.mines) + row('Boosts', s.boosts) + '</div>').join('');
}
function dice(s) { $('dice').innerHTML = s ? '<i class="m">Mine</i>'.repeat(s.mined || 0) + (s.dice || []).map(v => '<i class="' + (v >= s.need ? 'h' : '') + '">' + v + '</i>').join('') : ''; }
function acts(list) { $('acts').innerHTML = list.map(([k, t, c, off]) => '<button data-a="' + k + '" class="' + (c || '') + '"' + (off ? ' disabled' : '') + '>' + t + '</button>').join(''); }
let answer = null; const ask = list => new Promise(k => { answer = k; acts(list); });
$('acts').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (answer) { const f = answer; answer = null; f(b.dataset.a); } else act(b.dataset.a); };
function show(msg) {
  if (msg !== undefined) $('say').textContent = msg; board(); const u = R.me(G);
  if (G.over !== null) { $('turn').textContent = verb(G.over, 'win', 'wins'); acts([['again', 'Duel again', 'p w']]); return; }
  $('turn').textContent = who(G.turn) === 'You' ? 'Your turn' : NAME[G.turn] + '’s turn'; if (busy || !human(G.turn)) { acts([]); return; }
  const n = Math.min(u.tubes, u.missiles), far = R.cheb(u, R.foe(G)) > R.RANGE, l = [];
  if (sel) l.push(['go', 'Fly here, ' + pl(R.reach(G).get(sel), 'square'), 'p w']);
  if (!G.acted) {
    if (far) l.push(['x', 'Too far to fire, get within ' + R.RANGE, 'w', true]); else if (!u.missiles) l.push(['f0', 'Fire guns, one shot', 'p w']); else for (let i = n; i > 0; i--) l.push(['f' + i, 'Fire ' + pl(i, 'missile'), i === n ? 'p' + (n % 2 ? ' w' : '') : '']);
    l.push(['repair', 'Repair kit, ' + u.repair, '', !u.repair || u.hull >= 4], ['shieldfix', 'Shield repair, ' + u.shieldfix, '', !u.shieldfix || u.shield >= 2]);
  }
  l.push(['end', 'End turn', 'w']); acts(l);
}
async function volley(n) {
  const run = id, s = R.fire(G, n); if (!s) return; busy = true; const a = G.turn, d = 1 - a, b = G.s[d]; dice(null); const t = s.guns ? 'guns' : pl(n, 'missile'); show(verb(a, 'fire ', 'fires ') + (s.guns ? 'the ' : '') + t + '.'); await wait(700); if (run !== id) return;
  let m = 0; if (!s.guns && b.mines) { if (human(d)) { $('turn').textContent = who(d) === 'You' ? 'Drop mines?' : NAME[d] + ', drop mines?'; $('say').textContent = pl(n, 'missile') + ' coming in. Each one hits on ' + s.need + ' or higher.'; const k = Math.min(n, b.mines); m = +await ask(Array.from({ length: k + 1 }, (_, i) => k - i).map((i, j) => [i, i ? 'Drop ' + pl(i, 'mine') : 'Save them', j ? '' : 'p'])); if (run !== id) return; } else m = R.guard(G, s); }
  R.drop(G, s, m); R.land(s, Array.from({ length: 4 }, die)); dice(s); let msg = (m ? verb(d, 'drop ', 'drops ') + pl(m, 'mine') + '. ' : '') + (s.left ? pl(s.hits, 'hit') + ' got through.' : 'Nothing got through.'); show(msg); await wait(900); if (run !== id) return;
  let go = false; if (s.hits && b.boosts) { if (human(d)) { $('turn').textContent = who(d) === 'You' ? 'Boost away?' : NAME[d] + ', boost away?'; go = await ask([['1', 'Boost, dodge ' + (s.hits === 1 ? 'it' : 'all ' + s.hits), 'p'], ['0', 'Take ' + (s.hits === 1 ? 'the hit' : 'the hits')]]) === '1'; if (run !== id) return; } else go = R.dodge(G, s); }
  R.finish(G, s, go); if (s.boosted) msg = verb(d, 'boost', 'boosts') + ' clear. No damage.'; else if (s.hits) msg = verb(d, 'lose ', 'loses ') + [s.sh ? s.sh + ' shield' : '', s.hu ? s.hu + ' hull' : ''].filter(Boolean).join(' and ') + '.' + (G.over !== null ? ' ' + verb(d, 'blow up.', 'blows up.') : '');
  if (G.over !== null || !human(a)) { busy = false; show(msg); return; }
  show(msg); await wait(1300); if (run === id) { busy = false; next(); }
}
function next() { R.end(G); const u = G.turn; show(two ? 'Pass the phone to ' + NAME[u] + '. Fly, then fire.' : human(u) ? $('say').textContent + ' Your move.' : undefined); if (!human(u)) ai(); }
async function ai() { const run = id; await wait(500); while (run === id && G.over === null && !human(G.turn)) { const x = R.think(G); if (x.do === 'end') { next(); return; } if (x.do === 'move') { R.move(G, x.k); show('Red moves to ' + sq(R.me(G)) + '.'); } else if (x.do === 'kit') { R.kit(G, x.k); show('Red uses a ' + (x.k === 'repair' ? 'repair kit' : 'shield repair') + '.'); } else await volley(x.n); await wait(600); } }
function act(a) {
  if (a === 'again') { start(two); return; } if (busy || !human(G.turn)) return; if (a === 'end') { next(); return; } if (a === 'go') { const k = sel; sel = null; if (R.move(G, k)) show('Moved' + (map.cover.has(k) ? ' into cover' : '') + '.'); return; } if (a[0] === 'f') { volley(+a.slice(1)); return; }
  if (R.kit(G, a)) { show(a === 'repair' ? 'One hull back.' : 'One shield back.'); next(); }
}
function start(t) { id++; two = t; busy = false; answer = null; G = R.game(map, R.ship('Blue', +$('m0').value, 17, 36), R.ship('Red', +$('m1').value, 36, 40)); dice(null); show('Tap a blue square to fly there. Green squares are clouds and rocks: they hide you.'); }
document.querySelectorAll('[data-new]').forEach(b => { b.onclick = () => { start(b.dataset.new === 'two'); scrollTo(0, 0); }; }); B.look(26, 37, 30); start(false);
window.PLAY = { B, R, get G() { return G; }, get busy() { return busy; }, get ask() { return !!answer; } };
})();
