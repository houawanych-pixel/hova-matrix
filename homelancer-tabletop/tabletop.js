(() => {
'use strict';
const S = window.SOLARA, $ = id => document.getElementById(id);
const cv = $('board'), cx = cv.getContext('2d'), side = $('side'), listEl = $('list'), cardEl = $('card');
const by = Object.fromEntries(S.places.map(p => [p.id, p]));
S.places.forEach(p => { p.bx = p.x - 1; p.by = p.y - 1; });          // board squares from the corner, 0 to 10
const L = 'ABCDEFGHIJ', still = matchMedia('(prefers-reduced-motion: reduce)');
const square = p => L[Math.floor(p.bx)] + (Math.floor(p.by) + 1);
const boardCard = p => Math.floor(p.by / 5) * 3 + Math.min(2, Math.floor(p.bx / (10 / 3))) + 1;

const R = 18;                                                          // the A-J and 1-10 rulers along the top and left
let W = 0, H = 0, dpr = 1, z = 40, ox = 0, oy = 0, fitZ = 40, sel = null, cuts = false, raf = 0, anim = 0;
const small = new Image(), big = new Image();
small.onload = () => { draw(); big.src = 'art/solara-3600.webp'; };
big.onload = () => { (big.decode ? big.decode() : Promise.resolve()).catch(() => {}).then(() => { bigReady = true; draw(); }); };
let bigReady = false;
small.src = 'art/solara-1440.webp';

const maxZ = () => Math.max(330, fitZ * 4);
function clamp() {
  z = Math.min(maxZ(), Math.max(fitZ, z));
  const b = z * 10;
  ox = b <= W - R ? R + (W - R - b) / 2 : Math.min(R, Math.max(W - b, ox));
  oy = b <= H - R ? R + (H - R - b) / 2 : Math.min(R, Math.max(H - b, oy));
}
function resize() {
  const r = cv.getBoundingClientRect(), wasFit = z <= fitZ * 1.01, mx = (W / 2 - ox) / z, my = (H / 2 - oy) / z;
  if (!r.width || !r.height) return;
  const first = !W;
  W = r.width; H = r.height; dpr = Math.min(3, devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  fitZ = (Math.min(W, H) - R) / 10;
  if (first || wasFit) z = fitZ; else { ox = W / 2 - mx * z; oy = H / 2 - my * z; }
  clamp(); draw();
}
function draw() { if (!raf) raf = requestAnimationFrame(paint); }

function text(s, x, y, px, col, font) {
  cx.font = (font === 'HL' ? '600 ' : '700 ') + px + 'px ' + font + ', sans-serif';
  cx.lineJoin = 'round'; cx.lineWidth = Math.max(3, px * .3); cx.strokeStyle = 'rgba(0,4,12,.88)';
  cx.strokeText(s, x, y); cx.fillStyle = col; cx.fillText(s, x, y);
}
function paint() {
  raf = 0;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cx.fillStyle = '#040814'; cx.fillRect(0, 0, W, H);
  const b = z * 10, X = v => ox + v * z, Y = v => oy + v * z;
  const img = bigReady && b * dpr > 1500 ? big : small;
  cx.imageSmoothingQuality = 'high';
  if (img.complete && img.naturalWidth) cx.drawImage(img, ox, oy, b, b);
  // trade lanes, drawn live so they read at any zoom; a chosen place lights its own
  for (const [a, c] of S.lanes) {
    const p = by[a], q = by[c], on = sel && (a === sel.id || c === sel.id);
    if (!on && z > 95) continue;                                       // close in, the printed lanes read by themselves
    cx.strokeStyle = on ? '#fff' : 'rgba(120,230,255,.8)'; cx.lineWidth = on ? 2.5 : 1.3; cx.setLineDash(on ? [] : [6, 4]);
    const dx = q.bx - p.bx, dy = q.by - p.by, l = Math.hypot(dx, dy), pa = Math.min(p.r * .85, l / 3) / l, qa = Math.min(q.r * .85, l / 3) / l;
    cx.beginPath(); cx.moveTo(X(p.bx + dx * pa), Y(p.by + dy * pa)); cx.lineTo(X(q.bx - dx * qa), Y(q.by - dy * qa)); cx.stroke();
  }
  cx.setLineDash([]);
  for (const p of S.places) if (p.g === 3) {
    const r = Math.max(5, z * .05), x = X(p.bx), y = Y(p.by);
    cx.beginPath(); cx.moveTo(x, y - r); cx.lineTo(x + r, y); cx.lineTo(x, y + r); cx.lineTo(x - r, y); cx.closePath();
    cx.fillStyle = '#08192d'; cx.fill(); cx.strokeStyle = '#78e6ff'; cx.lineWidth = 1.5; cx.stroke();
  }
  if (cuts) {
    cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.beginPath();
    for (const v of [10 / 3, 20 / 3]) { cx.moveTo(X(v), Y(0)); cx.lineTo(X(v), Y(10)); }
    cx.moveTo(X(0), Y(5)); cx.lineTo(X(10), Y(5)); cx.stroke();
  }
  cx.textBaseline = 'middle';
  const taken = [];
  taken.push([X(4.45), Y(.2), X(5.55), Y(.58)]);                       // the printed title
  for (const p of S.places) if (p.g < 3) taken.push([X(p.bx - p.r * .8), Y(p.by - p.r * .8), X(p.bx + p.r * .8), Y(p.by + p.r * .8), p.id]);
  if (sel) {
    const r = Math.max(13, sel.r * z + 5);
    cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(X(sel.bx), Y(sel.by), r, 0, 7); cx.stroke();
  }
  // names: most important first, each in the first free spot round its place
  const order = S.places.slice().sort((p, q) => (q === sel) - (p === sel) || p.p - q.p);
  const px = Math.min(17, Math.max(11.5, z * .1)), sub = z > 105;
  for (const p of order) {
    if (z < 60 && p.p > 3 && p !== sel) continue;                       // whole board on a phone: the main places only
    const x = X(p.bx), y = Y(p.by), r = p === sel ? Math.max(13, p.r * z + 5) : p.r * z;
    const m = p.g === 4 ? r * .6 : 0;                                   // no name for a place that is out of sight
    if (x < R - m || x > W + m || y < R - m || y > H + m) continue;
    cx.font = '700 ' + px + 'px HLD, sans-serif';
    const name = p.n.toUpperCase(); let w = cx.measureText(name).width, h = px * 1.15;
    if (sub) { cx.font = '600 ' + px * .74 + 'px HL, sans-serif'; w = Math.max(w, cx.measureText(p.k).width); h += px; }
    const g = Math.max(r, 7) + 4, spots = p.g === 4
      ? [[x - w / 2, y - h / 2], [x - w / 2, y + r * .3], [x - w / 2, y - r * .3 - h], [x - w / 2, y + r + 3], [x - w / 2, y - r - h - 3]]
      : [[x + g, y - h / 2], [x - w / 2, y + g], [x - g - w, y - h / 2], [x - w / 2, y - g - h], [x + g * .7, y + g * .5], [x - w - g * .7, y + g * .5], [x + g * .7, y - g * .5 - h], [x - w - g * .7, y - g * .5 - h]];
    for (const [sx, sy] of spots) {
      const bx = [sx - 2, sy - 1, sx + w + 2, sy + h + 1];
      if (bx[0] < ox || bx[2] > ox + b || bx[1] < oy || bx[3] > oy + b) continue;
      if (bx[0] < R || bx[2] > W - 2 || bx[1] < R || bx[3] > H - 2) continue;
      if (taken.some(t => t[4] !== p.id && bx[0] < t[2] && t[0] < bx[2] && bx[1] < t[3] && t[1] < bx[3])) continue;
      taken.push(bx); cx.textAlign = 'left';
      if (sub) { text(name, sx, sy + px * .55, px, '#f0faff', 'HLD'); text(p.k, sx, sy + px * 1.6, px * .74, p.c, 'HL'); }
      else text(name, sx, sy + h / 2, px, p === sel ? '#fff' : '#e8f5fc', 'HLD');
      break;
    }
  }
  // rulers: the board's squares, always in sight
  cx.textAlign = 'center'; cx.fillStyle = '#081527'; cx.fillRect(0, 0, W, R); cx.fillRect(0, 0, R, H);
  cx.fillStyle = '#82d7ff'; cx.font = '600 12px HL, sans-serif';
  for (let i = 0; i < 10; i++) {
    const x = X(i + .5), y = Y(i + .5);
    if (x > R + 5) cx.fillText(L[i], x, R / 2 + 1);
    if (y > R + 5) cx.fillText(String(i + 1), R / 2, y);
  }
  cx.strokeStyle = '#1d3a57'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, R - .5); cx.lineTo(W, R - .5); cx.moveTo(R - .5, 0); cx.lineTo(R - .5, H); cx.stroke();
  if (cuts) for (let i = 0; i < 6; i++) {
    cx.textAlign = 'center';
    text(String(i + 1), X((i % 3 + .5) * 10 / 3), Y(Math.floor(i / 3) * 5 + (i < 3 ? 4.6 : 4.55)), Math.max(18, z * .3), '#fff', 'HLD');
  }
}

function glide(nz, bx, by_) {                                           // bring a board point to the middle
  cancelAnimationFrame(anim);
  nz = Math.min(maxZ(), Math.max(fitZ, nz));
  const z0 = z, x0 = (W / 2 - ox) / z, y0 = (H / 2 - oy) / z, t0 = performance.now(), d = still.matches ? 0 : 420;
  const step = t => {
    const k = d ? Math.min(1, (t - t0) / d) : 1, e = 1 - Math.pow(1 - k, 3);
    z = z0 * Math.pow(nz / z0, Math.max(0, e));
    ox = W / 2 - (x0 + (bx - x0) * e) * z; oy = H / 2 - (y0 + (by_ - y0) * e) * z;
    clamp(); draw(); if (k < 1) anim = requestAnimationFrame(step);
  };
  step(d ? t0 : t0 + 1);
}
function zoomAt(f, x, y) {
  cancelAnimationFrame(anim);
  const nz = Math.min(maxZ(), Math.max(fitZ, z * f)), bx = (x - ox) / z, b_ = (y - oy) / z;
  z = nz; ox = x - bx * z; oy = y - b_ * z; clamp(); draw();
}

// ---- touch, mouse, wheel, keys
const pts = new Map(); let moved = 0, pinch = 0;
const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', e => {
  cancelAnimationFrame(anim); cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, at(e));
  if (pts.size === 1) moved = 0; else { moved = 99; pinch = gap(); }
  cv.classList.add('drag');
});
const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
cv.addEventListener('pointermove', e => {
  const q = pts.get(e.pointerId); if (!q) return;
  const p = at(e);
  if (pts.size === 1) {
    moved += Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (moved > 7) { ox += p[0] - q[0]; oy += p[1] - q[1]; clamp(); draw(); }
    pts.set(e.pointerId, p);
  } else {
    const [a0, b0] = [...pts.values()], m0 = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2];
    pts.set(e.pointerId, p);
    const [a, b] = [...pts.values()], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g = gap();
    ox += m[0] - m0[0]; oy += m[1] - m0[1]; zoomAt(g / pinch, m[0], m[1]); pinch = g;
  }
});
function up(e) {
  if (!pts.delete(e.pointerId)) return;
  if (!pts.size) { cv.classList.remove('drag'); if (e.type === 'pointerup' && moved <= 7) tap(...at(e)); }
}
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
function tap(x, y) {
  const bx = (x - ox) / z, b_ = (y - oy) / z; let best = null, bs = 1e9;
  for (const p of S.places) {
    const d = Math.hypot(p.bx - bx, p.by - b_), reach = p.g === 4 ? p.r : Math.max(p.r, 20 / z);
    if (d > reach) continue;
    const s = (p.g === 4 ? 10 + p.r : 0) + d;                           // a station inside a cloud wins over the cloud
    if (s < bs) { bs = s; best = p; }
  }
  if (best) open(best);
}
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? .03 : .0016)), ...at(e)); }, { passive: false });
cv.addEventListener('keydown', e => {
  const s = 60, k = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
  if (k) { ox += k[0]; oy += k[1]; clamp(); draw(); e.preventDefault(); }
  else if (e.key === '+' || e.key === '=') zoomAt(1.4, W / 2, H / 2); else if (e.key === '-') zoomAt(1 / 1.4, W / 2, H / 2);
});
$('in').onclick = () => glide(z * 1.6, (W / 2 - ox) / z, (H / 2 - oy) / z);
$('out').onclick = () => glide(z / 1.6, (W / 2 - ox) / z, (H / 2 - oy) / z);
$('fit').onclick = () => glide(fitZ, 5, 5);
$('cards').onclick = e => { cuts = !cuts; e.currentTarget.setAttribute('aria-pressed', cuts); if (cuts) glide(fitZ, 5, 5); draw(); };

