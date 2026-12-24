(() => {
'use strict';
const S = window.SHIP, $ = id => document.getElementById(id), cv = $('board'), cx = cv.getContext('2d');
const COLS = 48, ROWS = 24, LEVEL = { Y: 1, O: 2, R: 3 }, KEYN = { Y: 'yellow', O: 'orange', R: 'red' };
const still = matchMedia('(prefers-reduced-motion: reduce)');
for (const d of S) {                                                    // doors by the two squares they join
  d.open = new Set(); for (const [a, b, c, e] of d.doors) { d.open.add([a, b, c, e].join()); d.open.add([c, e, a, b].join()); }
}
const start = { k: 2, c: 41, r: 12 };
let deck = 2, me = { ...start }, held = new Set(), shown = null, walkT = 0;
let W = 0, H = 0, dpr = 1, z = 8, ox = 0, oy = 0, raf = 0, anim = 0;
const pics = S.map(() => ({})), tok = new Image(); tok.onload = () => draw(); tok.src = 'token.webp';
function pic(k) {
  const p = pics[k];
  if (!p.s) { p.s = new Image(); p.s.onload = () => { draw(); if (!p.b) { p.b = new Image(); p.b.onload = draw; p.b.src = 'deck' + (k + 1) + '.webp'; } }; p.s.src = 'deck' + (k + 1) + '-s.webp'; }
  return p.b && p.b.complete && p.b.naturalWidth && z * dpr > 30 ? p.b : p.s;
}
const room = (k, c, r) => (S[k].grid[r] || [])[c] ?? -1, info = (k, i) => S[k].rooms[i];
const best = () => Math.max(0, ...[...held].map(k => LEVEL[k]));
function lockOf(k, a, b) { const i = info(k, a)[2], j = info(k, b)[2]; return i || j; }
function path(to, level) {                                              // shortest walk on this deck, through doors only
  const k = me.k, seen = new Map([[me.c + ',' + me.r, null]]), q = [[me.c, me.r]];
  while (q.length) {
    const [c, r] = q.shift();
    if (c === to[0] && r === to[1]) { const p = []; let n = c + ',' + r; while (n) { p.unshift(n.split(',').map(Number)); n = seen.get(n); } return p; }
    for (const [x, y] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]]) {
      const b = room(k, x, y), a = room(k, c, r), n = x + ',' + y;
      if (b < 0 || seen.has(n)) continue;
      if (a !== b) { if (!S[k].open.has([c, r, x, y].join())) continue; const l = lockOf(k, a, b); if (l && LEVEL[l] > level) continue; }
      seen.set(n, c + ',' + r); q.push([x, y]);
    }
  }
  return null;
}
// ---- view
const maxZ = () => Math.max(64, fitZ() * 3), fitZ = () => Math.min(W / COLS, H / ROWS);
function clamp() {
  z = Math.min(maxZ(), Math.max(fitZ(), z)); const w = z * COLS, h = z * ROWS;
  ox = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, ox)); oy = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, oy));
}
const draw = () => { if (!raf) raf = requestAnimationFrame(paint); };
function paint() {
  raf = 0; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#06080e'; cx.fillRect(0, 0, W, H); cx.imageSmoothingQuality = 'high';
  const p = pic(deck); if (p.complete && p.naturalWidth) cx.drawImage(p, ox, oy, z * COLS, z * ROWS);
  if (me.k !== deck) return;
  const x = ox + (me.c + .5) * z, y = oy + (me.r + .5) * z, s = Math.max(z * 4, 38);   // the token is one inch: four squares wide
  cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.strokeRect(x - z / 2, y - z / 2, z, z);
  if (tok.complete && tok.naturalWidth) cx.drawImage(tok, x - s / 2, y - s * 1.15, s, s * 1.15);
}
function resize() {
  const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; const first = !W;
  W = r.width; H = r.height; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  if (first) { z = Math.max(H / ROWS, fitZ(), 15); ox = W / 2 - (me.c + .5) * z; oy = H / 2 - (me.r - 1) * z; } clamp(); draw();
}
function glide(nz, bx, by) {
  cancelAnimationFrame(anim); nz = Math.min(maxZ(), Math.max(fitZ(), nz));
  const z0 = z, x0 = (W / 2 - ox) / z, y0 = (H / 2 - oy) / z, t0 = performance.now(), d = still.matches ? 0 : 380;
  const step = t => { const k = d ? Math.max(0, Math.min(1, (t - t0) / d)) : 1, e = 1 - (1 - k) ** 3; z = z0 * (nz / z0) ** e; ox = W / 2 - (x0 + (bx - x0) * e) * z; oy = H / 2 - (y0 + (by - y0) * e) * z; clamp(); draw(); if (k < 1) anim = requestAnimationFrame(step); };
  step(t0);
}
function zoomAt(f, x, y) { cancelAnimationFrame(anim); const nz = Math.min(maxZ(), Math.max(fitZ(), z * f)), a = (x - ox) / z, b = (y - oy) / z; z = nz; ox = x - a * z; oy = y - b * z; clamp(); draw(); }
const find = () => { deck = me.k; bar(); glide(Math.max(z, H / ROWS * 1.35, 18), me.c + .5, me.r - 1); };
// ---- words
function bar() { [...$('decks').children].forEach((b, i) => b.setAttribute('aria-pressed', i === deck)); draw(); }
function tell(msg) {
  const i = room(me.k, me.c, me.r), n = info(me.k, i);
  $('deckname').textContent = S[me.k].name; $('room').textContent = n[0];
  $('say').textContent = msg || '';
  $('lift').innerHTML = n[1] === 'L' ? S.map((d, k) => k === me.k ? '' : '<button data-ride="' + k + '">Ride to ' + d.name + '</button>').join('') : '';
}
function go(c, r) {
  if (me.k !== deck) { tell('Your token is on ' + S[me.k].name + '. Ride a lift to change decks.'); return; }
  const i = room(deck, c, r); if (i < 0) return;
  clearInterval(walkT);
  const p = path([c, r], best());
  if (!p) {
    let need = ''; for (const k of 'YOR') if (LEVEL[k] > best() && path([c, r], LEVEL[k])) { need = k; break; }
    tell(need ? info(deck, i)[0] + ' is locked. You need the ' + KEYN[need] + ' key card.' : 'You can’t walk there from here on this deck. Try a lift.'); return;
  }
  const n = p.length - 1, was = room(me.k, me.c, me.r);
  const done = () => {
    const a = info(deck, i); me.c = c; me.r = r; draw();
    tell(!n ? '' : 'You moved ' + n + (n === 1 ? ' square.' : ' squares.') + (a[1] === 'R' && i !== was ? ' New room: draw from the search pile.' : ''));
  };
  if (!n || still.matches) { done(); return; }
  let s = 0; const every = Math.max(16, Math.min(70, 900 / n));
  walkT = setInterval(() => { s++; me.c = p[s][0]; me.r = p[s][1]; draw(); if (s === n) { clearInterval(walkT); done(); } }, every);
}
// ---- touch
const pts = new Map(); let moved = 0, pinch = 1;
const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
cv.addEventListener('pointerdown', e => { cancelAnimationFrame(anim); cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, at(e)); if (pts.size === 1) moved = 0; else { moved = 99; pinch = gap(); } });
cv.addEventListener('pointermove', e => {
  const q = pts.get(e.pointerId); if (!q) return; const p = at(e);
  if (pts.size === 1) { moved += Math.hypot(p[0] - q[0], p[1] - q[1]); if (moved > 7) { ox += p[0] - q[0]; oy += p[1] - q[1]; clamp(); draw(); } pts.set(e.pointerId, p); }
  else { const [a0, b0] = [...pts.values()], m0 = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2]; pts.set(e.pointerId, p); const [a, b] = [...pts.values()], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = gap(); ox += m[0] - m0[0]; oy += m[1] - m0[1]; zoomAt(g / pinch, m[0], m[1]); pinch = g; }
});
const up = e => { if (pts.delete(e.pointerId) && !pts.size && e.type === 'pointerup' && moved <= 7) { const [x, y] = at(e); go(Math.floor((x - ox) / z), Math.floor((y - oy) / z)); } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? .03 : .0016)), ...at(e)); }, { passive: false });
cv.addEventListener('keydown', e => {                                   // arrow keys walk one square
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); if (me.k !== deck) find();
  const x = me.c + d[0], y = me.r + d[1], p = room(me.k, x, y) >= 0 && path([x, y], 3); if (p && p.length === 2) go(x, y);
});
$('in').onclick = () => glide(z * 1.6, (W / 2 - ox) / z, (H / 2 - oy) / z); $('out').onclick = () => glide(z / 1.6, (W / 2 - ox) / z, (H / 2 - oy) / z);
$('fit').onclick = () => glide(fitZ(), COLS / 2, ROWS / 2); $('you').onclick = find;
$('decks').innerHTML = S.map((d, k) => '<button data-d="' + k + '" aria-pressed="false">' + d.name.replace(' Deck', '') + '</button>').join('');
$('decks').onclick = e => { const b = e.target.closest('button'); if (b) { deck = +b.dataset.d; bar(); } };
$('keys').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k, on = !held.has(k); on ? held.add(k) : held.delete(k); b.setAttribute('aria-pressed', on); };
$('lift').onclick = e => { const b = e.target.closest('button'); if (!b) return; me.k = +b.dataset.ride; deck = me.k; bar(); tell('You rode the lift.'); };
new ResizeObserver(resize).observe(cv); resize(); bar(); tell('You start here.');
})();
