(() => {
'use strict';
const R = window.CHASE, D = R.D, H = R.H, S = window.SOLARA, $ = i => document.getElementById(i), W = { map: D.terrain(S.places) }, map = R.terrain(W.map), still = matchMedia('(prefers-reduced-motion: reduce)'), wait = ms => new Promise(k => setTimeout(k, still.matches ? 15 : ms));
const COL = ['#60b8ff', '#ff6058'], NAME = ['Blue', 'Red'], SIDE = ['unity', 'imperium'], pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), d6 = n => crypto.getRandomValues(new Uint32Array(1))[0] % n + 1, V = '?v=1.00';
let G, two = false, busy = false, id = 0, sel = null, glide = null; const pics = {};
const human = i => two || i === 0, who = i => !two && i === 0 ? 'You' : NAME[i], verb = (i, a, b) => who(i) + ' ' + (who(i) === 'You' ? a : b), kind = s => R.MARKS[s.mark].n + ' ' + s.kind;
$('m0').innerHTML = $('m1').innerHTML = ['ship', 'mech'].flatMap(k => R.MARKS.map((m, i) => '<option value="' + k + i + '">' + m.n + ' ' + k + '</option>')).join('');
const B = window.SPACE($('board'), W, S, '../', () => {});
const art = (s, i) => { const f = s.kind === 'mech' ? 'mech-' + SIDE[i] + '-' + (s.mark + 1) : SIDE[i] + '-' + (s.mark === 2 ? 3 : 2); return pics[f] || (pics[f] = Object.assign(new Image(), { onload: () => board(), src: f + '.webp' + V })); };
// ---- the board: inch spaces, firing slices, craft that point the way they face
function paint(cx, X, Y, z) {
  const u = R.me(G), o = R.foe(G), on = G.over === null && !busy && human(G.turn), q = z * 4, at = s => [X(s.c * 4 + 2), Y(s.r * 4 + 2)];
  cx.strokeStyle = 'rgba(150,200,255,.34)'; cx.lineWidth = 1; cx.beginPath(); for (let i = 0; i <= 12; i++) { cx.moveTo(X(i * 4), Y(0)); cx.lineTo(X(i * 4), Y(48)); cx.moveTo(X(0), Y(i * 4)); cx.lineTo(X(48), Y(i * 4)); } cx.stroke();
  cx.fillStyle = 'rgba(255,255,255,.13)'; for (const k of map.cover) { const [c, r] = k.split(',').map(Number); cx.fillRect(X(c * 4), Y(r * 4), q, q); }
  const slice = (s, col, a) => { const [x, y] = at(s), K = R.KIND[s.kind], m = (s.f * 45 - 90) * Math.PI / 180, w = K.arc * Math.PI / 180; cx.beginPath(); cx.moveTo(x, y); cx.arc(x, y, (K.range + .5) * q, m - w, m + w); cx.closePath(); cx.globalAlpha = a; cx.fillStyle = col; cx.fill(); cx.globalAlpha = Math.min(1, a * 4); cx.strokeStyle = col; cx.lineWidth = 1.5; cx.stroke(); cx.globalAlpha = 1; };
  if (on && !G.moved) { const seen = new Set(); for (const p of R.options(G).values()) { const k = R.key(p.c, p.r); if (seen.has(k)) continue; seen.add(k); cx.fillStyle = map.cover.has(k) ? 'rgba(92,240,140,.4)' : 'rgba(95,175,255,.34)'; cx.fillRect(X(p.c * 4) + 1, Y(p.r * 4) + 1, q - 2, q - 2); } }
  const g = sel && { ...u, c: sel.c, r: sel.r, f: sel.f, drift: sel.d }; if (!g) slice(o, COL[1 - G.turn], .1); slice(g || u, COL[G.turn], .22);
  const dr = g || (on || busy ? u : null), path = dr && !glide ? R.drifts(G, dr, o) : []; if (path.length) { let [x, y] = at(dr); cx.setLineDash([6, 5]); cx.strokeStyle = '#ffd440'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(x, y); for (const [c, r] of path) cx.lineTo(...at({ c, r })); cx.stroke(); cx.setLineDash([]); [x, y] = at({ c: path[path.length - 1][0], r: path[path.length - 1][1] }); cx.beginPath(); cx.arc(x, y, q * .2, 0, 7); cx.strokeStyle = '#ffd440'; cx.stroke(); }
  if (G.over === null && R.sees(g || u, o)) { cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(...at(g || u)); cx.lineTo(...at(o)); cx.stroke(); }
  const put = (s, i, a) => { const p = art(s, i), [x, y] = at(glide && i === G.turn && a === 1 ? glide : s), h = q * 1.12; cx.globalAlpha = a * (s.hull <= 0 ? .25 : 1); cx.save(); cx.translate(x, y); cx.beginPath(); cx.arc(0, 0, q * .5, 0, 7); cx.fillStyle = 'rgba(4,10,20,.55)'; cx.fill(); cx.strokeStyle = COL[i]; cx.lineWidth = i === G.turn && G.over === null ? 3.5 : 2; cx.stroke(); cx.rotate(s.f * Math.PI / 4); cx.fillStyle = COL[i]; cx.beginPath(); cx.moveTo(0, -q * .72); cx.lineTo(q * .15, -q * .5); cx.lineTo(-q * .15, -q * .5); cx.fill(); if (s.kind === 'mech') cx.rotate(-s.f * Math.PI / 4); if (p.naturalWidth) { const k = h / Math.max(p.naturalWidth, p.naturalHeight); cx.drawImage(p, -p.naturalWidth * k / 2, -p.naturalHeight * k / 2, p.naturalWidth * k, p.naturalHeight * k); } cx.restore(); cx.globalAlpha = 1; };
  put(o, 1 - G.turn, 1); put(u, G.turn, g ? .4 : 1); if (g) put(g, G.turn, .95);
}
function tap(c, r) {
  if (busy || !human(G.turn) || G.over !== null || G.moved || answer) return; c = Math.floor(c / 4); r = Math.floor(r / 4); const l = faces(c, r); if (!l.length) { sel = null; show(); return; }
  if (sel && sel.c === c && sel.r === r) sel = l[(l.findIndex(p => p.f === sel.f) + 1) % l.length]; else { const o = R.foe(G), u = R.me(G); sel = l.find(p => R.sees({ ...u, ...p }, o)) || l.find(p => p.f === u.f) || l[0]; } show();
}
const faces = (c, r) => [...R.options(G).values()].filter(p => p.c === c && p.r === r).sort((a, b) => a.f - b.f);
function board() {
  if (!G) return; B.set({ under: paint, tap, tokens: [] });
  const life = (n, v, t, c) => '<div class="lf" style="--c:' + c + ';--w:' + v / t * 100 + '%"><span>' + n + '</span><span>' + v + '</span></div>', row = (n, v) => '<p><span>' + n + '</span><span>' + v + '</span></p>';
  $('ships').innerHTML = G.s.map((s, i) => '<div class="sh' + (G.turn === i && G.over === null ? ' on' : '') + '" style="--k:' + COL[i] + '"><b>' + who(i) + '</b><small>' + kind(s) + (map.cover.has(R.key(s.c, s.r)) ? ', in cover' : '') + '</small>' + life('Shield', s.shield, H.LIFE[s.mark].shield, '#2b6cb5') + life('Hull', s.hull, H.LIFE[s.mark].hull, '#a8501f') + row('Cannon', H.words(H.gunDice(s.gun))) + row('Missiles', s.missiles) + row('Mines', s.mines) + row('Boosts', s.boosts) + '</div>').join('');
}
function dice(s) { $('dice').innerHTML = s ? '<i class="m">Mine</i>'.repeat(s.mined || 0) + (s.rolls || []).map(q => q.map(v => '<i>' + v + '</i>').join('')).join('<b></b>') : ''; }
function acts(list) { $('acts').innerHTML = list.map(([k, t, c, off]) => '<button data-a="' + k + '" class="' + (c || '') + '"' + (off ? ' disabled' : '') + '>' + t + '</button>').join(''); }
let answer = null; const ask = list => new Promise(k => { answer = k; acts(list); });
$('acts').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (answer) { const f = answer; answer = null; f(b.dataset.a); } else act(b.dataset.a); };
function show(msg) {
  if (msg !== undefined) $('say').textContent = msg; board(); const u = R.me(G);
  if (G.over !== null) { $('turn').textContent = verb(G.over, 'win', 'wins'); acts([['again', 'Fight again', 'p w']]); return; }
  $('turn').textContent = who(G.turn) === 'You' ? 'Your turn' : NAME[G.turn] + '’s turn'; if (busy || !human(G.turn)) { acts([]); return; }
  const n = Math.min(u.tubes, u.missiles), l = [], can = R.canFire(G);
  if (sel) { l.push(['go', sel.c === u.c && sel.r === u.r ? 'Turn this way' : u.kind === 'mech' ? 'Dash here' : 'Fly here', 'p' + (faces(sel.c, sel.r).length > 1 ? '' : ' w')]); if (faces(sel.c, sel.r).length > 1) l.push(['spin', 'Face another way']); }
  if (!G.acted) {
    if (can && !u.missiles) l.push(['f0', 'Fire the cannon', 'w' + (sel ? '' : ' p')]); else if (can) for (let i = n; i > 0; i--) l.push(['f' + i, 'Fire ' + pl(i, 'missile') + ' and cannon', i === n ? 'w' + (sel ? '' : ' p') : '']);
    if (u.repair && u.hull < H.LIFE[u.mark].hull) l.push(['repair', 'Repair kit, ' + u.repair]); if (u.shieldfix && u.shield < H.LIFE[u.mark].shield) l.push(['shieldfix', 'Shield repair, ' + u.shieldfix]);
  }
  const dr = R.drifts(G, u, R.foe(G)).length; l.push(['end', 'End turn' + (dr ? ', drift ' + pl(dr, 'space') : ''), 'w' + (G.moved && !can ? ' p' : '')]); acts(l);
}
async function slide(from, path, ms) { const run = id; busy = true; let a = from; for (const [c, r] of path) { const t0 = performance.now(), T = still.matches ? 1 : ms; await new Promise(ok => { const f = t => { const k = Math.min(1, Math.max(0, t - t0) / T); glide = { c: a.c + (c - a.c) * k, r: a.r + (r - a.r) * k }; board(); if (run !== id || k === 1) ok(); else requestAnimationFrame(f); }; requestAnimationFrame(f); }); if (run !== id) { glide = null; return false; } a = { c, r }; } glide = null; busy = false; return true; }
async function fly(k) { const u = R.me(G), from = { c: u.c, r: u.r }; if (!R.move(G, k)) return false; sel = null; return u.c === from.c && u.r === from.r ? true : slide(from, [[u.c, u.r]], 420); }
async function volley(n) {
  const run = id, s = R.fire(G, n); if (!s) return; sel = null; busy = true; const a = G.turn, d = 1 - a, b = G.s[d]; dice(null); show(verb(a, 'fire ', 'fires ') + (s.guns ? '' : pl(n, 'missile') + ' and ') + 'the cannon.'); await wait(700); if (run !== id) return;
  let m = 0; if (!s.guns && b.mines) { if (human(d)) { $('turn').textContent = who(d) === 'You' ? 'Drop mines?' : NAME[d] + ', drop mines?'; $('say').textContent = pl(n, 'missile') + ' coming in, 3d6 each.' + (s.cover ? ' You’re in cover, so you take half.' : ''); const k = Math.min(n, b.mines); m = +await ask(Array.from({ length: k + 1 }, (_, i) => k - i).map((i, j) => [i, i ? 'Drop ' + pl(i, 'mine') : 'Save them', j ? '' : 'p'])); if (run !== id) return; } else m = R.guard(G, s); }
  R.drop(G, s, m); R.land(s, d6, G.s[a].gun); dice(s); let msg = (m ? verb(d, 'drop ', 'drops ') + pl(m, 'mine') + '. ' : '') + s.dmg + ' damage coming.'; show(msg); await wait(900); if (run !== id) return;
  let go = false; if (b.boosts) { if (human(d)) { $('turn').textContent = who(d) === 'You' ? 'Boost away?' : NAME[d] + ', boost away?'; go = await ask([['1', 'Boost, no damage', 'p'], ['0', 'Take ' + s.dmg]]) === '1'; if (run !== id) return; } else go = R.dodge(G, s); }
  R.finish(G, s, go); if (s.boosted) msg = verb(d, 'boost', 'boosts') + ' clear. No damage.'; else msg = verb(d, 'lose ', 'loses ') + (s.took.shield + ' shield and ' + s.took.hull + ' hull') + '.' + (G.over !== null ? ' ' + verb(d, 'blow up.', 'blows up.') : ''); busy = false; show(msg);
}
async function next() { const u = R.me(G), from = { c: u.c, r: u.r }, p = R.drifts(G, u, R.foe(G)); sel = null; if (p.length && !await slide(from, p, 260)) return; R.end(G); const t = G.turn; dice(null); show(two ? 'Pass the phone to ' + NAME[t] + '.' : human(t) ? $('say').textContent + ' Your move.' : undefined); if (!human(t)) ai(); }
async function ai() { const run = id; await wait(500); while (run === id && G.over === null && !human(G.turn)) { const x = R.think(G); if (x.do === 'end') { next(); return; } if (x.do === 'move') { const u = R.me(G); if (!await fly(x.k) || run !== id) return; show('Red ' + (u.kind === 'mech' ? 'dashes.' : 'flies.')); } else if (x.do === 'kit') { R.kit(G, x.k); show('Red uses a ' + (x.k === 'repair' ? 'repair kit' : 'shield repair') + '.'); } else await volley(x.n); await wait(500); } }
async function act(a) {
  if (a === 'again') { start(two); return; } if (busy || !human(G.turn)) return; if (a === 'end') { next(); return; } if (a === 'spin') { const l = faces(sel.c, sel.r); sel = l[(l.findIndex(p => p.f === sel.f) + 1) % l.length]; show(); return; }
  if (a === 'go') { if (await fly(sel.k)) show(R.canFire(G) ? 'They’re in your slice. Fire.' : ''); return; } if (a[0] === 'f') { volley(+a.slice(1)); return; } if (R.kit(G, a)) show(a === 'repair' ? 'Hull repaired.' : 'Shield repaired.');
}
function start(t) { id++; two = t; busy = false; answer = null; sel = glide = null; const c = (i, x, r, f) => { const v = $('m' + i).value; return R.craft(NAME[i], v.slice(0, 4), +v[4], x, r, f); }; G = R.game(map, c(0, 2, 5, 2), c(1, 7, 6, 6)); dice(null); show('Tap a blue space. Tap it again to face another way.'); }
document.querySelectorAll('[data-new]').forEach(b => { b.onclick = () => { start(b.dataset.new === 'two'); scrollTo(0, 0); }; }); B.whole(); start(false);
window.PLAY = { B, R, get G() { return G; }, get busy() { return busy; }, get ask() { return !!answer; }, get sel() { return sel; } };
})();