// ---- the list and the cards
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
listEl.innerHTML = '<div class="intro"><h2>' + S.name + '</h2><p>' + S.where + '. Tap a place on the board or in this list to open its card.</p></div>' +
  S.groups.map((g, i) => '<h3 class="group">' + g + '</h3><ul class="places">' + S.places.filter(p => p.g === i).map(p =>
    '<li><button data-go="' + p.id + '" style="--c:' + p.c + '"><i></i>' + esc(p.n) + '<span>' + square(p) + '</span></button></li>').join('') + '</ul>').join('') +
  '<h3 class="group">Ships and mechs</h3><ul class="places"><li><a href="play/" style="--c:#ffd440"><i></i>Play Solara<span>Test game</span></a></li><li><a href="galaxy/" style="--c:#c88cff"><i></i>The Galaxy<span>All 121 star systems</span></a></li><li><a href="campaign/play/" style="--c:#5cf08c"><i></i>Play the Campaign<span>New</span></a></li><li><a href="walk/" style="--c:#ff7a5c"><i></i>Walk the Frigate<span>The board ship in 3D</span></a></li><li><a href="campaign/" style="--c:#ffd440"><i></i>The Campaign<span>Levels, shops, abilities</span></a></li><li><a href="new-terra/" style="--c:#6fc7a0"><i></i>New Terra<span>Planet map, nine cards</span></a></li><li><a href="haven/" style="--c:#aad2eb"><i></i>Haven<span>Moon map, two cards</span></a></li><li><a href="veranthos-worlds/" style="--c:#60b8ff"><i></i>Worlds of Veranthos<span>Three planet maps</span></a></li><li><a href="rooms/" style="--c:#a03cff"><i></i>Boarding<span>Three ships, three facilities</span></a></li><li><a href="cards/" style="--c:#b566ff"><i></i>Game cards<span>19 cards</span></a></li><li><a href="capital-ship/" style="--c:#ff6058"><i></i>Imperium Capital Ship<span>5 decks</span></a></li><li><a href="fight/" style="--c:#ffd440"><i></i>Mech fight<span>Play now</span></a></li><li><a href="duel/" style="--c:#60b8ff"><i></i>Chase in space<span>Play now</span></a></li><li><a href="print/" style="--c:#5cf08c"><i></i>Print the game<span>Every card, 4 x 6</span></a></li><li><button data-pic="art/ship-frames.webp" data-cap="Ship frames" style="--c:#5fb4ff"><i></i>Ship frames<span>Levels 1 to 3</span></button></li><li><button data-pic="art/mech-frames.webp" data-cap="Mech frames" style="--c:#5fb4ff"><i></i>Mech frames<span>Levels 1 to 3</span></button></li></ul>';
