// The Solara board on its quarter-inch grid: drag, pinch, tap a square. Shared by the test game and the ship duel.
window.SPACE = (cv, W, S, base, onpick) => {
  'use strict';
  const N = 48, Q = 4.8, cx = cv.getContext('2d'), im = new Image(), pics = {}; let w = 0, h = 0, dpr = 1, z = 8, ox = 0, oy = 0, raf = 0, v = {}, seen = false, want = null, anim = 0;
  const draw = () => { if (!raf) raf = requestAnimationFrame(paint); }; im.onload = draw; const pic = i => pics[i] || (pics[i] = Object.assign(new Image(), { onload: draw, src: base + 'markers/' + i + '.webp' })); im.src = base + 'art/solara-3600.webp';
  const lim = (o, len, size) => len <= size ? (size - len) / 2 : Math.min(0, Math.max(size - len, o)), clamp = () => { z = Math.min(Math.max(Math.min(w, h) / N, z), 60); ox = lim(ox, z * N, w); oy = lim(oy, z * N, h); };
  function size() { const r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; w = r.width; h = r.height; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); if (!seen) { seen = true; z = 0; } clamp(); if (want) { look(...want); want = null; } draw(); }
  function look(c, r, span) { if (!w) { want = [c, r, span]; return; } z = Math.min(w, h) / span; ox = w / 2 - (c + .5) * z; oy = h / 2 - (r + .5) * z; clamp(); draw(); }
  const X = c => ox + c * z, Y = r => oy + r * z;
  function label(t, x, y, px, col) { cx.font = '600 ' + px + 'px HL,system-ui,sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 4; cx.strokeStyle = '#000'; cx.lineJoin = 'round'; cx.strokeText(t, x, y); cx.fillStyle = col; cx.fillText(t, x, y); }
  function paint() {
    raf = 0; if (!w) return; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#000'; cx.fillRect(0, 0, w, h); cx.imageSmoothingQuality = 'high'; if (im.naturalWidth) cx.drawImage(im, ox, oy, z * N, z * N);
    cx.lineWidth = 1; cx.strokeStyle = 'rgba(150,200,255,' + Math.min(.3, .07 + z / 90) + ')'; cx.beginPath(); for (let i = 0; i <= N; i++) { cx.moveTo(X(i), Y(0)); cx.lineTo(X(i), Y(N)); cx.moveTo(X(0), Y(i)); cx.lineTo(X(N), Y(i)); } cx.stroke();
    if (W.lane) { cx.fillStyle = 'rgba(95,215,255,.3)'; for (const k of W.lane) { const [c, r] = k.split(','); cx.fillRect(X(+c) + z * .3, Y(+r) + z * .3, z * .4, z * .4); } }
    if (v.cover) { cx.fillStyle = 'rgba(255,255,255,.1)'; for (const k of W.map.cover) { const [c, r] = k.split(','); cx.fillRect(X(+c), Y(+r), z, z); } }
    if (v.reach) for (const k of v.reach.keys()) { const [c, r] = k.split(',').map(Number), l = W.lane && W.lane.has(k); cx.fillStyle = l ? 'rgba(92,240,140,.5)' : v.cover && W.map.cover.has(k) ? 'rgba(92,240,140,.34)' : 'rgba(95,175,255,.3)'; cx.fillRect(X(c) + .5, Y(r) + .5, z - 1, z - 1); }
    if (v.under) v.under(cx, X, Y, z);
    if (v.range) { cx.strokeStyle = 'rgba(255,212,64,.6)'; cx.lineWidth = 1.5; const n = v.range.n; cx.strokeRect(X(v.range.c - n), Y(v.range.r - n), z * (2 * n + 1), z * (2 * n + 1)); }
    for (const p of S.places) if (p.p <= 2 && p.id !== 'solara-star') label(p.n, X((p.x - 1) * Q), Y((p.y - 1) * Q) + Math.max(20, z * 2.2), Math.max(11, Math.min(15, z * 1.1)), '#dff3ff');
    for (const m of v.marks || []) { const x = X(m.c + .5), y = Y(m.r + .5), s = Math.max(9, z * .9); cx.lineWidth = 5; cx.strokeStyle = '#000'; cx.beginPath(); cx.moveTo(x, y - s); cx.lineTo(x + s, y); cx.lineTo(x, y + s); cx.lineTo(x - s, y); cx.closePath(); cx.stroke(); cx.lineWidth = 2.5; cx.strokeStyle = m.col || '#ffd440'; cx.fillStyle = 'rgba(255,212,64,.25)'; cx.fill(); cx.stroke(); if (m.t) label(m.t, x, y - s - 6, 13, '#ffd440'); }
    if (v.line) { const [a, b, c] = v.line; cx.setLineDash([7, 5]); cx.lineWidth = 3; cx.strokeStyle = c || '#fff'; cx.beginPath(); cx.moveTo(X(a.c + .5), Y(a.r + .5)); cx.lineTo(X(b.c + .5), Y(b.r + .5)); cx.stroke(); cx.setLineDash([]); }
    if (v.path && v.path.length > 1) { const q = v.path.map(k => k.split(',').map(Number)); cx.lineJoin = 'round'; for (const [lw, col] of [[7, 'rgba(0,0,0,.7)'], [3, 0]]) for (let i = 1; i < q.length; i++) { const on = W.lane && W.lane.has(v.path[i]) && W.lane.has(v.path[i - 1]); cx.lineWidth = lw; cx.strokeStyle = col || (on ? '#5ff0ff' : '#fff'); cx.beginPath(); cx.moveTo(X(q[i - 1][0] + .5), Y(q[i - 1][1] + .5)); cx.lineTo(X(q[i][0] + .5), Y(q[i][1] + .5)); cx.stroke(); } }
    if (v.sel) { const [c, r] = v.sel.split(',').map(Number); cx.lineWidth = 3; cx.strokeStyle = '#fff'; cx.strokeRect(X(c) - 1, Y(r) - 1, z + 2, z + 2); }
    const T = v.tokens || [], at = {}; for (const t of [...T].sort((a, b) => !!a.on - !!b.on)) {
      const k = Math.round(t.c) + ',' + Math.round(t.r), n = at[k] = (at[k] || 0) + 1, s = Math.max(30, Math.min(z * 4, 74)), x = X(t.c + .5) + (n - 1) * s * .55, y = Y(t.r + .5); cx.globalAlpha = t.dead ? .3 : 1;
      const p = pic(t.img), u = s * .083, oct = g => { cx.beginPath(); cx.moveTo(x - s / 2 + u, y - s - g); cx.lineTo(x + s / 2 - u, y - s - g); cx.lineTo(x + s / 2 + g, y - s + u); cx.lineTo(x + s / 2 + g, y - u); cx.lineTo(x + s / 2 - u, y + g); cx.lineTo(x - s / 2 + u, y + g); cx.lineTo(x - s / 2 - g, y - u); cx.lineTo(x - s / 2 - g, y - s + u); cx.closePath(); };
      if (n > 1) { cx.strokeStyle = t.col; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(X(t.c + .5), y); cx.stroke(); }
      if (t.on) { oct(5); cx.fillStyle = '#fff'; cx.fill(); } if (t.ring !== false) { oct(3); cx.fillStyle = t.col; cx.fill(); } if (p.naturalWidth) cx.drawImage(p, x - s / 2, y - s, s, s); cx.globalAlpha = 1;
    }
  }
  function pick(x, y) { if (v.tap) { v.tap(Math.floor((x - ox) / z), Math.floor((y - oy) / z)); return; } const c = Math.floor((x - ox) / z), r = Math.floor((y - oy) / z); if (!v.reach || !v.reach.size) return; let b = null; const m = Math.max(1, Math.ceil(22 / z)); for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) { const k = (c + i) + ',' + (r + j), d = Math.hypot(i, j); if (v.reach.has(k) && (!b || d < b.d)) b = { d, k }; } onpick(b ? b.k : null); }
  const pts = new Map(); let moved = 0, gap0 = 1; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; }, zoom = (f, x, y) => { const a = (x - ox) / z, b = (y - oy) / z; z *= f; clamp(); ox = x - a * z; oy = y - b * z; clamp(); draw(); };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, at(e)); if (pts.size === 1) moved = 0; else { moved = 99; gap0 = gap(); } });
  cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; const p = at(e); pts.set(e.pointerId, p); if (pts.size === 1) { moved += Math.hypot(p[0] - q[0], p[1] - q[1]); if (moved > 7) { ox += p[0] - q[0]; oy += p[1] - q[1]; clamp(); draw(); } } else { const [a, b] = [...pts.values()], g = gap(); zoom(g / gap0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap0 = g; } });
  const up = e => { if (!pts.delete(e.pointerId) || pts.size || e.type !== 'pointerup' || moved > 7) return; pick(...at(e)); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016), ...at(e)); }, { passive: false }); new ResizeObserver(size).observe(cv);
  return { set(n) { v = n; draw(); }, look, zoom: f => zoom(f, w / 2, h / 2), whole() { z = 0; clamp(); draw(); }, at: (c, r) => { const b = cv.getBoundingClientRect(); return [b.left + X(c + .5), b.top + Y(r + .5)]; } };
};
