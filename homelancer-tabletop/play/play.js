(() => {
'use strict';
const X = window.GAME, { H, D } = X, S = window.SOLARA, W = X.world(S), $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion: reduce)'), wait = ms => new Promise(k => setTimeout(k, still.matches ? 12 : ms));
const COL = ['#60b8ff', '#ff7a6c', '#5ce68c', '#ffc94a'], RC = { C: '#60beff', B: '#5ce68c', A: '#ffaa46', S: '#ff5454' }, SEAT = ['Blue', 'Red', 'Green', 'Gold'], M = window.MARKERS, FLY = M.filter(m => m.f !== 'Imperium'), START = ['hova', 'judi', 'mira-dane', 'rowan-hale'], cr = n => n.toLocaleString('en-US'), pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), die = () => crypto.getRandomValues(new Uint32Array(1))[0] % 6 + 1;
let G = null, sel = null, busy = false, run = 0, dice = '', answer = null, first = '';
const B = window.SPACE($('board'), W, S, '../', k => { if (!G || busy || !X.me(G).human || !k) return; sel = k; show(); });
$('seats').innerHTML = SEAT.map((n, i) => '<label style="--k:' + COL[i] + '"><img alt="" src="../markers/' + START[i] + '.webp"><select data-pilot="' + i + '" aria-label="' + n + ' pilot">' + ['Heroes', 'Unity', 'Liberator', 'Orion'].map(f => '<optgroup label="' + f + '">' + FLY.filter(m => m.f === f).map(m => '<option value="' + m.id + '"' + (m.id === START[i] ? ' selected' : '') + '>' + m.n + '</option>').join('') + '</optgroup>').join('') + '</select><select aria-label="' + n + ' seat" data-seat="' + i + '"><option value="h">Player</option><option value="c">Computer</option>' + (i > 1 ? '<option value="">Not playing</option>' : '') + '</select></label>').join(''); [['1', 'c'], ['2', ''], ['3', '']].forEach(([i, v]) => { document.querySelector('[data-seat="' + i + '"]').value = v; });
const me = () => X.me(G), col = p => COL[p.seat], nm = p => p.name, name = id => W.pos[id].n, humans = () => G.P.filter(p => p.human).length;
function where(p) { const d = X.dock(G, p); return d ? 'docked at ' + name(d) : 'ABCDEFGHIJ'[Math.floor(p.c / 4.8)] + (Math.floor(p.r / 4.8) + 1); }
function board() {
  const p = me(), h = p.human && !busy && G.over === null, reach = h ? X.reach(G) : null, g = X.goal(G, p); if (sel && !(reach && reach.has(sel))) sel = null; const s = sel && { c: +sel.split(',')[0], r: +sel.split(',')[1] };
  B.set({ reach, sel, line: s ? [p, s] : null, marks: g ? [{ ...W.pos[g], t: p.job && X.stop(p) ? (p.job.kind === 'bounty' ? '' : 'Ambush') : 'Deliver' }] : [], tokens: [...(p.job && p.job.kind === 'bounty' ? [{ ...W.pos[g], col: '#ffb62e', img: p.job.id }] : []), ...G.P.map((q, i) => ({ c: q.c, r: q.r, col: col(q), img: q.img, on: i === G.turn }))], cover: h && X.targets(G).length > 0 });
}
function task(p) { const g = X.goal(G, p); if (p.job) return X.stop(p) ? (X.waiting(G, p) ? 'Fighting at ' : 'Flying to ') + name(g) : 'Delivering cargo to ' + name(g); if (p.hold.length) return 'Bringing in ' + p.hold.map(id => H.JOBS.find(j => j.id === id).name).join(' and '); return 'No mission'; }
function show(msg) {
  if (msg !== undefined) $('say').textContent = msg; const p = me(), h = p.human && !busy && G.over === null, bar = (n, t, c, l) => Array.from({ length: t }, (_, i) => '<i style="--c:' + c + '" class="' + (i < n ? '' : 'x') + '"></i>').join('');
  $('turn').textContent = G.over !== null ? nm(G.P[G.over]) + ' wins the game' : nm(p) + '’s turn';
  $('pilots').innerHTML = G.P.map((q, i) => '<div class="pl' + (i === G.turn ? ' on' : '') + '" style="--k:' + col(q) + '"><img alt="" src="../markers/' + q.img + '.webp"><p><span>' + q.name + ', ' + H.RANKS[q.rank] + ' rank</span><span>' + cr(q.credits) + ' credits</span></p><p class="mut">' + D.MARKS[q.mark].n + ', ' + where(q) + '. ' + task(q) + '.</p><div class="bars" role="img" aria-label="Shield ' + q.shield + ' of 2, hull ' + q.hull + ' of 4">' + bar(q.shield, 2, '#60b8ff') + bar(q.hull, 4, '#ff9650') + '</div><p><span>Missiles ' + q.missiles + '</span><span>Mines ' + q.mines + '</span><span>Boosts ' + q.boosts + '</span><span>Nukes ' + q.nukes + '</span><span>Kits ' + (q.repair + q.shieldfix) + '</span></p></div>').join('');
  const f = p.job && X.waiting(G, p) && (p.fight || dice), b = f && H.boss(p), t = p.job && H.target(p);
  $('fight').innerHTML = f ? '<img src="../bounty/' + (p.job.kind === 'bounty' ? p.job.id : 'fighter') + '.webp" alt=""><div><b>' + (b ? p.job.name : 'Ambush ' + (p.stage + 1) + ', ' + pl(p.left, 'ship') + ' left') + '</b><div class="mut">' + H.RANKS[p.job.rank] + ' rank. ' + (t ? 'You need ' + (t === 6 ? 'a 6' : t + ' or higher') + '.' : 'No roll can hit. Use nukes.') + '</div><div class="fleet' + (b ? ' boss' : '') + '" role="img" aria-label="' + p.left + ' of 10 left">' + Array.from({ length: b ? 2 : 10 }, (_, i) => '<span class="' + (i < (b ? Math.ceil(p.left / 5) : p.left) ? '' : 'x') + '"></span>').join('') + '</div><div class="dice">' + dice + '</div></div>' : dice ? '<span></span><div class="dice">' + dice + '</div>' : '';
  if (!answer) { acts(h ? options(p) : G.over !== null ? [] : []); shop(h && !p.fight ? X.dock(G, p) : null); } board();
}
function options(p) {
  const l = [], g = X.goal(G, p), r = X.reach(G), js = X.jobs(G);
  if (p.fight) { const t = H.target(p); if (t) l.push(['roll', 'Roll, ' + p.rolls + ' left', 'p w']); if (p.nukes && p.rolls === H.ROLLS) l.push(['nuke', 'Use a nuke, ' + p.nukes, 'w']); if (p.repair && p.hull < 4) l.push(['repair', 'Repair kit, ' + p.repair]); if (p.shieldfix && p.shield < 2) l.push(['shieldfix', 'Shield repair, ' + p.shieldfix]); if (!p.acted) l.push(['drop', 'Pull out, drop the mission', 'w']); else if (!t) l.push(['end', 'End turn', 'w']); return l; }
  if (r.size) { if (sel) l.push(['go', 'Fly here, ' + pl(r.get(sel), 'square'), 'p w']); else if (g && X.best(G, g)) l.push(['auto', 'Fly toward ' + name(g), 'p w']); }
  for (const j of js) l.push(['job:' + j.id, '<b style="--k:' + RC[H.RANKS[j.rank]] + '">' + H.RANKS[j.rank] + '</b><span>' + j.name + '<small>' + (j.kind === 'bounty' ? 'Bounty at ' + j.at : 'Cargo to ' + name(X.TO[j.id])) + (j.rank - p.rank > 2 ? '. Nukes only' : j.rank > p.rank ? '. Above your rank' : '') + '</small></span><span>' + cr(j.pay) + '</span>', 'job w']);
  for (const i of X.targets(G)) { const n = Math.min(p.tubes, p.missiles); l.push(['hit:' + i, 'Fire ' + (n ? pl(n, 'missile') : 'guns') + ' at ' + G.P[i].name, 'w']); }
  if (!p.acted && !X.dock(G, p)) { if (p.repair && p.hull < 4) l.push(['repair', 'Repair kit, ' + p.repair]); if (p.shieldfix && p.shield < 2) l.push(['shieldfix', 'Shield repair, ' + p.shieldfix]); }
  l.push(['end', 'End turn', 'w' + (l.length ? '' : ' p')]); return l;
}
function acts(l) { $('acts').innerHTML = l.map(([k, t, c]) => '<button data-a="' + k + '" class="' + (c || '') + '">' + t + '</button>').join(''); }
function shop(d) {
  const p = me(); if (!d) { $('shop').innerHTML = ''; return; } const l = [['missile', 'Missiles'], ['mine', 'Mines'], ['kit', 'Kits'], ['nuke', 'Nuke'], ['mark', p.mark < 2 ? D.MARKS[p.mark + 1].n + ' ship' : '']].map(([w, t]) => [w, t, X.price(G, w)]).filter(q => q[2].n > 0);
  $('shop').innerHTML = l.length ? '<h3>Supplies at ' + name(d) + '</h3>' + l.map(([w, t, q]) => '<button data-buy="' + w + '"' + (q.cost > p.credits ? ' disabled' : '') + '>' + (w === 'mark' || w === 'nuke' ? '' : q.n + ' ') + t + ', ' + cr(q.cost) + '</button>').join('') : '';
}
$('shop').onclick = e => { const b = e.target.closest('button'); if (b && !busy && me().human && X.buy(G, b.dataset.buy)) show('Bought. ' + cr(me().credits) + ' credits left.'); };
const ask = l => new Promise(k => { answer = k; acts(l); shop(null); });
$('acts').onclick = e => { const b = e.target.closest('button'); if (!b || !G) return; if (answer) { const f = answer; answer = null; f(b.dataset.a); return; } if (!busy && me().human) act(b.dataset.a); };
function fly(k) {
  const p = me(), e = X.fly(G, k); sel = null; if (!e) return ''; let m = p.name + ' flies to ' + (e.dock ? name(e.dock) : where(p)) + '.'; if (e.paid) m = p.name + (e.names.length ? ' brings in ' + e.names.join(' and ') : ' delivers the cargo') + ' and earns ' + cr(e.paid) + ' credits.' + (e.rank !== undefined ? ' Now ' + H.RANKS[e.rank] + ' rank.' : ''); if (e.found) m += ' The fight starts next turn.'; return m;
}
function told(e, p, job) {
  if (e.lostShip) return p.name + ' blew up. Back to Liberty Hub, mission lost.'; if (e.got) return p.name + ' captured ' + e.got + '! Bring them to a Unity station.'; if (e.through) return 'The cargo is through. Deliver it.'; if (e.cleared) return (e.nuke ? 'The nuke clears it. ' : 'Wave cleared. ') + (H.boss(p) ? job.name + ' is next.' : 'One more ambush ahead.');
  if (e.nuke) return 'The nuke lands. One more hit.'; return e.hit ? 'Hit! ' + (H.boss(p) ? 'One more to win.' : pl(e.down, 'ship') + ' down.') : 'Missed. They hit the ' + e.lost + '.';
}
async function roll() { const id = run, p = me(), job = p.job, d = die(), old = dice; busy = true; dice = old + '<i style="background:#f4f7fa">?</i>'; show('Rolling.'); await wait(420); if (id !== run) return; const e = X.shoot(G, d); dice = e.lostShip ? '' : old + '<i class="' + (e.hit ? 'h' : '') + '">' + d + '</i>'; busy = false; show(told(e, p, job)); }
async function volley(i, n) {
  const id = run, a = me(), b = G.P[i], v = X.attack(G, i, n); if (!v) return; busy = true; dice = ''; const s = v.s; show(a.name + ' fires ' + (s.guns ? 'guns' : pl(n, 'missile')) + ' at ' + b.name + '.'); await wait(800); if (id !== run) return; let m = 0;
  if (!s.guns && b.mines) { if (b.human) { $('turn').textContent = b.name + ', drop mines?'; $('say').textContent = pl(n, 'missile') + ' coming in. Each hits on ' + s.need + ' or higher.'; const k = Math.min(n, b.mines); m = +await ask(Array.from({ length: k + 1 }, (_, q) => k - q).map((q, j) => [q, q ? 'Drop ' + pl(q, 'mine') : 'Save them', j ? '' : 'p w'])); if (id !== run) return; } else m = D.guard(v.g, s); }
  D.drop(v.g, s, m); D.land(s, [die(), die(), die(), die()]); dice = '<i class="m">Mine</i>'.repeat(s.mined) + s.dice.map(q => '<i class="' + (q >= s.need ? 'h' : '') + '">' + q + '</i>').join(''); show(pl(s.hits, 'hit') + ' got through.'); await wait(900); if (id !== run) return;
  let go = false; if (s.hits && b.boosts) { if (b.human) { $('turn').textContent = b.name + ', boost away?'; go = await ask([['1', 'Boost, no damage', 'p w'], ['0', 'Take ' + pl(s.hits, 'hit'), 'w']]) === '1'; if (id !== run) return; } else go = D.dodge(v.g, s); }
  X.strike(G, v, go); busy = false; show(v.kill ? b.name + ' blows up.' + (v.took.length ? ' ' + a.name + ' takes the bounty.' : '') : s.boosted ? b.name + ' boosts clear.' : s.hits ? b.name + ' takes ' + pl(s.hits, 'hit') + '.' : 'No damage.'); await wait(1100);
}
function next() { if (G.over !== null) { show(); return; } const was = me(); X.end(G); dice = ''; sel = null; const p = me(); B.look(p.c, p.r, 26); $('side').scrollTop = 0; if (p.human) show((was.human && humans() > 1 ? 'Pass the phone to ' + p.name + '. ' : was.human || p === was ? '' : $('say').textContent + ' ') + (p.fight ? 'You’re in the fight.' : X.jobs(G).length ? 'Pick a mission.' : 'Tap a square to fly, or use the button.')); else computer(); }
async function computer() {
  const id = run; busy = false; show(''); await wait(500);
  while (id === run && G.over === null && !me().human) { const t = X.think(G), p = me(); if (t.do === 'end') { next(); return; } if (t.do === 'fly') show(fly(t.k)); else if (t.do === 'take') { X.take(G, t.id); show(p.name + ' takes ' + p.job.name + '.'); } else if (t.do === 'buy') { X.buy(G, t.w); show(p.name + ' buys supplies.'); } else if (t.do === 'kit') { X.kit(G, t.k); show(p.name + ' uses a kit.'); } else if (t.do === 'nuke') { const j = p.job; show(told(X.nuke(G), p, j)); } else if (t.do === 'roll') await roll(); else await volley(t.i, t.n); await wait(650); }
  if (id === run && G.over !== null) show();
}
async function act(a) {
  const p = me(); if (a === 'end') { next(); return; } if (a === 'go') { show(fly(sel)); return; } if (a === 'auto') { const m = fly(X.best(G, X.goal(G, p))); show(m); B.look(p.c, p.r, 26); return; }
  if (a === 'roll') { await roll(); return; } if (a === 'nuke') { const j = p.job; show(told(X.nuke(G), p, j)); return; } if (a === 'drop') { X.drop(G); show('Mission dropped.'); return; }
  if (a === 'repair' || a === 'shieldfix') { X.kit(G, a); show(a === 'repair' ? 'One hull back.' : 'One shield back.'); return; }
  if (a.startsWith('job:')) { X.take(G, a.slice(4)); show('Mission taken: ' + p.job.name + '. The gold marker is your waypoint.'); return; } if (a.startsWith('hit:')) volley(+a.slice(4), Math.min(p.tubes, p.missiles));
}
let had = START.slice(); $('seats').onchange = e => { const s = e.target; if (s.dataset.pilot === undefined) return; const i = +s.dataset.pilot, all = [...document.querySelectorAll('[data-pilot]')], j = all.findIndex((q, k) => k !== i && q.value === s.value); if (j >= 0) all[j].value = had[i]; had = all.map(q => q.value); all.forEach((q, k) => { q.parentNode.querySelector('img').src = '../markers/' + q.value + '.webp'; }); };
$('start').onclick = () => { const l = [...document.querySelectorAll('[data-seat]')].filter(s => s.value).map(s => ({ i: +s.dataset.seat, h: s.value === 'h', id: document.querySelector('[data-pilot="' + s.dataset.seat + '"]').value })); run++; answer = null; busy = false; dice = ''; sel = null; G = X.game(W, l.map(q => [M.find(m => m.id === q.id).n, q.h])); G.P.forEach((p, i) => { p.seat = l[i].i; p.img = l[i].id; }); $('setup').hidden = true; $('game').hidden = false; B.look(24, 24, 26); $('side').scrollTop = 0; if (me().human) show('Pick a mission.'); else computer(); };
$('new').onclick = () => { run++; answer = null; G = null; B.set({ tokens: [] }); B.whole(); $('game').hidden = true; $('setup').hidden = false; };
$('mine').onclick = () => { if (G) B.look(me().c, me().r, 22); else B.look(24, 24, 22); }; $('whole').onclick = () => B.whole(); $('in').onclick = () => B.zoom(1.4); $('out').onclick = () => B.zoom(1 / 1.4);
B.set({ tokens: [] }); window.PLAY = { get G() { return G; }, get busy() { return busy; }, get ask() { return !!answer; }, B, X };
})();
