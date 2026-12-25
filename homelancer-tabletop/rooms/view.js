// The room cards on a canvas, with one pilot's buttons. Used by the Boarding page and by Play Solara.
'use strict';
window.BOARDING = (el, opt = {}) => {
const R = window.ROOMS, $ = k => el[k], cv = el.board, cx = cv.getContext('2d'), V = '?v=0.20', base = opt.base || '';
const KC = { Y: '#ffd400', O: '#ff7a00', R: '#ff2222', P: '#a03cff' }, still = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(ok => setTimeout(ok, still ? Math.min(ms, 30) : ms));
let G = null, busy = false, watch = false, offer = null, tok = new Image(), W = 0, H = 0, dpr = 1, z = 12, ox = 0, oy = 0, raf = 0, at = [0, 0], run = 0; const pics = {};
const pic = id => { if (!pics[id]) { const i = pics[id] = new Image(); i.onload = draw; i.src = base + id + '.webp' + V; } return pics[id]; };
const cap = s => s[0].toUpperCase() + s.slice(1), name = id => G.cards[id].name;
// ---- board
function draw() { if (!raf) raf = requestAnimationFrame(paint); }
function put(p, a) { const i = pic(p.id.split('#')[0]), [w, h] = R.dims(p), A = p.t ? 4 : 12, C = p.t ? 4 : 8; cx.save(); cx.globalAlpha = a; cx.translate(ox + (p.x + w / 2) * z, oy + (p.y + h / 2) * z); cx.rotate(p.r * Math.PI / 2); if (i.complete && i.naturalWidth) cx.drawImage(i, -A * z, -C * z, 2 * A * z, 2 * C * z); else { cx.fillStyle = '#0f1d30'; cx.fillRect(-A * z, -C * z, 2 * A * z, 2 * C * z); } cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.lineWidth = 1; cx.strokeRect(-A * z, -C * z, 2 * A * z, 2 * C * z); cx.restore(); }
function paint() {
  raf = 0; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#05080f'; cx.fillRect(0, 0, W, H); cx.imageSmoothingQuality = 'high';
  if (!G) { if (!opt.idle) return; const i = pic(opt.idle()), w = Math.min(W - 24, (H - 24) * 1.5); if (i.complete && i.naturalWidth) cx.drawImage(i, (W - w) / 2, (H - w / 1.5) / 2, w, w / 1.5); return; }
  for (const p of G.placed) put(p, G.fixed && !G.state[p.id].seen ? .5 : 1);
  if (offer) { const p = { id: offer.id, ...offer.f[offer.i] }, [w, h] = R.dims(p); put(p, 1); cx.strokeStyle = '#ffd440'; cx.lineWidth = 4; cx.strokeRect(ox + p.x * z, oy + p.y * z, w * z, h * z); }
  if (!busy && !watch && !offer && !G.fight && !G.over) {
    const seen = R.reach(G); cx.fillStyle = 'rgba(95,215,255,.16)'; for (const [k, n] of seen) if (n.d) { const [x, y] = k.split(',').map(Number); cx.fillRect(ox + (x + .1) * z, oy + (y + .1) * z, z * .8, z * .8); }
    for (const d of R.doors(G)) if (!d.to && !d.shut && R.pass(G, d)) { const s = R.sides(d); if (!s.some(k => seen.has(R.key(k)))) continue; cx.fillStyle = '#5cf08c'; cx.beginPath(); cx.arc(ox + d.x * z, oy + d.y * z, Math.max(7, z * .62), 0, 7); cx.fill(); cx.strokeStyle = '#04130a'; cx.lineWidth = 2.5; cx.stroke(); cx.beginPath(); const q = Math.max(3.4, z * .3); cx.moveTo(ox + d.x * z - q, oy + d.y * z); cx.lineTo(ox + d.x * z + q, oy + d.y * z); cx.moveTo(ox + d.x * z, oy + d.y * z - q); cx.lineTo(ox + d.x * z, oy + d.y * z + q); cx.stroke(); }
  }
  for (const p of G.placed) { const s = G.state[p.id], c = G.cards[p.id]; if (!s.guards) continue; const [w, h] = R.dims(p), x = ox + (p.x + w / 2) * z, y = oy + (p.y + h / 2) * z, q = Math.max(13, z * 1.5); cx.fillStyle = '#c81e1e'; cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(x, y, q, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '700 ' + Math.round(q * .72) + 'px HLD,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s.boss ? 'BOSS' : '!', x, y + 1, q * 1.7); }
  const x = ox + (at[0] + .5) * z, y = oy + (at[1] + .5) * z, s = Math.max(z * 2.6, 36); cx.strokeStyle = '#ffd440'; cx.lineWidth = 2.5; cx.strokeRect(ox + at[0] * z + 1, oy + at[1] * z + 1, z - 2, z - 2); if (tok.complete && tok.naturalWidth) cx.drawImage(tok, x - s / 2, y - s, s, s);
}
function size() { const r = cv.getBoundingClientRect(); if (!r.width) return; const cxw = W, cyh = H; W = r.width; H = r.height; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (!cxw) whole(); else { ox += (W - cxw) / 2; oy += (H - cyh) / 2; } draw(); }
function frame(x0, y0, x1, y1, cap = 30) { z = Math.min(cap, W / (x1 - x0), H / (y1 - y0)); ox = W / 2 - (x0 + x1) / 2 * z; oy = H / 2 - (y0 + y1) / 2 * z; draw(); }
const span = L => { const b = [1e9, 1e9, -1e9, -1e9]; for (const p of L) { const [w, h] = R.dims(p); b[0] = Math.min(b[0], p.x); b[1] = Math.min(b[1], p.y); b[2] = Math.max(b[2], p.x + w); b[3] = Math.max(b[3], p.y + h); } return b; };
function whole() { if (!G) return; const b = span(offer ? [...G.placed, offer.f[offer.i]] : G.placed); frame(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1); }
function near() { if (!G) return; const b = span([R.cardAt(G, ...at), ...(offer ? [offer.f[offer.i]] : [])]); frame(b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3); }
// ---- panel
const ACT = { search: 'Search this room', medbay: 'Take the care kit', armory: 'Take three ammo and a grenade', safe: 'Open the safe', goal: { capture: 'Capture the target', rescue: 'Free the hostage', destroy: 'Set the charge' } };
function panel(msg, die) {
  if (msg !== undefined) $('say').innerHTML = msg;
  const c = R.spot(G); $('room').textContent = G.over === 'win' ? 'Mission done' : G.over ? 'You’re down' : name(c.id); const A = [], b = (k, t, m, off) => A.push('<button data-a="' + k + '"' + (m ? ' class="main"' : '') + (off ? ' disabled' : '') + '>' + t + '</button>');
  if (!busy && !watch && !G.over) {
    if (offer) { b('lay', 'Lay it here', 1); if (offer.f.length > 1) b('turn', offer.roll ? 'Turn it' : 'Turn the card'); }
    else if (G.fight) {
      const o = R.odds(G), f = G.fight, am = n => n + ' ammo', w = o.kill.w === 'mech' ? 'your mech' : 'the ' + R.GUNS[o.kill.w].n; b('kill', o.canKill ? 'Take it out with ' + w + ', ' + am(o.kill.n) : 'Take it out: you need ' + am(o.kill.n) + ', you have ' + o.have, o.canKill, !o.canKill);
      if (o.bomb) b('bomb', 'Grenade' + (o.bomb.n ? ' and ' + am(o.bomb.n) : '') + (o.canBomb ? '' : ', you have ' + o.have), o.canBomb && !o.canKill, !o.canBomb);
      if (R.canSneak(G)) b('sneak', 'Sneak past, roll 4 or more', o.kill.n > 1 || !o.canKill); if (o.run !== null) b('flee', o.run ? o.canRun ? 'Get away, ' + am(o.run) : 'Get away: you need ' + am(o.run) + ', you have ' + o.have : 'Get away, free in your mech', !o.canKill && !o.canBomb && o.canRun, !o.canRun); b('hurt', 'Fall back, lose ' + (f.e.hit > 1 ? f.e.hit + ' lives' : 'a life'), !o.canKill && !o.canBomb && !o.canRun);
    }
    else {
      const fl = [...new Set(G.state[R.here(G).id].floor)]; for (const i of fl) b('take:' + i, R.room(G, i) ? 'Pick up: ' + R.ITEM[i] : R.ITEM[i] + ' is here. Your pack is full, tap a card to leave it', R.room(G, i), !R.room(G, i));
      if (G.goal && R.reach(G).has(R.key(G.home))) b('home', 'Go back to the green door', 1);
      R.openable(G).forEach((d, i) => b('open' + i, (G.layers[d.L] || {}).halls ? 'Open the door and roll a hall' : 'Open the door to a room', !G.goal));
      const l = R.lootable(G); if (l) { if (l.t === 'safe' && !l.ok) b('x', 'Safe: you still need the ' + l.need.join(' and the ') + ' piece', 0, 1); else b('loot', l.t === 'goal' ? ACT.goal[G.job] : ACT[l.t], 1); }
      for (const d of R.locked(G)) { b('x', d.lock === 'B' ? 'The boss has to go down first' : cap(R.NAME[d.lock]) + ' door. You need the ' + R.NAME[d.lock] + ' key card', 0, 1); if (d.lock !== 'B' && G.items.includes('charge') && !G.acted) b('charge', 'Blow the door with the Breaching Charge'); }
      if (R.noDoors(G) && !G.acted && !G.goal) b('lift', 'Take the lift to a new room', 1); if (G.acted && !opt.turns) b('end', 'Next turn', !A.some(s => s.includes('main')));
    }
  }
  const e = G.fight ? G.fight.e.k : null; $('foe').innerHTML = e ? '<img src="' + base + 'c-' + e + '.webp' + V + '" width="750" height="500" alt="' + R.FOES[e].n + '">' : '';
  $('acts').innerHTML = A.join(''); $('life').innerHTML = Array.from({ length: G.max }, (_, i) => '<i class="' + (i < G.life ? 'on' : '') + '"></i>').join(''); $('life').setAttribute('aria-label', G.life + ' of ' + G.max);
  $('keys').innerHTML = R.KEYS.map(k => '<i style="--k:' + KC[k] + '" class="' + (G.keys.includes(k) ? 'on' : '') + '">' + cap(R.NAME[k]) + '</i>').join('');
  const live = !G.over && !busy && !watch, dock = live && R.docked(G), full = live && !G.fight && G.state[R.here(G).id].floor.length > 0;
  const cards = (L, w, on) => [...new Set(L)].map(i => { const n = L.filter(k => k === i).length; return '<button class="cd" data-w="' + w + '" data-i="' + i + '"' + (on(i) ? '' : ' disabled') + ' aria-label="' + R.ITEM[i] + ', ' + n + '"><img src="' + base + 'c-' + i + '.webp' + V + '" width="750" height="500" alt="">' + (n > 1 ? '<b>x' + n + '</b>' : '') + '</button>'; }).join('');
  $('items').innerHTML = '<p class="cap">Your pack, ' + R.used(G) + ' of ' + R.SLOTS + ' slots' + (dock ? '. Tap to put back' : full ? '. Tap to leave a card here' : '') + '</p>' + cards(G.items, 'pack', i => dock || full || i === 'care' && live && G.life < G.max) + (dock ? '<p class="cap">In your ship. Tap to take' + (G.noship ? '. It pulls away when you go in' : '') + '</p>' + cards(G.ship, 'ship', i => R.room(G, i)) : '') + (G.credits ? '<p class="cap">' + G.credits.toLocaleString() + ' credits found</p>' : '');
  $('left').textContent = R.JOBS[G.job] + ' for ' + G.pay.toLocaleString() + ' credits. ' + (opt.turns ? '' : 'Turn ' + G.turns + ', ') + (G.fixed ? 'Fixed map.' : deckTalk()); if (opt.change) opt.change(G); draw();
}
const COLOR = ['First', 'Yellow', 'Orange', 'Red', 'Purple'], deckTalk = () => { const k = (G.placed.find(p => p === R.here(G)) || {}).L || 0, l = G.layers[k], q = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); return COLOR[k] + ' deck: ' + (l.halls ? q(l.halls, 'hall') + ' to roll, then ' : '') + q(l.cards.length, 'room card') + '.'; };
const foeTalk = e => (e.roll ? 'You rolled a ' + e.roll + '. ' : '') + (e.e.mech ? 'You’re in your mech. ' : '') + (e.boss ? 'The boss! ' : '') + e.e.n + ', ' + (R.rankOf(R.FOES[e.e.k]) && !e.boss ? R.rankOf(R.FOES[e.e.k]) + ' rank, ' : '') + e.e.life + ' life.';
const keyTalk = r => r.key === 'P' ? (r.boss ? ' The boss drops' : ' They drop') + ' the purple key card. Your target is behind the purple door.' : r.key ? ' They drop the ' + R.NAME[r.key] + ' key card.' : '';
async function walk(k) {
  const id = run, p = R.go(G, k); if (!p) return; busy = true; panel(); for (const q of p.length > 40 ? p.filter((_, i) => i % Math.ceil(p.length / 40) === 0 || i === p.length - 1) : p) { at = q; draw(); await wait(28); if (id !== run) return; }
  busy = false; at = [...G.at]; const fresh = !G.state[R.here(G).id].seen, e = R.enter(G), c = R.spot(G); if (fresh) near();
  panel(e && e.t === 'win' ? 'You got out. You earn ' + (G.pay + G.credits).toLocaleString() + ' credits.' : e && e.t === 'fight' ? foeTalk(e) : fresh && c.kind === G.job ? 'This is it.' : fresh && c.kind === 'safe' ? 'There’s a safe in here. It takes the triangle and the circle pieces.' : G.goal ? 'Get back to the green door.' : '');
}
function act(a) {
  if (busy || !G) return; let r;
  if (a.startsWith('open')) { const d = R.openable(G)[+a.slice(4)]; if (!d) return; r = R.draw(G, d); if (!r) { panel('Nothing fits here. This door is jammed.'); return; } offer = { ...r, i: 0 }; near(); panel((r.roll ? 'You rolled a ' + r.roll + ': ' + name(r.id) + ([2, 4].includes(r.roll) ? ', with a guard.' : '.') : 'You drew ' + name(r.id) + '.') + (r.f.length > 1 ? ' Turn it if you like, then lay it.' : '')); }
  else if (a === 'home') walk(R.key(G.home));
  else if (a === 'turn') { offer.i = (offer.i + 1) % offer.f.length; near(); panel(); }
  else if (a === 'lay') { R.settle(G, offer, offer.i); const c = G.cards[offer.id], hall = offer.roll, k = Object.values(c.doors).find(q => R.KEYS.includes(q)); offer = null; panel(k ? 'It has ' + (k === 'O' ? 'an ' : 'a ') + R.NAME[k] + ' door.' + (G.keys.includes(k) ? ' You have the key.' : ' You need the ' + R.NAME[k] + ' key card.') : hall ? 'Halls are free. Keep going.' : 'Tap a blue square to walk in, or end your turn.'); }
  else if (a === 'kill' || a === 'bomb') { r = R.kill(G, a === 'bomb'); panel(r.e.n + ' is down.' + keyTalk(r) + (r.piece ? ' They had the ' + r.piece + ' piece for the safe.' : '') + (r.drop ? ' They drop ' + (r.drop > 2 ? 'four' : 'two') + ' ammo.' : '')); }
  else if (a === 'sneak') { r = R.sneak(G); panel('You rolled a ' + r.roll + '. ' + (r.ok ? 'You slip past them.' : 'They’ve seen you! ' + r.e.n + ', ' + r.e.life + ' life.')); }
  else if (a === 'flee') { r = R.flee(G); at = [...G.at]; near(); panel('You got away. ' + r.e.n + ' is still in there' + (G.soldiers && G.soldiers.has(R.cardAt(G, ...G.at).id) || G.keys.length > 2 ? '.' : '.')); }
  else if (a === 'hurt') { r = R.hurt(G); at = [...G.at]; if (!G.over) near(); panel(G.over ? r.e.n + ' got you. No pay.' : 'You fall back and lose ' + (r.n > 1 ? r.n + ' lives.' : 'a life.')); }
  else if (a.startsWith('take:')) { R.take(G, a.slice(5)); panel('Packed.'); }
  else if (a === 'end') { R.end(G); panel(G.fixed ? 'Your turn. Walk into a new room, or search this one.' : 'Your turn. Green circles are doors you can open.'); }
  else if (a === 'loot') { r = R.loot(G); panel(r.t === 'goal' ? { capture: 'Target captured. ', rescue: 'Hostage freed. ', destroy: 'Charge set. ' }[G.job] + 'Get back to the green door.' : r.t === 'safe' ? 'The safe opens: ' + { rifle: 'a Rail Rifle. Your rolls hit on one lower.', charge: 'a Breaching Charge. It opens one locked door without a key.', belt: 'a Shield Belt. Two more lives.' }[r.got] : r.t === 'search' ? (r.full ? 'Your pack is full, so it’s on the floor. ' : '') + { care: 'You found a care kit.', grenade: 'You found a stun grenade.', credits: 'You found 500 credits.', empty: 'Nothing here.', alarm: 'You set off the alarm! ' + (G.fight ? foeTalk(G.fight) : ''), ammo: 'You found ammo.', triangle: 'You found the triangle key piece. It’s for the safe.', circle: 'You found the circle key piece. It’s for the safe.' }[r.got] : 'You take it.'); }
  else if (a === 'charge') { R.blast(G, R.locked(G)[0]); panel('The door is open.'); }
  else if (a === 'lift') { r = R.lift(G); whole(); panel('The lift goes to ' + name(r.id) + '. Walk through the lift by the green door.'); }
}
el.acts.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled && !watch) act(b.dataset.a); };
el.items.onclick = e => {
  const b = e.target.closest('button'); if (!b || b.disabled || busy || watch || !G) return; const i = b.dataset.i;
  if (b.dataset.w === 'ship') { if (R.load(G, i)) panel('Packed: ' + R.ITEM[i] + '.'); } else if (R.docked(G)) { if (i === 'care' && G.life < G.max) { R.use(G, 'care'); panel('One life back.'); } else if (R.store(G, i)) panel('Back in your ship: ' + R.ITEM[i] + '.'); }
  else if (i === 'care' && G.life < G.max && R.use(G, 'care')) panel('One life back.'); else if (R.leave(G, i)) panel('You leave it here: ' + R.ITEM[i] + '.');
};
const zoom = (f, x = W / 2, y = H / 2) => { const a = (x - ox) / z, b = (y - oy) / z; z = Math.min(60, Math.max(2, z * f)); ox = x - a * z; oy = y - b * z; draw(); }; 
// ---- touch: a tap walks; tapping a green door walks to it
const pts = new Map(); let moved = 0, pinch = 1; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, pos(e)); if (pts.size === 1) moved = 0; else { moved = 99; pinch = gap(); } });
cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; const p = pos(e); pts.set(e.pointerId, p); if (pts.size === 1) { moved += Math.hypot(p[0] - q[0], p[1] - q[1]); if (moved > 7) { ox += p[0] - q[0]; oy += p[1] - q[1]; draw(); } } else { const [a, b] = [...pts.values()], g = gap(); zoom(g / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = g; } });
const up = e => {
  if (!pts.delete(e.pointerId) || pts.size || e.type !== 'pointerup' || moved > 7 || !G || busy || watch || offer || G.fight || G.over) return; const [px, py] = pos(e), fx = (px - ox) / z, fy = (py - oy) / z, seen = R.reach(G); let k = R.key([Math.floor(fx), Math.floor(fy)]);
  const d = R.doors(G).filter(q => !q.to && !q.shut && R.pass(G, q)).map(q => ({ q, n: Math.hypot(q.x - fx, q.y - fy) })).sort((a, b) => a.n - b.n)[0]; if (d && d.n * z < Math.max(24, z * 1.2)) { const s = R.sides(d.q).map(R.key).filter(s => seen.has(s)).sort((a, b) => seen.get(a).d - seen.get(b).d)[0]; if (s) k = s; }
  if (G.goal && Math.hypot(G.home[0] + .5 - fx, G.home[1] + .5 - fy) * z < 30 && seen.has(R.key(G.home))) k = R.key(G.home);
  if (k === R.key(G.at)) return; if (seen.has(k)) walk(k); else { let b = null; for (const s of seen.keys()) { const [x, y] = s.split(',').map(Number), n = Math.hypot(x + .5 - fx, y + .5 - fy); if (n < 1.6 && (!b || n < b.n)) b = { n, s }; } if (b && b.s !== R.key(G.at)) walk(b.s); }
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016), ...pos(e)); }, { passive: false });
new ResizeObserver(size).observe(cv); size();
// show one pilot's boarding; watching means the computer is playing it
function set(g, img, o = {}) { run++; busy = false; offer = null; G = g; watch = !!o.watch; if (!G) { draw(); return; } at = [...G.at]; tok = new Image(); tok.onload = draw; tok.src = img; size(); near(); panel(o.say || (G.turns > 1 ? '' : G.fixed ? 'Pack your gear, then tap a blue square to walk. The dark rooms are ones you haven’t been in yet.' : 'Pack your gear, then tap a blue square to walk. Stand at a door to open it and roll the hall.')); }
async function auto() {                                                          // the computer plays out its turn on the board
  const id = run; for (let i = 0; i < 60 && G && !G.over; i++) {
    const x = R.plan(G); if (!x || x.do === 'end' || x.do === 'stuck') return true;
    if (x.do === 'go') await walk(x.k); else if (x.do === 'open') { act('open' + R.openable(G).findIndex(d => d.x === x.d.x && d.y === x.d.y)); await wait(550); if (id !== run) return false; if (offer) { offer.i = Math.floor(Math.random() * offer.f.length); act('lay'); } }
    else if (x.do === 'use') { if (x.i === 'care') { R.use(G, 'care'); panel('One life back.'); } } else if (x.do === 'stock') { R.stock(G); panel(''); } else if (x.do === 'take') act('take:' + x.i); else if (x.do === 'leave') { R.leave(G, x.i); panel(''); } else act(x.do);
    if (id !== run) return false; await wait(450); if (id !== run) return false;
  } return true;
}
return { set, act, auto, near, whole, zoom, draw, panel, get G() { return G; }, get busy() { return busy; }, get offer() { return offer; }, screen: k => { const b = cv.getBoundingClientRect(), [x, y] = k.split(',').map(Number); return [b.left + ox + (x + .5) * z, b.top + oy + (y + .5) * z]; } };
};
