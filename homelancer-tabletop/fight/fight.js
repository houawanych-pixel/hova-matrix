(() => {
'use strict';
const R = window.RULES, deck = window.SHIP[2], $ = id => document.getElementById(id), cv = $('board'), cx = cv.getContext('2d');
const CRATES = [[22, 10], [23, 10], [24, 13], [23, 13], [21, 8], [25, 15], [31, 8], [32, 15]], VIEW = { c: 18.6, r: 4.6, w: 18.8, h: 14.8 };
const still = matchMedia('(prefers-reduced-motion: reduce)'), wait = ms => new Promise(ok => setTimeout(ok, still.matches ? Math.min(ms, 250) : ms));
const FIG = { core: ['162,25 288,25 308,93 280,200 234,293 208,293 162,200 138,93'], left: ['78,85 108,51 158,65 162,150 122,167 108,235 62,330 8,313 30,235 76,157'], legs: ['134,217 186,207 212,293 200,427 32,427 62,345 98,303'] };
FIG.right = FIG.left.map(p => p.split(' ').map(q => { const [x, y] = q.split(',').map(Number); return (446 - x) + ',' + y; }).join(' '));
FIG.legs.push(FIG.legs[0].split(' ').map(q => { const [x, y] = q.split(',').map(Number); return (446 - x) + ',' + y; }).join(' '));
let G, friend = false, busy = false, gun = 'right', aim = 'core', peek = null, flash = null, runId = 0, mark = 0;
let W = 0, H = 0, dpr = 1, z = 10, ox = 0, oy = 0, raf = 0;
const pic = new Image(), toks = [new Image(), new Image()]; pic.onload = draw; toks.forEach(t => { t.onload = draw; });
pic.src = '../capital-ship/deck3.webp'; toks[0].src = '../markers/hova.webp'; toks[1].src = '../markers/vexa.webp';
const me = () => G.units[G.turn], foe = () => R.other(G, me()), human = u => friend || u.side === 'you';
const mine = () => !busy && !G.over && human(me()), plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');

// ---- board
const fit = () => Math.min(W / VIEW.w, H / VIEW.h), clampV = (v, len, size) => len <= size ? (size - len) / 2 : Math.min(0, Math.max(size - len, v));
function home() { z = fit(); ox = (W - VIEW.w * z) / 2 - VIEW.c * z; oy = (H - VIEW.h * z) / 2 - VIEW.r * z; }
function clamp() { z = Math.min(Math.max(W / 48, H / 24, z), 90); ox = clampV(ox, z * 48, W); oy = clampV(oy, z * 24, H); }
function draw() { if (!raf) raf = requestAnimationFrame(paint); }
function resize() { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; W = r.width; H = r.height; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); home(); draw(); }
const COL = { clear: '#5cf08c', cover: '#ffd440', blocked: '#ff5a54' }, WORD = { clear: 'Clear shot', cover: 'In cover, half damage', blocked: 'Blocked' };
function rope(s, thick) {
  const e = s.state === 'blocked' && s.wall ? s.wall : s.to, x0 = ox + s.from[0] * z, y0 = oy + s.from[1] * z, x1 = ox + e[0] * z, y1 = oy + e[1] * z;
  cx.lineCap = 'round'; cx.strokeStyle = 'rgba(0,0,0,.75)'; cx.lineWidth = thick + 4; cx.beginPath(); cx.moveTo(x0, y0); cx.lineTo(x1, y1); cx.stroke();
  cx.strokeStyle = COL[s.state]; cx.lineWidth = thick; cx.stroke(); cx.fillStyle = COL[s.state]; cx.beginPath(); cx.arc(x0, y0, thick + 2, 0, 7); cx.fill();
  if (s.state === 'blocked') { const q = 8; cx.lineWidth = 7; cx.strokeStyle = '#000'; for (const w of [7, 3.5]) { cx.lineWidth = w; cx.strokeStyle = w > 5 ? '#000' : '#fff'; cx.beginPath(); cx.moveTo(x1 - q, y1 - q); cx.lineTo(x1 + q, y1 + q); cx.moveTo(x1 + q, y1 - q); cx.lineTo(x1 - q, y1 + q); cx.stroke(); } }
  else { cx.beginPath(); cx.arc(x1, y1, thick + 2, 0, 7); cx.fill(); }
}
function paint() {
  raf = 0; if (!G) return; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#06080e'; cx.fillRect(0, 0, W, H); cx.imageSmoothingQuality = 'high';
  if (pic.complete && pic.naturalWidth) cx.drawImage(pic, ox, oy, z * 48, z * 24);
  for (const e of G.open) { const [a, b, c, d] = e.split(',').map(Number); if (a > c || b > d) continue; cx.strokeStyle = '#5cf08c'; cx.lineWidth = Math.max(3, z * .16); cx.beginPath(); if (a !== c) { cx.moveTo(ox + c * z, oy + (b + .16) * z); cx.lineTo(ox + c * z, oy + (b + .84) * z); } else { cx.moveTo(ox + (a + .16) * z, oy + d * z); cx.lineTo(ox + (a + .84) * z, oy + d * z); } cx.stroke(); }
  for (const k of G.crates) { const [c, r] = k.split(',').map(Number), x = ox + (c + .08) * z, y = oy + (r + .08) * z, s = z * .84; cx.fillStyle = '#8a6a34'; cx.fillRect(x, y, s, s); cx.strokeStyle = '#e8c98a'; cx.lineWidth = Math.max(1, z * .06); cx.strokeRect(x, y, s, s); cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x + s, y + s); cx.moveTo(x + s, y); cx.lineTo(x, y + s); cx.stroke(); }
  const u = me(), f = foe(), at = peek || u;
  if (mine() && u.acts > 0) { cx.fillStyle = 'rgba(95,215,255,.26)'; for (const [k, n] of R.reach(G, u)) if (n.d) { const [c, r] = k.split(',').map(Number); cx.fillRect(ox + (c + .12) * z, oy + (r + .12) * z, z * .76, z * .76); } }
  if (mine()) {                                                         // the chosen gun's reach and side
    const d = R.DIRS[u.f], a = Math.atan2(d[1], d[0]), [lo, hi] = gun === 'core' ? [-.393, .393] : gun === 'right' ? [0, Math.PI / 2] : [-Math.PI / 2, 0], x = ox + (at.c + .5) * z, y = oy + (at.r + .5) * z;
    cx.beginPath(); cx.moveTo(x, y); cx.arc(x, y, R.GUNS[u.mark][gun].range * z, a + lo, a + hi); cx.closePath(); cx.fillStyle = 'rgba(255,255,255,.1)'; cx.fill(); cx.strokeStyle = 'rgba(255,255,255,.4)'; cx.lineWidth = 1; cx.stroke();
  }
  if (peek) { cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.strokeRect(ox + peek.c * z, oy + peek.r * z, z, z); }
  if (!G.over) rope(flash || R.string(G, { ...u, c: at.c, r: at.r }, f), flash ? 6 : 3.5);
  for (const v of [...G.units].sort((a, b) => a.r - b.r)) {
    const x = ox + (v.c + .5) * z, y = oy + (v.r + .5) * z, s = Math.max(z * 2.1, 34), i = v.side === 'you' ? 0 : 1, c = i ? '#ff6058' : '#60b8ff';
    const d = R.DIRS[v.f], n = Math.hypot(d[0], d[1]), px = d[0] / n, py = d[1] / n, q = z * .5;
    cx.fillStyle = '#fff'; cx.strokeStyle = '#000'; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(x + px * q * 2.1, y + py * q * 2.1); cx.lineTo(x + px * q * .9 - py * q * .7, y + py * q * .9 + px * q * .7); cx.lineTo(x + px * q * .9 + py * q * .7, y + py * q * .9 - px * q * .7); cx.closePath(); cx.stroke(); cx.fill();
    cx.strokeStyle = c; cx.lineWidth = 2.5; cx.strokeRect(ox + v.c * z + 1, oy + v.r * z + 1, z - 2, z - 2);
    if (toks[i].complete && toks[i].naturalWidth) { cx.globalAlpha = v.hp.core > 0 ? 1 : .35; cx.drawImage(toks[i], x - s / 2, y - s, s, s); cx.globalAlpha = 1; }
  }
}
// ---- the panel
function fig(u, id, canAim) {
  const you = u.side === 'you', k = Object.keys(R.PARTS);
  const col = p => { const v = u.hp[p] / R.LIFE[u.mark][p]; return v <= 0 ? 'rgba(0,0,0,.78)' : v < .34 ? 'rgba(255,60,52,.5)' : v < .67 ? 'rgba(255,212,64,.32)' : v < 1 ? 'rgba(92,240,140,.14)' : 'transparent'; };
  $(id).innerHTML = '<h4>' + u.name + '</h4><p class="sh">Shield ' + u.shield + ' of ' + R.SHIELD[u.mark] + '</p><svg viewBox="0 0 446 432" aria-hidden="true"><image href="' + (you ? 'mech-you.webp' : 'mech-imperium.webp') + '" width="446" height="432"/>' +
    k.map(p => FIG[p].map(q => '<polygon points="' + q + '" fill="' + col(p) + '" stroke="' + (canAim && p === aim ? '#fff' : 'transparent') + '" stroke-width="5"' + (canAim ? ' data-part="' + p + '"' : '') + '/>').join('')).join('') + '</svg><div class="parts">' +
    k.map(p => { const v = u.hp[p], w = v / R.LIFE[u.mark][p], cls = v <= 0 ? 'out' : w < .34 ? 'bad' : w < .67 ? 'low' : '', t = '<span>' + R.PARTS[p] + '</span><span>' + v + '</span><i style="width:' + w * 100 + '%"></i>'; return canAim ? '<button class="' + cls + '" data-part="' + p + '" aria-pressed="' + (p === aim) + '"' + (v <= 0 ? ' disabled' : '') + '>' + t + '</button>' : '<div class="' + cls + '">' + t + '</div>'; }).join('') + '</div>';
}
const dice = s => R.words(s.dice) + (s.half ? ', half for cover' : '');
const rolled = h => 'rolled ' + h.rolled.join(' + ') + (h.half ? ', half is ' : ' = ') + h.total;
const effect = s => [s.shield ? s.shield + ' off the shield' : '', s.hull ? s.hull + ' damage' : ''].filter(Boolean).join(', ');
function panel(msg) {
  if (msg !== undefined) $('say').textContent = msg;
  const u = me(), f = foe(), ok = mine(), can = ok && !peek; if (f.hp[aim] <= 0) aim = 'core';
  $('turn').textContent = G.over ? G.units.find(v => v.side === G.over).name + (friend ? ' wins' : G.over === 'you' ? ' win' : ' wins') : u.side === 'you' && !friend ? 'Your turn, ' + plural(u.acts, 'action') + ' left' : u.name + ', ' + plural(u.acts, 'action') + ' left';
  [...$('spin').children].forEach(b => { b.disabled = !ok || u.acts < 1; });
  $('guns').innerHTML = ['left', 'core', 'right'].map(g => { const s = R.shot(G, peek ? { ...u, c: peek.c, r: peek.r } : u, f, g); return '<button data-gun="' + g + '" aria-pressed="' + (g === gun) + '"' + (ok ? '' : ' disabled') + '><span>' + R.GUNS[u.mark][g].name + '</span><small>' + (s.ok ? dice(s) : s.why) + '</small></button>'; }).join('');
  const s = R.shot(G, u, f, gun); $('fire').disabled = !can || !s.ok || !u.primed || u.acts < 1;
  $('fire').textContent = peek ? 'Move here first' : !ok ? 'Fire' : u.acts < 1 ? 'No actions left' : !s.ok ? s.why : !u.primed ? 'Move or turn before you shoot' : 'Fire at the ' + R.PARTS[aim].toLowerCase();
  if (peek && ok) { $('fire').disabled = false; $('fire').textContent = 'Move here, ' + peek.d + ' of ' + R.stride(u) + ' squares'; }
  if (G.over) { $('fire').disabled = false; $('fire').textContent = 'Fight again'; }
  $('end').disabled = !ok; $('end').textContent = u.acts ? 'End turn, save ' + plural(u.acts, 'action') : 'End turn';
  $('aimh').textContent = ok ? 'Pick the part to hit' : 'Damage'; fig(G.units[0], 'figA', ok && G.turn === 1); fig(G.units[1], 'figB', ok && G.turn === 0);
  const t = R.string(G, peek ? { ...u, c: peek.c, r: peek.r } : u, f), n = Math.round(t.dist);
  $('string').textContent = G.over ? '' : 'String: ' + (t.state === 'blocked' ? 'a wall or closed door is in the way' : WORD[t.state].toLowerCase()) + ', ' + plural(n, 'square') + (peek ? ' from there' : '');
  draw();
}
async function walk(u, k) {
  busy = true; peek = null; const c0 = u.c, r0 = u.r, p = R.move(G, u, k), id = runId; if (!p) { busy = false; return; }
  const end = [u.c, u.r]; [u.c, u.r] = [c0, r0];
  for (const q of p) { if (id !== runId) return; [u.c, u.r] = q; draw(); await wait(70); }
  [u.c, u.r] = end; busy = false;
}
function ask(html) {                                                    // the defender answers a shot
  return new Promise(ok => { const b = $('react'); b.innerHTML = html; b.hidden = false; $('play').hidden = true; $('side').scrollTop = 0; b.onclick = e => { const x = e.target.closest('button'); if (!x) return; b.hidden = true; $('play').hidden = false; ok(x.dataset); }; });
}
async function volley(a, b, g, part) {
  const id = runId, s = R.shot(G, a, b, g); if (!s.ok) return; busy = true; a.acts--; a.primed = false; flash = s.s; panel(a.name + (a.side === 'you' && !friend ? ' fire the ' : ' fires the ') + R.GUNS[a.mark][g].name + '.'); await wait(650); if (id !== runId) return;
  let ans = { do: 'take' };
  if (b.charges > 0) {
    if (human(b)) {
      const back = R.guns(G, b, a), d = await ask('<p><b>' + (friend ? b.name + ': ' : '') + a.name + (a.side === 'you' && !friend ? ' are' : ' is') + ' firing the ' + R.GUNS[a.mark][g].name + ' at your ' + R.PARTS[part].toLowerCase() + '.</b> It rolls ' + dice(s) + '. You saved ' + plural(b.charges, 'action') + '.</p>' + (b.boosts > 0 ? '<button data-do="boost">Boost away, no damage (' + b.boosts + ' left)</button>' : '') + back.map(w => '<button data-do="fire" data-g="' + w.g + '">Shoot back first: ' + R.GUNS[b.mark][w.g].name + ', ' + dice(w) + '</button>').join('') + '<button data-do="take">Take the hit</button>');
      if (id !== runId) return; ans = { do: d.do, g: d.g, part: a.hp[g] > 0 ? g : 'core' };
    } else ans = R.answer(G, b, a, s);
  }
  const Y = v => v.side === 'you' && !friend, his = v => Y(v) ? 'your ' : v.name + '’s '; let m = '';
  if (ans.do === 'boost') { b.charges--; b.boosts--; m = b.name + (Y(b) ? ' boost' : ' boosts') + ' away. No damage.'; }
  else {
    if (ans.do === 'fire') { b.charges--; const h = R.hurt(G, b, a, ans.g, ans.part); if (h) { m = b.name + (Y(b) ? ' shoot' : ' shoots') + ' back first, ' + rolled(h) + ': ' + effect(h) + (h.broke ? ', ' + R.PARTS[h.part].toLowerCase() + ' destroyed' : '') + '. '; flash = R.string(G, b, a); panel(m); await wait(900); if (id !== runId) return; } }
    if (!G.over) { const h = R.hurt(G, a, b, g, part); m += h ? (Y(a) ? 'You ' : a.name + ' ') + rolled(h) + (h.hull ? ' on ' + his(b) + R.PARTS[part].toLowerCase() : '') + ': ' + effect(h) + '.' + (h.broke ? ' ' + R.PARTS[part] + ' destroyed!' : '') : 'That gun is gone, so the shot is lost.'; }
  }
  flash = null; busy = false; panel(m); await wait(human(a) ? 0 : 1100);
}
async function computer() {
  const id = runId; await wait(700);
  while (id === runId && !G.over && !human(me())) {
    const u = me(), t = R.think(G);
    if (t.do === 'end') { next(); return; }
    if (t.do === 'move') { await walk(u, t.k); if (id === runId) panel(u.name + ' moves.'); }
    else if (t.do === 'turn') { R.turn(u, t.by); panel(u.name + ' turns.'); }
    else await volley(u, foe(), t.g, t.part);
    await wait(600);
  }
}
function next() { const saved = me().acts, was = me().name; R.end(G); peek = null; const u = me(); aim = 'core'; panel(was + ' saved ' + plural(saved, 'action') + '. ' + (human(u) ? (friend ? 'Pass the phone to ' + u.name + '.' : 'Tap a blue square to move, or turn.') : '')); if (!human(u)) computer(); }
function fresh(two) {
  runId++; friend = two; busy = false; flash = peek = null; gun = 'right'; aim = 'core'; $('react').hidden = true; $('play').hidden = false;
  G = R.game(deck, CRATES); G.units = [R.unit('you', two ? 'Unity' : 'You', 21, 15, 0, mark), R.unit('foe', 'Imperium', 25, 7, 4, mark)]; R.begin(G, 0); $('side').scrollTop = 0; panel('Tap a blue square to move, or turn. Then shoot.');
}
$('spin').onclick = e => { const b = e.target.closest('button'); if (b && mine()) { peek = null; R.turn(me(), +b.dataset.by); panel('You turned.'); } };
$('guns').onclick = e => { const b = e.target.closest('button'); if (b && mine()) { gun = b.dataset.gun; panel(); } };
$('fire').onclick = async () => { if (G.over) { fresh(friend); return; } if (!mine()) return; if (peek) { const k = peek.c + ',' + peek.r, u = me(); await walk(u, k); panel('Moved. Now you can shoot.'); } else await volley(me(), foe(), gun, aim); };
$('end').onclick = () => { if (mine()) next(); };
for (const id of ['figA', 'figB']) $(id).onclick = e => { const p = e.target.closest('[data-part]'); if (p && mine() && foe().hp[p.dataset.part] > 0) { aim = p.dataset.part; panel(); } };
document.querySelectorAll('[data-new]').forEach(b => { b.onclick = () => fresh(b.dataset.new === 'friend'); });
const marks = () => document.querySelectorAll('[data-mark]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.mark === mark));
document.querySelectorAll('[data-mark]').forEach(b => { b.onclick = () => { mark = +b.dataset.mark; marks(); fresh(friend); }; }); marks();
// ---- touch: tap a blue square to test the string from there, tap it again to go
const pts = new Map(); let moved = 0, pinch = 1; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
const zoomAt = (f, x, y) => { const a = (x - ox) / z, b = (y - oy) / z; z *= f; clamp(); ox = x - a * z; oy = y - b * z; clamp(); draw(); };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, at(e)); if (pts.size === 1) moved = 0; else { moved = 99; pinch = gap(); } });
cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; const p = at(e); pts.set(e.pointerId, p); if (pts.size === 1) { moved += Math.hypot(p[0] - q[0], p[1] - q[1]); if (moved > 7) { ox += p[0] - q[0]; oy += p[1] - q[1]; clamp(); draw(); } } else { const [a, b] = [...pts.values()], g = gap(); zoomAt(g / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = g; } });
const up = async e => {
  if (!pts.delete(e.pointerId) || pts.size || e.type !== 'pointerup' || moved > 7 || !mine()) return;
  const [x, y] = at(e), c = Math.floor((x - ox) / z), r = Math.floor((y - oy) / z), u = me(), n = R.reach(G, u).get(c + ',' + r);
  if (!n || !n.d || u.acts < 1) { peek = null; panel(); return; }
  if (peek && peek.c === c && peek.r === r) { await walk(u, c + ',' + r); panel('Moved. Now you can shoot.'); return; }
  peek = { c, r, d: n.d }; panel('This is the string from there. Tap the square again to move.');
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0016), ...at(e)); }, { passive: false });
new ResizeObserver(resize).observe(cv); fresh(false); resize();
window.FIGHT = { get G() { return G; }, get busy() { return busy; }, square: (c, r) => { const b = cv.getBoundingClientRect(); return [b.left + ox + (c + .5) * z, b.top + oy + (r + .5) * z]; } };
})();
