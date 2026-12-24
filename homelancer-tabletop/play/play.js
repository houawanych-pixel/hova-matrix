(() => {
'use strict';
const X = window.GAME, { H, D } = X, S = window.SOLARA, W = X.world(S), $ = i => document.getElementById(i), still = matchMedia('(prefers-reduced-motion: reduce)'), wait = ms => new Promise(k => setTimeout(k, still.matches ? 12 : ms));
const COL = ['#60b8ff', '#ff7a6c', '#5ce68c', '#ffc94a'], RC = { C: '#60beff', B: '#5ce68c', A: '#ffaa46', S: '#ff5454' }, SEAT = ['Blue', 'Red', 'Green', 'Gold'], M = window.MARKERS, FLY = M.filter(m => m.f !== 'Imperium'), START = ['hova', 'judi', 'mira-dane', 'rowan-hale'], cr = n => n.toLocaleString('en-US'), pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), d = n => crypto.getRandomValues(new Uint32Array(1))[0] % n + 1;
let G = null, sel = null, busy = false, run = 0, dice = '', answer = null, first = '';
const B = window.SPACE($('board'), W, S, '../', k => { if (!G || busy || !X.me(G).human || !k) return; sel = k; show(); });
$('seats').innerHTML = SEAT.map((n, i) => '<label style="--k:' + COL[i] + '"><img alt="" src="../markers/' + START[i] + '.webp"><select data-pilot="' + i + '" aria-label="' + n + ' pilot">' + ['Heroes', 'Unity', 'Liberator', 'Orion'].map(f => '<optgroup label="' + f + '">' + FLY.filter(m => m.f === f).map(m => '<option value="' + m.id + '"' + (m.id === START[i] ? ' selected' : '') + '>' + m.n + '</option>').join('') + '</optgroup>').join('') + '</select><select aria-label="' + n + ' seat" data-seat="' + i + '"><option value="h">Player</option><option value="c">Computer</option>' + (i > 1 ? '<option value="">Not playing</option>' : '') + '</select></label>').join(''); [['1', 'c'], ['2', ''], ['3', '']].forEach(([i, v]) => { document.querySelector('[data-seat="' + i + '"]').value = v; });
const me = () => X.me(G), col = p => COL[p.seat], nm = p => p.name, name = id => W.pos[id].n, humans = () => G.P.filter(p => p.human).length;
function where(p) { const d = X.dock(G, p); return d ? 'docked at ' + name(d) : 'ABCDEFGHIJ'[Math.floor(p.c / 4.8)] + (Math.floor(p.r / 4.8) + 1); }
function board() {
  const p = me(), h = p.human && !busy && G.over === null, reach = h ? X.reach(G) : null, g = X.goal(G, p); if (sel && !(reach && reach.has(sel))) sel = null; const s = sel && { c: +sel.split(',')[0], r: +sel.split(',')[1] }, hunt = p.job && p.job.kind === 'bounty';
  B.set({ reach, sel, line: s ? [p, s] : null, marks: g ? [{ c: g.c, r: g.r, t: hunt ? '' : g.t || 'Hand in' }] : [], tokens: [...(hunt ? [{ c: g.c, r: g.r, col: '#ffb62e', img: p.job.id }] : []), ...G.P.map((q, i) => ({ c: q.c, r: q.r, col: col(q), img: q.img, on: i === G.turn }))], cover: h && X.targets(G).length > 0 });
}
const list = j => j.map(q => q.name).join(' and ');
function task(p) { const l = X.leg(p); if (p.job) return p.job.name + (l.t === 'Deliver' ? ', delivering to ' : l.t === 'Pick up' ? ', picking up at ' : X.waiting(G, p) ? ', fighting at ' : ', flying to ') + l.n; return p.hold.length ? 'Bringing in ' + list(p.hold) : 'No mission'; }
const life = (n, v, t, c) => '<div class="lf" style="--c:' + c + ';--w:' + v / t * 100 + '%"><span>' + n + '</span><span>' + v + ' of ' + t + '</span></div>', faces = (a, c) => a.map(v => '<i class="' + (c || '') + '">' + v + '</i>').join('');
function show(msg) {
  if (msg !== undefined) $('say').textContent = msg; const p = me(), h = p.human && !busy && G.over === null;
  $('turn').textContent = G.over !== null ? nm(G.P[G.over]) + ' wins the game' : nm(p) + '’s turn';
  $('pilots').innerHTML = G.P.map((q, i) => '<div class="pl' + (i === G.turn ? ' on' : '') + '" style="--k:' + col(q) + '"><img alt="" src="../markers/' + q.img + '.webp"><p><span>' + q.name + ', ' + H.RANKS[q.rank] + ' rank</span><span>' + cr(q.credits) + ' credits</span></p><p class="mut">' + D.MARKS[q.mark].n + ', ' + where(q) + '. ' + task(q) + '.</p>' + life('Shield', q.shield, H.LIFE[q.mark].shield, '#2b6cb5') + life('Hull', q.hull, H.LIFE[q.mark].hull, '#a8501f') + '<p><span>' + H.gunName(q.gun) + ', ' + H.words(H.gunDice(q.gun)) + '</span><span>Missiles ' + q.missiles + '</span><span>Mines ' + q.mines + '</span><span>Boosts ' + q.boosts + '</span><span>Kits ' + (q.repair + q.shieldfix) + '</span>' + (q.supers ? '<span>Super Missiles ' + q.supers + '</span>' : '') + (q.nukes ? '<span>Nukes ' + q.nukes + '</span>' : '') + '</p></div>').join('');
  const f = p.job && X.waiting(G, p) && (p.fight || dice), b = f && H.boss(p), t = p.job && H.target(p), T = p.job && H.BOSS[p.job.rank];
  $('fight').innerHTML = f ? '<img src="../' + (p.job.kind === 'bounty' ? 'markers/' + p.job.id : 'bounty/fighter') + '.webp" alt=""><div><b>' + (b ? p.job.name : p.leg.n === 'the transport' ? 'Transport escort, ' + pl(p.left, 'ship') + ' left' : 'Ambush, ' + pl(p.left, 'ship') + ' left') + '</b><div class="mut">' + (b ? 'Fires ' + H.words(T.gun) + ' after your shots.' : H.RANKS[p.job.rank] + ' rank. ' + (t ? 'You need ' + (t === 6 ? 'a 6' : t + ' or higher') + '.' : 'No roll can hit. Use nukes.')) + '</div>' + (b ? life('Life', p.left, T.hp, '#b3262b') : '<div class="fleet" role="img" aria-label="' + p.left + ' of 10 left">' + Array.from({ length: 10 }, (_, i) => '<span class="' + (i < p.left ? '' : 'x') + '"></span>').join('') + '</div>') + '<div class="dice">' + dice + '</div></div>' : dice ? '<span></span><div class="dice">' + dice + '</div>' : '';
  if (!answer) { acts(h ? options(p) : []); shop(h && !p.fight ? X.dock(G, p) : null); } board();
}
function kits(p, l) { const m = H.LIFE[p.mark]; if (p.repair && p.hull < m.hull) l.push(['repair', 'Repair kit, ' + p.repair]); if (p.shieldfix && p.shield < m.shield) l.push(['shieldfix', 'Shield repair, ' + p.shieldfix]); }
function options(p) {
  const l = [], g = X.way(G), r = X.reach(G);
  if (p.fight) {
    const t = H.target(p); if (H.boss(p)) { l.push(['shot', 'Fire ' + H.GUNS[p.gun.type].n + ', ' + H.words(H.gunDice(p.gun)) + '. ' + pl(p.rolls, 'shot') + ' left', 'p w']); if (p.supers) l.push(['super', 'Fire a Super Missile, 4d8. ' + p.supers + ' left', 'w']); } else if (t) l.push(['roll', 'Roll, ' + p.rolls + ' left', 'p w']);
    if (p.nukes && p.rolls === H.ROLLS) l.push(['nuke', 'Use a nuke, ' + p.nukes, 'w']); kits(p, l); if (!p.acted) l.push(['drop', 'Pull out, drop the mission', 'w']); return l;
  }
  if (X.canRoll(G)) { if (p.rank === 3) l.push(['hunt', 'Hunt Lord Kraeg, 50,000', 'p w']); l.push(['m:bounty', 'Roll a bounty', (p.rank === 3 ? '' : 'p ') + 'w'], ['m:lane', 'Roll an escort or interception', 'w']); }
  if (r.size) { if (sel) l.push(['go', 'Fly here, ' + pl(r.get(sel), 'square'), 'p w']); else if (g && X.best(G, g)) l.push(['auto', 'Fly to ' + (g.n === 'the trade lane' ? 'the ambush' : g.n), 'p w']); }
  if (p.job && p.rolled === 1 && !p.flown && !p.acted) l.push(['again', 'Drop it and roll once more', 'w']);
  for (const i of X.targets(G)) { const n = Math.min(p.tubes, p.missiles); l.push(['hit:' + i, 'Fire ' + (n ? pl(n, 'missile') + ' and cannon' : 'cannon') + ' at ' + G.P[i].name, 'w']); }
  if (!p.acted && !X.dock(G, p)) kits(p, l); l.push(['end', 'End turn', 'w' + (l.length ? '' : ' p')]); return l;
}
function acts(l) { $('acts').innerHTML = l.map(([k, t, c]) => '<button data-a="' + k + '" class="' + (c || '') + '">' + t + '</button>').join(''); }
function shop(d) {
  const p = me(); if (!d) { $('shop').innerHTML = ''; return; } const q = (w, t) => { const x = X.price(G, w); return x.n > 0 ? '<button data-buy="' + w + '"' + (x.cost > p.credits ? ' disabled' : '') + '>' + (typeof t === 'function' ? t(x) : t) + ', ' + cr(x.cost) + '</button>' : ''; };
  const a = q('missile', x => pl(x.n, 'missile')) + q('mine', x => pl(x.n, 'mine')) + q('kit', 'Kit') + q('super', 'Super Missile') + q('nuke', 'Nuke') + q('mark', p.mark < 2 ? D.MARKS[p.mark + 1].n + ' ship' : ''), worth = g => H.gunDice(g)[0] * (H.gunDice(g)[1] + 1), g = Object.keys(H.GUNS).flatMap(type => [0, 1, 2].filter(tier => tier <= p.mark && tier >= p.mark - 1).map(tier => ({ type, tier }))).filter(x => worth(x) > worth(p.gun)).sort((x, y) => worth(x) - worth(y)).map(x => q('gun:' + x.type + ':' + x.tier, H.gunName(x) + ' ' + H.words(H.gunDice(x)))).join('');
  $('shop').innerHTML = (a ? '<h3>Supplies at ' + name(d) + '</h3>' + a : '') + (g ? '<h3>Cannons, less your trade-in</h3>' + g : '');
}
$('shop').onclick = e => { const b = e.target.closest('button'); if (b && !busy && me().human && X.buy(G, b.dataset.buy)) show('Bought. ' + cr(me().credits) + ' credits left.'); };
const ask = l => new Promise(k => { answer = k; acts(l); shop(null); });
$('acts').onclick = e => { const b = e.target.closest('button'); if (!b || !G) return; if (answer) { const f = answer; answer = null; f(b.dataset.a); return; } if (!busy && me().human) act(b.dataset.a); };
function fly(k) {
  const p = me(), e = X.fly(G, k); sel = null; if (!e) return ''; let m = p.name + ' flies to ' + (e.dock ? name(e.dock) : where(p)) + '.'; if (e.paid) m = p.name + ' finishes ' + list(e.jobs) + ' and earns ' + cr(e.paid) + ' credits.' + (e.rank !== undefined ? ' Now ' + H.RANKS[e.rank] + ' rank.' : ''); else if (p.job && X.leg(p).t === 'Ambush' && p.at && !e.found && e.dock) m += ' Cargo aboard.'; if (e.found) m += ' The fight starts next turn.'; return m;
}
function told(e, p, job) {
  const back = e.back ? ' ' + job.name + ' hits back for ' + H.sum(e.back) + '.' : ''; if (e.lostShip) return (back ? back.trim() + ' ' : '') + p.name + ' blew up. Back to Liberty Hub, mission lost.';
  if (e.got) return e.got.kind === 'bounty' ? p.name + ' captured ' + e.got.name + '! Bring them to a Unity station.' : 'The supplies are yours. Bring them to a Unity station.'; if (e.part) return 'The cargo is through this ambush. Keep going.'; if (e.cleared) return (e.nuke ? 'The nuke clears it. ' : 'Wave cleared. ') + (H.boss(p) ? job.name + ' is next.' : 'One more wave.');
  if (e.kit) return (e.kit === 'repair' ? 'Hull' : 'Shield') + ' repaired.' + back; if (e.shot || e.nuke) return (e.nuke ? 'The nuke does ' : 'You hit for ') + e.dmg + '.' + back; return e.hit ? 'Hit! ' + pl(e.down, 'ship') + ' down.' : 'Missed. They hit the ' + e.lost + ' for ' + H.CHUNK + '.';
}
async function rolls(f, keep) { const id = run, p = me(), job = p.job, old = keep ? dice : ''; busy = true; dice = old + '<i class="q">?</i>'; show('Rolling.'); await wait(420); if (id !== run) return; const e = f(); dice = e.lostShip ? '' : (e.die ? old + faces([e.die], e.hit ? 'h' : '') : faces(e.dice || [], 'h')) + (e.back ? faces(e.back) : ''); busy = false; show(told(e, p, job)); }
async function mission(b) { const id = run, p = me(); busy = true; dice = '<i class="q">?</i><i class="q">?</i>'; show('Rolling the mission and where it is.'); await wait(600); if (id !== run) return; const j = b === 'hunt' ? X.hunt(G, d(6)) : X.mission(G, b, d(6), d(6)); dice = faces([j.d1, j.d2], 'w'); busy = false; show(j.d1 + ' and ' + j.d2 + '. ' + (j.kind === 'bounty' ? 'Capture ' + j.name + ', at ' : j.name + ', ') + j.where + '. ' + H.RANKS[j.rank] + ' rank, ' + cr(j.pay) + ' credits.' + (j.rank > p.rank ? ' That’s above your rank.' : '')); }
async function volley(i, n) {
  const id = run, a = me(), b = G.P[i], v = X.attack(G, i, n); if (!v) return; busy = true; dice = ''; const s = v.s; show(a.name + ' fires ' + (s.guns ? 'the cannon' : pl(n, 'missile') + ' and the cannon') + ' at ' + b.name + '.'); await wait(800); if (id !== run) return; let m = 0;
  if (!s.guns && b.mines) { if (b.human) { $('turn').textContent = b.name + ', drop mines?'; $('say').textContent = pl(n, 'missile') + ' coming in, 3d6 each.' + (s.cover ? ' You’re in cover, so you take half.' : ''); const k = Math.min(n, b.mines); m = +await ask(Array.from({ length: k + 1 }, (_, q) => k - q).map((q, j) => [q, q ? 'Drop ' + pl(q, 'mine') : 'Save them', j ? '' : 'p w'])); if (id !== run) return; } else m = D.guard(v.g, s); }
  D.drop(v.g, s, m); D.land(s, d, a.gun); dice = '<i class="m">Mine</i>'.repeat(s.mined) + s.rolls.map(q => faces(q)).join('<b></b>'); show(s.dmg + ' damage coming.'); await wait(900); if (id !== run) return;
  let go = false; if (b.boosts) { if (b.human) { $('turn').textContent = b.name + ', boost away?'; go = await ask([['1', 'Boost, no damage', 'p w'], ['0', 'Take ' + s.dmg, 'w']]) === '1'; if (id !== run) return; } else go = D.dodge(v.g, s); }
  X.strike(G, v, go); busy = false; show(v.kill ? b.name + ' blows up.' + (v.took.length ? ' ' + a.name + ' takes ' + list(v.took) + '.' : '') : s.boosted ? b.name + ' boosts clear.' : b.name + ' takes ' + s.dmg + '.'); await wait(1100);
}
function next() { if (G.over !== null) { show(); return; } const was = me(); X.end(G); dice = ''; sel = null; const p = me(); B.look(p.c, p.r, 26); $('side').scrollTop = 0; if (p.human) show((was.human && humans() > 1 ? 'Pass the phone to ' + p.name + '. ' : was.human || p === was ? '' : $('say').textContent + ' ') + (p.fight ? 'You’re in the fight.' : X.canRoll(G) ? 'Roll a mission.' : 'Tap a square to fly, or use the button.')); else computer(); }
async function computer() {
  const id = run; busy = false; show(''); await wait(500);
  while (id === run && G.over === null && !me().human) {
    const t = X.think(G), p = me(); if (t.do === 'end') { next(); return; }
    if (t.do === 'fly') show(fly(t.k)); else if (t.do === 'mission') await mission(t.b); else if (t.do === 'drop') { X.drop(G); show(p.name + ' turns it down.'); } else if (t.do === 'buy') { X.buy(G, t.w); show(p.name + ' buys supplies.'); } else if (t.do === 'attack') await volley(t.i, t.n); else await rolls(() => t.do === 'kit' ? X.kit(G, t.k, d) : t.do === 'nuke' ? X.nuke(G, d) : t.do === 'shot' ? X.blast(G, d, t.big) : X.shoot(G, d), t.do === 'roll'); await wait(650);
  }
  if (id === run && G.over !== null) show();
}
async function act(a) {
  const p = me(); if (a === 'end') { next(); return; } if (a === 'go') { show(fly(sel)); return; } if (a === 'auto') { const m = fly(X.best(G, X.way(G))); show(m); B.look(p.c, p.r, 26); return; }
  if (a === 'hunt') { await mission('hunt'); return; } if (a.startsWith('m:')) { await mission(a.slice(2)); return; } if (a === 'drop') { X.drop(G); show('Mission dropped.'); return; } if (a === 'again') { X.drop(G); dice = ''; show('Pick a board and roll once more.'); return; }
  if (a === 'roll') { await rolls(() => X.shoot(G, d), true); return; } if (a === 'shot' || a === 'super') { await rolls(() => X.blast(G, d, a === 'super')); return; } if (a === 'nuke') { await rolls(() => X.nuke(G, d)); return; }
  if (a === 'repair' || a === 'shieldfix') { if (p.fight) await rolls(() => X.kit(G, a, d)); else { X.kit(G, a, d); show(a === 'repair' ? 'Hull repaired.' : 'Shield repaired.'); } return; } if (a.startsWith('hit:')) volley(+a.slice(4), Math.min(p.tubes, p.missiles));
}
let had = START.slice(); $('seats').onchange = e => { const s = e.target; if (s.dataset.pilot === undefined) return; const i = +s.dataset.pilot, all = [...document.querySelectorAll('[data-pilot]')], j = all.findIndex((q, k) => k !== i && q.value === s.value); if (j >= 0) all[j].value = had[i]; had = all.map(q => q.value); all.forEach((q, k) => { q.parentNode.querySelector('img').src = '../markers/' + q.value + '.webp'; }); };
$('start').onclick = () => { const l = [...document.querySelectorAll('[data-seat]')].filter(s => s.value).map(s => ({ i: +s.dataset.seat, h: s.value === 'h', id: document.querySelector('[data-pilot="' + s.dataset.seat + '"]').value })); run++; answer = null; busy = false; dice = ''; sel = null; G = X.game(W, l.map(q => [M.find(m => m.id === q.id).n, q.h])); G.P.forEach((p, i) => { p.seat = l[i].i; p.img = l[i].id; }); $('setup').hidden = true; $('game').hidden = false; B.look(24, 24, 26); $('side').scrollTop = 0; if (me().human) show('Roll a mission.'); else computer(); };
$('new').onclick = () => { run++; answer = null; G = null; B.set({ tokens: [] }); B.whole(); $('game').hidden = true; $('setup').hidden = false; };
$('mine').onclick = () => { if (G) B.look(me().c, me().r, 22); else B.look(24, 24, 22); }; $('whole').onclick = () => B.whole(); $('in').onclick = () => B.zoom(1.4); $('out').onclick = () => B.zoom(1 / 1.4);
B.set({ tokens: [] }); window.PLAY = { get G() { return G; }, get busy() { return busy; }, get ask() { return !!answer; }, B, X };
})();
