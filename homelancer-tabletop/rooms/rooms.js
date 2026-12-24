(() => {
'use strict';
const R = window.ROOMS, $ = id => document.getElementById(id), cv = $('board'), cx = cv.getContext('2d'), M = window.MARKERS, V = '?v=0.13.1';
const KC = { Y: '#ffd400', O: '#ff7a00', R: '#ff2222', P: '#a03cff' }, still = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(ok => setTimeout(ok, still ? Math.min(ms, 60) : ms));
let G = null, busy = false, offer = null, pick = { deck: 'ship', row: 0, rank: 0, who: 'hova' }, tok = new Image(), W = 0, H = 0, dpr = 1, z = 12, ox = 0, oy = 0, raf = 0, at = [0, 0], run = 0; const pics = {};
const pic = id => { if (!pics[id]) { const i = pics[id] = new Image(); i.onload = draw; i.src = id + '.webp' + V; } return pics[id]; };
const cap = s => s[0].toUpperCase() + s.slice(1), name = id => G.cards[id].name;
// ---- board
function draw() { if (!raf) raf = requestAnimationFrame(paint); }
function put(p, a) { const i = pic(p.id), [w, h] = R.dims(p.r); cx.save(); cx.globalAlpha = a; cx.translate(ox + (p.x + w / 2) * z, oy + (p.y + h / 2) * z); cx.rotate(p.r * Math.PI / 2); if (i.complete && i.naturalWidth) cx.drawImage(i, -12 * z, -8 * z, 24 * z, 16 * z); else { cx.fillStyle = '#0f1d30'; cx.fillRect(-12 * z, -8 * z, 24 * z, 16 * z); } cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.lineWidth = 1; cx.strokeRect(-12 * z, -8 * z, 24 * z, 16 * z); cx.restore(); }
function paint() {
  raf = 0; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#05080f'; cx.fillRect(0, 0, W, H); cx.imageSmoothingQuality = 'high';
  if (!G) { const i = pic(window.ROOM_CARDS.find(c => c.deck === pick.deck && c.kind === R.BOARD[pick.row][0]).id), w = Math.min(W - 24, (H - 24) * 1.5); if (i.complete && i.naturalWidth) cx.drawImage(i, (W - w) / 2, (H - w / 1.5) / 2, w, w / 1.5); return; }
  for (const p of G.placed) put(p, 1);
  if (offer) { const p = { id: offer.id, ...offer.f[offer.i] }, [w, h] = R.dims(p.r); put(p, 1); cx.strokeStyle = '#ffd440'; cx.lineWidth = 4; cx.strokeRect(ox + p.x * z, oy + p.y * z, w * z, h * z); }
  if (!busy && !offer && !G.fight && !G.over) {
    const seen = R.reach(G); cx.fillStyle = 'rgba(95,215,255,.16)'; for (const [k, n] of seen) if (n.d) { const [x, y] = k.split(',').map(Number); cx.fillRect(ox + (x + .1) * z, oy + (y + .1) * z, z * .8, z * .8); }
    for (const d of R.doors(G)) if (!d.to && !d.shut) { const s = R.sides(d); if (!s.some(k => seen.has(R.key(k)))) continue; cx.fillStyle = '#5cf08c'; cx.beginPath(); cx.arc(ox + d.x * z, oy + d.y * z, Math.max(7, z * .62), 0, 7); cx.fill(); cx.strokeStyle = '#04130a'; cx.lineWidth = 2.5; cx.stroke(); cx.beginPath(); const q = Math.max(3.4, z * .3); cx.moveTo(ox + d.x * z - q, oy + d.y * z); cx.lineTo(ox + d.x * z + q, oy + d.y * z); cx.moveTo(ox + d.x * z, oy + d.y * z - q); cx.lineTo(ox + d.x * z, oy + d.y * z + q); cx.stroke(); }
  }
  for (const p of G.placed) { const s = G.state[p.id], c = G.cards[p.id]; if (!s.guards) continue; const [w, h] = R.dims(p.r), x = ox + (p.x + w / 2) * z, y = oy + (p.y + h / 2) * z, q = Math.max(13, z * 1.5); cx.fillStyle = '#c81e1e'; cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(x, y, q, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '700 ' + Math.round(q * .72) + 'px HLD,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s.boss ? 'BOSS' : '!', x, y + 1, q * 1.7); }
  const x = ox + (at[0] + .5) * z, y = oy + (at[1] + .5) * z, s = Math.max(z * 2.6, 36); cx.strokeStyle = '#ffd440'; cx.lineWidth = 2.5; cx.strokeRect(ox + at[0] * z + 1, oy + at[1] * z + 1, z - 2, z - 2); if (tok.complete && tok.naturalWidth) cx.drawImage(tok, x - s / 2, y - s, s, s);
}
function size() { const r = cv.getBoundingClientRect(); if (!r.width) return; const cxw = W, cyh = H; W = r.width; H = r.height; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (!cxw) whole(); else { ox += (W - cxw) / 2; oy += (H - cyh) / 2; } draw(); }
function frame(x0, y0, x1, y1, cap = 30) { z = Math.min(cap, W / (x1 - x0), H / (y1 - y0)); ox = W / 2 - (x0 + x1) / 2 * z; oy = H / 2 - (y0 + y1) / 2 * z; draw(); }
const span = L => { const b = [1e9, 1e9, -1e9, -1e9]; for (const p of L) { const [w, h] = R.dims(p.r); b[0] = Math.min(b[0], p.x); b[1] = Math.min(b[1], p.y); b[2] = Math.max(b[2], p.x + w); b[3] = Math.max(b[3], p.y + h); } return b; };
function whole() { if (!G) return; const b = span(offer ? [...G.placed, offer.f[offer.i]] : G.placed); frame(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1); }
function near() { if (!G) return; const b = span([R.cardAt(G, ...at), ...(offer ? [offer.f[offer.i]] : [])]); frame(b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3); }
// ---- panel
const ACT = { search: 'Search this room', medbay: 'Take the care kit', armory: 'Take two grenades', safe: 'Open the safe', goal: { capture: 'Capture the target', rescue: 'Free the hostage', destroy: 'Set the charge' } };
function panel(msg, die) {
  if (msg !== undefined) $('say').innerHTML = (die ? '<span class="dice">' + die + '</span>' : '') + msg;
  const c = R.spot(G); $('room').textContent = G.over === 'win' ? 'Mission done' : G.over ? 'You’re down' : name(c.id); const A = [], b = (k, t, m, off) => A.push('<button data-a="' + k + '"' + (m ? ' class="main"' : '') + (off ? ' disabled' : '') + '>' + t + '</button>');
  if (!busy && !G.over) {
    if (offer) { b('lay', 'Lay it here', 1); if (offer.f.length > 1) b('turn', 'Turn the card'); }
    else if (G.fight) { const left = 2 - (G.fight.rolled || 0), need = Math.max(2, G.need - (G.items.includes('rifle') ? 1 : 0)); if (left) b('roll', 'Roll, ' + (need < 6 ? need + ' or higher' : '6') + ' hits (' + left + ' left this turn)', 1); else b('end', 'Next turn', 1); if (G.items.includes('grenade')) b('grenade', 'Throw a stun grenade, sure hit'); }
    else {
      if (G.goal && R.reach(G).has(R.key(G.home))) b('home', 'Go back to the green door', 1);
      R.openable(G).forEach((d, i) => b('open' + i, 'Open the door', !G.goal));
      const l = R.lootable(G); if (l) { if (l.t === 'safe' && !l.ok) b('x', 'Safe: you still need the ' + l.need.join(' and the ') + ' piece', 0, 1); else b('loot', l.t === 'goal' ? ACT.goal[G.job] : ACT[l.t], 1); }
      for (const d of R.locked(G)) { b('x', cap(R.NAME[d.lock]) + ' door. You need the ' + R.NAME[d.lock] + ' key card', 0, 1); if (G.items.includes('charge') && !G.acted) b('charge', 'Blow the door with the Breaching Charge'); }
      if (R.noDoors(G) && !G.acted && !G.goal) b('lift', 'Take the lift to a new room', 1); if (G.acted) b('end', 'Next turn', !A.some(s => s.includes('main')));
    }
  }
  $('acts').innerHTML = A.join(''); $('life').innerHTML = Array.from({ length: G.max }, (_, i) => '<i class="' + (i < G.life ? 'on' : '') + '"></i>').join(''); $('life').setAttribute('aria-label', G.life + ' of ' + G.max);
  $('keys').innerHTML = R.KEYS.map(k => '<i style="--k:' + KC[k] + '" class="' + (G.keys.includes(k) ? 'on' : '') + '">' + cap(R.NAME[k]) + '</i>').join('');
  const n = {}; G.items.forEach(i => { n[i] = (n[i] || 0) + 1; }); $('items').innerHTML = Object.keys(n).map(i => '<button data-i="' + i + '"' + (i === 'care' && G.life < G.max && !G.over && !busy ? '' : ' disabled') + '>' + (i === 'care' ? 'Use a care kit' : R.ITEM[i]) + (n[i] > 1 ? ', ' + n[i] : '') + '</button>').join('') + (G.credits ? '<button disabled>' + G.credits.toLocaleString() + ' credits</button>' : '') || '<span>Nothing</span>';
  $('left').textContent = R.JOBS[G.job] + ' for ' + G.pay.toLocaleString() + ' credits. Turn ' + G.turns + ', ' + G.stack.length + ' room cards left.'; $('new').textContent = G.over ? 'Play again' : 'New mission'; draw();
}
const keyTalk = r => r.key === 'P' ? ' The boss drops the purple key card. Your target is behind the purple door.' : r.key ? ' They drop the ' + R.NAME[r.key] + ' key card.' : '';
async function walk(k) {
  const id = run, p = R.go(G, k); if (!p) return; busy = true; panel(); for (const q of p.length > 40 ? p.filter((_, i) => i % Math.ceil(p.length / 40) === 0 || i === p.length - 1) : p) { at = q; draw(); await wait(28); if (id !== run) return; }
  busy = false; at = [...G.at]; const fresh = !G.state[R.here(G).id].seen, e = R.enter(G), c = R.spot(G); if (fresh) near();
  panel(e && e.t === 'win' ? 'You got out. You earn ' + (G.pay + G.credits).toLocaleString() + ' credits.' : e && e.t === 'fight' ? (e.boss ? 'The boss is here. It takes two hits.' : 'Guards! One hit clears them.') : fresh && c.kind === G.job ? 'This is it.' : fresh && c.kind === 'safe' ? 'There’s a safe in here. It takes the triangle and the circle pieces.' : G.goal ? 'Get back to the green door.' : '');
}
function act(a) {
  if (busy || !G) return; let r;
  if (a.startsWith('open')) { const d = R.openable(G)[+a.slice(4)]; if (!d) return; r = R.draw(G, d); if (!r) { panel('Nothing fits here. This door is jammed.'); return; } offer = { ...r, i: 0 }; near(); panel('You drew ' + name(r.id) + '.' + (r.f.length > 1 ? ' Turn it if you like, then lay it.' : '')); }
  else if (a === 'home') walk(R.key(G.home));
  else if (a === 'turn') { offer.i = (offer.i + 1) % offer.f.length; near(); panel(); }
  else if (a === 'lay') { R.settle(G, offer, offer.i); const c = G.cards[offer.id], k = Object.values(c.doors).find(q => R.KEYS.includes(q)); offer = null; panel(k ? 'It has ' + (k === 'O' ? 'an ' : 'a ') + R.NAME[k] + ' door.' + (G.keys.includes(k) ? ' You have the key.' : ' You need the ' + R.NAME[k] + ' key card.') : 'Tap a blue square to walk in, or end your turn.'); }
  else if (a === 'roll') { r = R.roll(G); panel(r.hit ? (r.left ? 'Hit! One more.' : r.boss ? 'The boss is down.' : 'Guards cleared.') + keyTalk(r) : G.over ? 'Missed. That was your last life. No pay.' : 'Missed. You lose a life.', r.die); }
  else if (a === 'grenade') { r = R.use(G, 'grenade'); panel(r.left ? 'Hit! One more.' : (r.boss ? 'The boss is down.' : 'Guards cleared.') + keyTalk(r)); }
  else if (a === 'end') { R.end(G); panel(G.fight ? 'Roll again.' : 'Your turn. Green circles are doors you can open.'); }
  else if (a === 'loot') { r = R.loot(G); panel(r.t === 'goal' ? { capture: 'Target captured. ', rescue: 'Hostage freed. ', destroy: 'Charge set. ' }[G.job] + 'Get back to the green door.' : r.t === 'safe' ? 'The safe opens: ' + { rifle: 'a Rail Rifle. Your rolls hit on one lower.', charge: 'a Breaching Charge. It opens one locked door without a key.', belt: 'a Shield Belt. Two more lives.' }[r.got] : r.t === 'search' ? { care: 'You found a care kit.', grenade: 'You found a stun grenade.', credits: 'You found 500 credits.', empty: 'Nothing here.', alarm: 'You set off the alarm. Guards!', triangle: 'You found the triangle key piece. It’s for the safe.', circle: 'You found the circle key piece. It’s for the safe.' }[r.got] : 'You take it.'); }
  else if (a === 'charge') { R.blast(G, R.locked(G)[0]); panel('The door is open.'); }
  else if (a === 'lift') { r = R.lift(G); whole(); panel('The lift goes to ' + name(r.id) + '. Walk through the lift by the green door.'); }
}
$('acts').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) act(b.dataset.a); };
$('items').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.i === 'care' && !busy && R.use(G, 'care')) panel('One life back.'); };
// ---- setup
$('who').innerHTML = M.map(m => '<button data-v="' + m.id + '" aria-label="' + m.n + '"><img src="../markers/' + m.id + '.webp" alt="" width="100" height="100" loading="lazy"></button>').join('');
const TIER = ['Low', 'Medium', 'High']; $('row').innerHTML = R.BOARD.map(([j, t, p], i) => '<button data-v="' + i + '"><b>' + (i + 1) + '</b><span>' + R.JOBS[j] + ' <small>' + TIER[t] + '</small></span><span>' + p.toLocaleString() + '</span></button>').join('');
$('d6').onclick = () => { const n = 1 + Math.floor(Math.random() * 6); pick.row = n - 1; $('d6').textContent = 'You rolled ' + n + '. Roll again'; marks(); draw(); };
function marks() { for (const id of ['deck', 'row', 'rank', 'who']) [...$(id).children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === String(pick[id]))); }
for (const id of ['deck', 'row', 'rank', 'who']) $(id).onclick = e => { const b = e.target.closest('button'); if (b) { pick[id] = id === 'row' || id === 'rank' ? +b.dataset.v : b.dataset.v; marks(); draw(); } };
function begin() { run++; busy = false; offer = null; G = R.game(window.ROOM_CARDS, pick.deck, R.BOARD[pick.row][0], Math.max(0, R.BOARD[pick.row][1] - pick.rank)); G.pay = R.BOARD[pick.row][2]; at = [...G.at]; tok = new Image(); tok.onload = draw; tok.src = '../markers/' + pick.who + '.webp'; $('setup').hidden = true; $('game').hidden = false; $('side').scrollTop = 0; near(); panel('Tap a blue square to walk. Stand at a door to open it.'); }
$('start').onclick = begin; $('new').onclick = () => { run++; if (G.over) { begin(); return; } G = null; offer = null; $('setup').hidden = false; $('game').hidden = true; $('side').scrollTop = 0; draw(); };
$('me').onclick = near; $('whole').onclick = whole; const zoom = (f, x = W / 2, y = H / 2) => { const a = (x - ox) / z, b = (y - oy) / z; z = Math.min(60, Math.max(2, z * f)); ox = x - a * z; oy = y - b * z; draw(); }; $('in').onclick = () => zoom(1.35); $('out').onclick = () => zoom(1 / 1.35);
// ---- touch: a tap walks; tapping a green door walks to it
const pts = new Map(); let moved = 0, pinch = 1; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, pos(e)); if (pts.size === 1) moved = 0; else { moved = 99; pinch = gap(); } });
cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; const p = pos(e); pts.set(e.pointerId, p); if (pts.size === 1) { moved += Math.hypot(p[0] - q[0], p[1] - q[1]); if (moved > 7) { ox += p[0] - q[0]; oy += p[1] - q[1]; draw(); } } else { const [a, b] = [...pts.values()], g = gap(); zoom(g / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = g; } });
const up = e => {
  if (!pts.delete(e.pointerId) || pts.size || e.type !== 'pointerup' || moved > 7 || !G || busy || offer || G.fight || G.over) return; const [px, py] = pos(e), fx = (px - ox) / z, fy = (py - oy) / z, seen = R.reach(G); let k = R.key([Math.floor(fx), Math.floor(fy)]);
  const d = R.doors(G).filter(q => !q.to && !q.shut).map(q => ({ q, n: Math.hypot(q.x - fx, q.y - fy) })).sort((a, b) => a.n - b.n)[0]; if (d && d.n * z < Math.max(24, z * 1.2)) { const s = R.sides(d.q).map(R.key).filter(s => seen.has(s)).sort((a, b) => seen.get(a).d - seen.get(b).d)[0]; if (s) k = s; }
  if (G.goal && Math.hypot(G.home[0] + .5 - fx, G.home[1] + .5 - fy) * z < 30 && seen.has(R.key(G.home))) k = R.key(G.home);
  if (k === R.key(G.at)) return; if (seen.has(k)) walk(k); else { let b = null; for (const s of seen.keys()) { const [x, y] = s.split(',').map(Number), n = Math.hypot(x + .5 - fx, y + .5 - fy); if (n < 1.6 && (!b || n < b.n)) b = { n, s }; } if (b && b.s !== R.key(G.at)) walk(b.s); }
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016), ...pos(e)); }, { passive: false });
marks(); new ResizeObserver(size).observe(cv); size();
const q = new URLSearchParams(location.search); if (q.get('deck') === 'base' || q.get('deck') === 'ship') { pick.deck = q.get('deck'); marks(); }
window.BOARD = { get G() { return G; }, get busy() { return busy; }, get offer() { return offer; }, screen: k => { const b = cv.getBoundingClientRect(), [x, y] = k.split(',').map(Number); return [b.left + ox + (x + .5) * z, b.top + oy + (y + .5) * z]; }, near, whole };
})();