const ROOMS = [['hub', 'Hub', 'Mission board, command'], ['hangar', 'Hangar', 'Ships, mechs, weapons'], ['lounge', 'Lounge', 'Talk to people'], ['supplies', 'Supplies', 'Repair, ammo, medical']];
let listTop = 0;
function open(p, quiet) {
  if (!sel) listTop = side.scrollTop;
  sel = p;
  const near = S.lanes.filter(l => l.includes(p.id)).map(l => by[l[0] === p.id ? l[1] : l[0]]);
  const rule = p.rule || (p.cloud ? 'Blocks line of sight. Weapons reach 1 square less inside.' : p.rocks ? 'Ships lose 1 thrust inside.' : '');
  const inside = p.g === 4 ? S.places.filter(q => q.g < 3 && q.id !== 'warp-gate' && Math.hypot(q.bx - p.bx, q.by - p.by) < p.r) : [];
  const sec = (h, b) => b ? '<h3>' + h + '</h3>' + b : '';
  const links = a => a.length ? '<div class="links">' + a.map(q => '<button data-go="' + q.id + '">' + esc(q.n) + '</button>').join('') + '</div>' : '';
  cardEl.style.setProperty('--fac', p.c);
  cardEl.innerHTML = '<div class="bar"><button data-back>&larr; All places</button></div>' +
    '<div class="art ' + (p.t || '') + '"><img src="art/' + p.art + '.webp" alt=""></div><div class="txt"><h2>' + esc(p.n) + '</h2><p class="kind">' + p.k + '</p>' +
    sec('Where', '<p>Solara ' + square(p) + ', on board card ' + boardCard(p) + ' of 6</p>') +
    sec('About', p.d ? '<p>' + esc(p.d) + '</p>' : '') +
    sec('On the surface', p.s ? '<ul>' + p.s.map(s => '<li>' + s[0] + ' <small>' + s[1] + '</small></li>').join('') + '</ul>' + (p.go ? '<p><a class="goto" href="' + p.go[0] + '">' + p.go[1] + '</a></p>' : '') : '') +
    (p.g < 2 && p.id !== 'solara-star' ? '<h3>Rooms</h3><div class="rooms">' + ROOMS.map(([r, n, u]) => '<button data-pic="art/rooms/' + p.id + '-' + r + '.webp" data-cap="' + esc(p.n) + ', ' + n.toLowerCase() + '"><img src="art/rooms/' + p.id + '-' + r + '-s.webp" alt="" width="640" height="320"><b>' + n + '</b><small>' + u + '</small></button>').join('') + '</div>' : '') +
    sec('Special rule', rule ? '<p>' + rule + '</p>' : '') +
    sec('Trade lanes to', links(near)) + sec('Inside it', links(inside)) +
    '<div class="foot"><span>HL-SOL</span><span><b>HOMELANCER</b>homelancergame.com</span></div></div>';
  listEl.hidden = true; cardEl.hidden = false; side.scrollTop = 0;
  if (location.hash !== '#' + p.id) history.replaceState(null, '', '#' + p.id);
  if (W) glide(Math.min(Math.max(fitZ * 2.1, z), Math.max(fitZ, Math.min(W, H) / (p.r * 2.6))), p.bx, p.by);
  if (!quiet) cardEl.focus({ preventScroll: true });
}
function close() {
  if (!sel) return;
  const id = sel.id; sel = null; cardEl.hidden = true; listEl.hidden = false; side.scrollTop = listTop;
  history.replaceState(null, '', location.pathname + location.search);
  const b = listEl.querySelector('[data-go="' + id + '"]'); if (b) b.focus({ preventScroll: true });
  glide(fitZ, 5, 5);
}
side.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.pic) show(b.dataset.pic, b.dataset.cap); else if (b.dataset.go) open(by[b.dataset.go]); else if ('back' in b.dataset) close();
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('pic').open) close(); });
function show(src, cap) {                                               // a picture at full size; rooms are wide, so drag sideways
  const g = $('picimg'); g.src = src; g.alt = cap; $('piccap').textContent = cap; $('pic').showModal(); $('picscroll').scrollLeft = 0;
}
$('picclose').onclick = () => $('pic').close();
$('pic').addEventListener('click', e => { if (e.target === $('pic')) $('pic').close(); });
addEventListener('hashchange', () => { const p = by[location.hash.slice(1)]; if (p && p !== sel) open(p); });
new ResizeObserver(resize).observe(cv);
resize();
if (document.fonts) { Promise.all(['700 12px HLD', '600 12px HL'].map(f => document.fonts.load(f))).then(draw, () => {}); }
const start = by[location.hash.slice(1)]; if (start) open(start, true);
})();
