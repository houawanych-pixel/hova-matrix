// The room cards on a canvas, with one pilot's buttons. Used by the Boarding page and by Play Solara.
'use strict';
window.BOARDING = (el, opt = {}) => {
const R = window.ROOMS, $ = k => el[k], cv = el.board, cx = cv.getContext('2d'), V = '?v=0.40', base = opt.base || '';
const KC = { Y: '#ffd400', O: '#ff7a00', R: '#ff2222', P: '#a03cff' }, still = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(ok => setTimeout(ok, still ? Math.min(ms, 30) : ms));
const SFX = (n, w) => window.SOUND && window.SOUND.play(n, w), song = m => window.SOUND && window.SOUND.song(m);
let G = null, busy = false, watch = false, offer = null, tok = new Image(), W = 0, H = 0, dpr = 1, z = 12, ox = 0, oy = 0, raf = 0, at = [0, 0], run = 0; const pics = {};
const pic = id => { if (!pics[id]) { const i = pics[id] = new Image(); i.onload = draw; i.src = base + id + '.webp' + V; } return pics[id]; };
const cap = s => s[0].toUpperCase() + s.slice(1), name = id => G.cards[id].name;
// ---- board
function draw() { if (!raf) raf = requestAnimationFrame(paint); }
function put(p, a) { const i = pic(p.id.split('#')[0]), [w, h] = R.dims(p), A = p.t ? 4 : 12, C = p.t ? 4 : 8; cx.save(); cx.globalAlpha = a; cx.translate(ox + (p.x + w / 2) * z, oy + (p.y + h / 2) * z); cx.rotate(p.r * Math.PI / 2); if (i.complete && i.naturalWidth) cx.drawImage(i, -A * z, -C * z, 2 * A * z, 2 * C * z); else { cx.fillStyle = '#0f1d30'; cx.fillRect(-A * z, -C * z, 2 * A * z, 2 * C * z); } cx.strokeStyle = 'rgba(0,0,0,.6)'; cx.lineWidth = 1; cx.strokeRect(-A * z, -C * z, 2 * A * z, 2 * C * z); cx.restore(); }
function paint() {
  raf = 0; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.fillStyle = '#05080f'; cx.fillRect(0, 0, W, H); cx.imageSmoothingQuality = 'high';
  if (!G) { if (!opt.idle) return; const i = pic(opt.idle()), w = Math.min(W - 24, (H - 24) * 1.5); if (i.complete && i.naturalWidth) cx.drawImage(i, (W - w) / 2, (H - w / 1.5) / 2, w, w / 1.5); return; }
  for (const p of G.placed) { put(p, G.fixed && !G.state[p.id].seen ? .5 : 1); if (!G.peace && p.L) { const [w, h] = R.dims(p), t = Math.max(1.5, z * .22); cx.strokeStyle = ['', '#ffd400', '#ff7a00', '#ff2c2c', '#aa54ff'][p.L]; cx.lineWidth = t; cx.strokeRect(ox + p.x * z + t / 2, oy + p.y * z + t / 2, w * z - t, h * z - t); } }   // the deck color, like on the printed map
  if (G.fixed) for (const d of R.doors(G)) if (!d.to && d.key !== 'start') { const e = d.s % 2, w = e ? .8 : 2.6, h = e ? 2.6 : .8, x = ox + (d.x - (d.s === 1 ? w : d.s === 3 ? 0 : w / 2)) * z, y = oy + (d.y - (d.s === 2 ? h : d.s === 0 ? 0 : h / 2)) * z; cx.fillStyle = '#39424f'; cx.fillRect(x, y, w * z, h * z); cx.strokeStyle = '#0a0e15'; cx.lineWidth = Math.max(1, z * .12); cx.strokeRect(x, y, w * z, h * z); }   // on a set map a doorway to nowhere is a wall
  if (offer) { const p = { id: offer.id, ...offer.f[offer.i] }, [w, h] = R.dims(p); put(p, 1); cx.strokeStyle = '#ffd440'; cx.lineWidth = 4; cx.strokeRect(ox + p.x * z, oy + p.y * z, w * z, h * z); }
  if (!busy && !watch && !offer && !G.fight && !G.over) {
    const seen = R.reach(G), on = new Set([...seen.keys()].map(k => R.cardAt(G, ...k.split(',').map(Number)))), me = R.here(G); cx.strokeStyle = 'rgba(95,215,255,.85)'; cx.lineWidth = 2.5; for (const p of on) if (p !== me) { const [w, h] = R.dims(p); cx.strokeRect(ox + p.x * z + 2, oy + p.y * z + 2, w * z - 4, h * z - 4); }
    for (const d of R.doors(G)) if (!d.to && !d.shut && R.pass(G, d)) { const s = R.sides(d); if (!s.some(k => seen.has(R.key(k)))) continue; cx.fillStyle = '#5cf08c'; cx.beginPath(); cx.arc(ox + d.x * z, oy + d.y * z, Math.max(7, z * .62), 0, 7); cx.fill(); cx.strokeStyle = '#04130a'; cx.lineWidth = 2.5; cx.stroke(); cx.beginPath(); const q = Math.max(3.4, z * .3); cx.moveTo(ox + d.x * z - q, oy + d.y * z); cx.lineTo(ox + d.x * z + q, oy + d.y * z); cx.moveTo(ox + d.x * z, oy + d.y * z - q); cx.lineTo(ox + d.x * z, oy + d.y * z + q); cx.stroke(); }
  }
  for (const p of G.placed) { const s = G.state[p.id], c = G.cards[p.id]; if (!s.guards || s.boss && !G.purple && !s.seen) continue; const [w, h] = R.dims(p), x = ox + (p.x + w / 2) * z, y = oy + (p.y + h / 2) * z, q = Math.max(13, z * 1.5); cx.fillStyle = '#c81e1e'; cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(x, y, q, 0, 7); cx.fill(); cx.stroke(); cx.fillStyle = '#fff'; cx.font = '700 ' + Math.round(q * .72) + 'px HLD,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s.boss ? 'BOSS' : s.guards > 1 ? String(s.guards) : '!', x, y + 1, q * 1.7); }
  const x = ox + (at[0] + .5) * z, y = oy + (at[1] + .5) * z, s = Math.max(z * 2.6, 36); cx.strokeStyle = '#ffd440'; cx.lineWidth = 2.5; cx.strokeRect(ox + at[0] * z + 1, oy + at[1] * z + 1, z - 2, z - 2); if (tok.complete && tok.naturalWidth) cx.drawImage(tok, x - s / 2, y - s, s, s);
}
function size() { const r = cv.getBoundingClientRect(); if (!r.width) return; const cxw = W, cyh = H; W = r.width; H = r.height; dpr = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (!cxw) whole(); else { ox += (W - cxw) / 2; oy += (H - cyh) / 2; } draw(); }
function frame(x0, y0, x1, y1, cap = 30) { z = Math.min(cap, W / (x1 - x0), H / (y1 - y0)); ox = W / 2 - (x0 + x1) / 2 * z; oy = H / 2 - (y0 + y1) / 2 * z; draw(); }
const span = L => { const b = [1e9, 1e9, -1e9, -1e9]; for (const p of L) { const [w, h] = R.dims(p); b[0] = Math.min(b[0], p.x); b[1] = Math.min(b[1], p.y); b[2] = Math.max(b[2], p.x + w); b[3] = Math.max(b[3], p.y + h); } return b; };
function whole() { if (!G) return; const b = span(offer ? [...G.placed, offer.f[offer.i]] : G.placed); frame(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1); }
function near() { if (!G) return; const b = span([R.cardAt(G, ...at), ...(offer ? [offer.f[offer.i]] : [])]); frame(b[0] - 3, b[1] - 3, b[2] + 3, b[3] + 3); }
// ---- panel
const ACT = { search: 'Search this room', medbay: 'Take the care kit', armory: 'Take the rocket launcher', safe: 'Open the safe', goal: { capture: 'Capture the target', rescue: 'Free the hostage', destroy: 'Set the charge' } };
function panel(msg, die) {
  if (msg !== undefined) $('say').innerHTML = msg; el.acts.classList.toggle('duo', !!G.peace); song(G.over ? null : G.peace ? opt.mood && opt.mood() || 'station' : G.fight && G.fight.boss ? 'boss' : R.here(G).id.endsWith('30') ? 'bio' : 'dungeon');
  const c = R.spot(G); $('room').textContent = G.over === 'win' ? 'Mission done' : G.over ? 'You’re down' : name(c.id); const A = [], b = (k, t, m, off) => A.push('<button data-a="' + k + '"' + (m ? ' class="main"' : '') + (off ? ' disabled' : '') + '>' + t + '</button>');
  if (!busy && !watch && !G.over) {
    if (G.fight) {
      const o = R.odds(G), f = G.fight, w = o.w === 'mech' ? 'your mech’s laser' : 'the ' + R.GUNS[o.w].n, big = o.need > 3; b('fire', 'Fire ' + w + ', ' + (o.need < 2 ? 'you can’t miss' : o.need > 6 ? 'chip away at it' : o.need === 6 ? 'a 6 drops it' : o.need + ' or more drops it'), !(big && (o.rocket || o.bomb)));
      if (o.rocket) b('rocket', 'Fire a rocket, 50 damage. ' + R.count(G, 'rocket') + ' left', big); if (o.bomb) b('bomb', 'Throw a grenade, 30 damage. ' + R.count(G, 'grenade') + ' left', big && !o.rocket);
      if (R.canSneak(G)) b('sneak', 'Sneak past, ' + (R.SNEAK - (G.items.includes('stealth') ? 1 : 0)) + ' or more'); b('flee', o.cost ? 'Back out, lose ' + o.cost * 10 + ' HP' : 'Back out');
    }
    else {
      if (R.docked(G) && !G.stocked && G.ship.length && R.hands(G)) b('stock', G.carry ? 'Take the best ' + (G.carry > 1 ? G.carry + ' things' : 'thing') + ' from your ship' : 'Pack everything from your ship', 1); const fl = [...new Set(G.state[R.here(G).id].floor)]; for (const i of fl) b('take:' + i, R.room(G, i) ? 'Pick up: ' + R.ITEM[i] : R.ITEM[i] + ' is here. Your pack is full, tap a card to leave it', R.room(G, i), !R.room(G, i));
      if (G.goal && R.reach(G).has(R.key(G.home))) b('home', 'Go back to the green door', 1);
      const l = R.lootable(G); if (l) { if (l.t === 'safe' && !l.ok) b('x', 'Safe: you still need the ' + l.need.join(' and the ') + ' piece', 0, 1); else b('loot', l.t === 'goal' ? ACT.goal[G.job] : ACT[l.t], 1); }
      if (!G.goal) { for (const p of ahead()) b('to:' + p.id, (G.peace ? '' : 'Go to the ') + name(p.id) + (G.state[p.id].guards ? ', guarded' : ''), !G.peace); const d = nextDoor(); if (d) b('next', G.layers[d.L].halls ? 'Next door: roll a hall' : 'Next door: draw a room', 1); }
      for (const d of R.locked(G)) { b('x', d.lock === 'B' ? 'The boss has to go down first' : cap(R.NAME[d.lock]) + ' door. You need the ' + R.NAME[d.lock] + ' key card', 0, 1); if (d.lock !== 'B' && G.items.includes('charge') && !G.acted) b('charge', 'Blow the door with the Breaching Charge'); }
      if (R.noDoors(G) && !G.acted && !G.goal) b('lift', 'Take the lift to a new room', 1); if (G.acted && !opt.turns) b('end', 'Next turn', !A.some(s => s.includes('main')));
    }
  }
  const e = G.fight ? G.fight.e.k : null; $('foe').innerHTML = e ? '<img src="' + base + 'c-' + e + '.webp' + V + '" width="750" height="500" alt="' + R.FOES[e].n + '">' : '';
  $('acts').innerHTML = A.join(''); $('life').innerHTML = Array.from({ length: G.max }, (_, i) => '<i class="' + (i < G.life ? 'on' : '') + '"></i>').join(''); $('life').insertAdjacentHTML('beforeend', '<b>' + G.life * 10 + ' HP</b>'); $('life').setAttribute('aria-label', G.life * 10 + ' of ' + G.max * 10 + ' HP');
  $('keys').innerHTML = R.KEYS.map(k => '<i style="--k:' + KC[k] + '" class="' + (G.keys.includes(k) ? 'on' : '') + '">' + cap(R.NAME[k]) + '</i>').join('');
  const live = !G.over && !busy && !watch, dock = live && R.docked(G), full = live && !G.fight && G.state[R.here(G).id].floor.length > 0;
  const cards = (L, w, on) => [...new Set(L)].map(i => { const n = L.filter(k => k === i).length; return '<button class="cd" data-w="' + w + '" data-i="' + i + '"' + (on(i) ? '' : ' disabled') + ' aria-label="' + R.ITEM[i] + ', ' + n + '"><img src="' + base + 'c-' + i + '.webp' + V + '" width="750" height="500" alt="">' + (n > 1 ? '<b>x' + n + '</b>' : '') + '</button>'; }).join('');
  $('items').innerHTML = '<p class="cap">Your pack, ' + R.used(G) + ' of ' + R.SLOTS + ' slots' + (dock ? '. Tap to put back' : full ? '. Tap to leave a card here' : '') + '</p>' + cards(G.items, 'pack', i => dock || full || i === 'care' && live && G.life < G.max) + (dock ? '<p class="cap">In your ship. Tap to take' + (G.noship ? '. It pulls away when you go in' : '') + (G.carry ? '. Your armor lets you take ' + (R.hands(G) ? R.hands(G) + ' more' : 'no more') : '') + '</p>' + cards(G.ship, 'ship', i => R.room(G, i) && R.hands(G) > 0) : '') + (G.credits ? '<p class="cap">' + G.credits.toLocaleString() + ' credits found</p>' : '');
  $('left').textContent = G.peace ? '' : R.JOBS[G.job] + ' for ' + G.pay.toLocaleString() + ' credits. ' + (opt.turns ? '' : 'Turn ' + G.turns + ', ') + (G.fixed ? 'Set map.' : deckTalk()); if (opt.change) opt.change(G); draw();
}
const near1 = (seen, ks) => ks.filter(k => seen.has(k)).sort((a, b) => seen.get(a).d - seen.get(b).d)[0];
const inside = (seen, p) => near1(seen, [...seen.keys()].filter(k => R.cardAt(G, ...k.split(',').map(Number)) === p));
const TALK = { missions: 'Pick a board and roll your mission.', supplies: 'Missiles, mines and kits.', weapons: 'New cannons, and rifles for you. They take your old cannon in trade.', ship: 'Repairs, and bigger ships.', mech: 'Bigger mechs, and they take the hits for you.', med: 'Clean beds and quiet machines.', lounge: 'Pilots swap stories at the bar.', market: 'Four stalls, all shouting prices.', security: 'Two cells, both empty today.', customs: 'They wave your crates through.', hangar: 'Fighters sit on their pads, fuelled up.' };
function ahead() { if (G.peace) return G.placed.filter(p => p !== R.here(G) && !G.cards[p.id].tile); const seen = R.reach(G), me = R.here(G); return G.placed.filter(p => { const s = G.state[p.id], c = G.cards[p.id]; return p !== me && (!s.seen || s.guards || c.kind === G.job || c.kind === 'loot' && !s.done || c.kind === 'safe' && !s.done && R.SHAPES.every(k => G.items.includes(k))) && inside(seen, p); }).slice(0, 3); }
function nextDoor() { if (G.fixed || G.acted) return null; const seen = R.reach(G); let b = null; for (const d of R.doors(G)) if (!d.to && !d.shut && R.pass(G, d)) { const k = near1(seen, R.sides(d).map(R.key)); if (k && (!b || seen.get(k).d < b.n)) b = { d, k, n: seen.get(k).d }; } return b && Object.assign(b.d, { k: b.k }); }
async function through(d) {                                                      // walk to a door, roll the hall or draw the room behind it, and step in
  const id = run, k = d.k || near1(R.reach(G), R.sides(d).map(R.key)); if (!k) return; if (k !== R.key(G.at)) { await walk(k); if (id !== run || G.fight || G.over || R.key(G.at) !== k) return; }
  const q = R.openable(G).find(e => e.x === d.x && e.y === d.y); if (!q) { panel(G.acted ? 'A new room is your one action. End your turn first.' : ''); return; } const r = R.draw(G, q); if (!r) { panel('Nothing fits here. This door is jammed.'); return; }
  const say = r.hall ? 'You find the ' + name(r.id) + '. Guard roll, ' + r.eye + (r.n ? ': ' + (r.n > 1 ? r.n + ' guards.' : 'one guard.') : ': all clear.') : r.roll ? 'You rolled a ' + r.roll + ' and a ' + r.eye + ': ' + name(r.id) + (r.n ? ', ' + (r.n > 1 ? r.n + ' guards.' : 'one guard.') : ', all clear.') : 'You drew the ' + name(r.id) + '.'; SFX(r.roll || r.hall ? 'dice' : G.cards[r.id].kind === 'gate' ? 'gate' : 'door'); if (r.roll || r.hall) SFX('door', .7); offer = { ...r, i: Math.floor(Math.random() * r.f.length) }; busy = true; near(); panel(say); await wait(r.roll ? 750 : 1100); if (id !== run) return;
  R.settle(G, offer, offer.i); offer = null; busy = false; const e = R.doors(G).find(e => e.id === r.id && e.x === d.x && e.y === d.y), t = near1(R.reach(G), R.sides(e).map(R.key)), c = G.cards[r.id], lock = Object.values(c.doors).find(x => R.KEYS.includes(x)); if (t) await walk(t, say + (lock && c.kind === 'gate' ? G.keys.includes(lock) ? ' You have the key.' : ' You need the ' + R.NAME[lock] + ' key card.' : '')); else panel(say + ' You need the ' + R.NAME[e.lock] + ' key card.');
}
const COLOR = ['First', 'Yellow', 'Orange', 'Red', 'Purple'], deckTalk = () => { const k = (G.placed.find(p => p === R.here(G)) || {}).L || 0, l = G.layers[k], q = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); return COLOR[k] + ' deck: ' + (l.halls ? q(l.halls, 'hall') + ' to roll, then ' : '') + q(l.cards.length, 'room card') + '.'; };
const foeTalk = e => (e.roll ? 'You rolled a ' + e.roll + '. ' : '') + (e.e.mech ? 'You’re in your mech. ' : '') + (e.boss ? 'The boss! ' : '') + e.e.n + ', ' + (R.rankOf(R.FOES[e.e.k]) && !e.boss ? R.rankOf(R.FOES[e.e.k]) + ' rank, ' : '') + e.e.life + ' life' + (e.n > 1 ? ' each. There are ' + e.n + ' of them.' : '.');
const keyTalk = r => r.key === 'P' ? (r.boss ? ' The boss drops' : ' They drop') + ' the purple key card. Your target is behind the purple door.' : r.key ? ' They drop the ' + R.NAME[r.key] + ' key card.' : '';
async function walk(k, say = '') {
  const id = run, p = R.go(G, k); if (!p) return; busy = true; panel(); for (const q of p.length > 40 ? p.filter((_, i) => i % Math.ceil(p.length / 40) === 0 || i === p.length - 1) : p) { at = q; draw(); await wait(28); if (id !== run) return; }
  busy = false; at = [...G.at]; const fresh = !G.state[R.here(G).id].seen; if (fresh && !G.bossDown && !G.purple && G.state[R.here(G).id].L === 4) { G.purple = true; SFX('alarm', .4); say = 'You’re through the purple door. The boss is close.'; } const e = R.enter(G), c = R.spot(G); if (fresh) near(); if (e && e.t === 'win') SFX('win'); else if (e && e.t === 'fight') SFX(e.e.beast ? 'alien-roar' : e.e.mech ? 'mech' : 'alarm');
  panel(e && e.t === 'win' ? 'You got out. You earn ' + (G.pay + G.credits).toLocaleString() + ' credits.' : e && e.t === 'fight' ? (say ? say + ' ' : '') + foeTalk(e) + (e.e.beast ? ' It got out of the tank.' : '') : fresh && c.kind === G.job ? 'This is it.' : fresh && c.kind === 'safe' ? 'There’s a safe in here. It takes the triangle and the circle pieces.' : G.peace ? (c.tile ? '' : name(c.id) + '. ' + (TALK[c.svc] || 'Your ship is right outside.')) : G.goal ? 'Get back to the green door.' : say); if (G.peace) near();
}
function act(a) {
  if (busy || !G) return; let r;
  if (a.startsWith('open')) { const d = R.openable(G)[+a.slice(4)]; return d && through(d); }
  if (a === 'next') { const d = nextDoor(); return d && through(d); }
  if (a.startsWith('to:')) return walk(inside(R.reach(G), G.placed.find(p => p.id === a.slice(3))));
  if (a === 'stock') { R.stock(G); SFX('pickup'); panel('Packed.'); return; }
  if (a === 'home') walk(R.key(G.home));
  else if (a === 'fire' || a === 'bomb' || a === 'rocket') {
    r = R.fire(G, a === 'fire' ? 'laser' : a); const n = r.e.n; if (a === 'fire') { SFX('dice'); SFX(r.w === 'mech' ? 'cannon' : 'laser', .55); } else { if (a === 'rocket') SFX('rocket'); SFX('boom', a === 'rocket' ? .35 : 0); } if (r.dead) SFX(r.e.beast ? 'alien-hiss' : r.captured ? 'win' : 'pickup', 1.1); else if (r.hurt) SFX(r.e.beast ? 'alien-bite' : 'hurt', 1); else if (r.block) SFX('shield', 1); panel((r.roll ? 'You rolled a ' + r.roll + '. ' : a === 'rocket' ? 'Direct hit! ' : '') + r.dmg + ' damage. ' + (r.more ? 'One down, ' + r.more + ' to go.' : r.dead ? (r.captured ? 'You’ve got ' + n + '! Take them back to the green door.' : n + ' is down.') + keyTalk(r) + (r.piece ? ' They had the ' + r.piece + ' piece for the safe.' : '') + (r.drop ? ' You find two rockets.' : '') : G.over ? n + ' got you. No pay.' : n + ' has ' + r.left + ' life left' + (r.block || r.hurt ? ' and hits you back.' + (r.block ? ' Your mech takes ' + r.block * 10 + '.' : '') + (r.hurt ? ' You lose ' + r.hurt * 10 + ' HP.' : '') : '.')));
  }
  else if (a === 'sneak') { r = R.sneak(G); SFX('dice'); SFX(r.ok ? 'sneak' : 'alarm', .6); panel('You rolled a ' + r.roll + '. ' + (r.ok ? 'You slip past them.' : 'They’ve seen you! ' + r.e.n + ', ' + r.e.life + ' life.')); }
  else if (a === 'flee') { r = R.flee(G); at = [...G.at]; if (!G.over) near(); panel(G.over ? r.e.n + ' got you. No pay.' : 'You back out' + (r.n ? ' and lose ' + r.n * 10 + ' HP' : '') + '. ' + r.e.n + ' is still in there.'); }
  else if (a.startsWith('take:')) { R.take(G, a.slice(5)); SFX('pickup'); panel('Packed.'); }
  else if (a === 'end') { R.end(G); panel(G.fixed ? 'Your turn. Walk into a new room.' : 'Your turn.'); }
  else if (a === 'loot') { r = R.loot(G); SFX(r.got === 'alarm' ? 'alarm' : r.got === 'empty' ? 'click' : r.t === 'goal' ? 'win' : 'pickup'); panel(r.t === 'goal' ? { capture: 'Target captured. ', rescue: 'Hostage freed. ', destroy: 'Charge set. ' }[G.job] + 'Get back to the green door.' : r.t === 'safe' ? 'The safe opens: ' + { rifle: 'a Rail Rifle. Your laser does 20 more.', charge: 'a Breaching Charge. It opens one locked door without a key.', belt: 'a Shield Belt. 20 more HP.' }[r.got] : r.t === 'search' ? (r.full ? 'Your pack is full, so it’s on the floor. ' : '') + { care: 'You found a care kit.', grenade: 'You found a stun grenade.', credits: 'You found 500 credits.', empty: 'Nothing here.', alarm: 'You set off the alarm! ' + (G.fight ? foeTalk(G.fight) : ''), rocket: 'You found a rocket.' + (G.items.includes('launcher') ? '' : ' You need the launcher to fire it.'), triangle: 'You found the triangle key piece. It’s for the safe.', circle: 'You found the circle key piece. It’s for the safe.' }[r.got] : r.t === 'armory' ? 'You have the rocket launcher and two rockets.' : 'You take it.'); }
  else if (a === 'charge') { R.blast(G, R.locked(G)[0]); SFX('boom'); panel('The door is open.'); }
  else if (a === 'lift') { r = R.lift(G); SFX('lift'); whole(); panel('The lift by the green door goes to the ' + name(r.id) + '.'); }
}
el.acts.onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled && !watch) act(b.dataset.a); };
el.items.onclick = e => {
  const b = e.target.closest('button'); if (!b || b.disabled || busy || watch || !G) return; const i = b.dataset.i;
  if (b.dataset.w === 'ship') { if (R.load(G, i)) panel('Packed: ' + R.ITEM[i] + '.'); } else if (R.docked(G)) { if (i === 'care' && G.life < G.max) { R.use(G, 'care'); panel('10 HP back.'); } else if (R.store(G, i)) panel('Back in your ship: ' + R.ITEM[i] + '.'); }
  else if (i === 'care' && G.life < G.max && R.use(G, 'care')) panel('10 HP back.'); else if (R.leave(G, i)) panel('You leave it here: ' + R.ITEM[i] + '.');
};
const zoom = (f, x = W / 2, y = H / 2) => { const a = (x - ox) / z, b = (y - oy) / z; z = Math.min(60, Math.max(2, z * f)); ox = x - a * z; oy = y - b * z; draw(); }; 
// ---- touch: a tap walks; tapping a green door walks to it
const pts = new Map(); let moved = 0, pinch = 1; const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, pos(e)); if (pts.size === 1) moved = 0; else { moved = 99; pinch = gap(); } });
cv.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; const p = pos(e); pts.set(e.pointerId, p); if (pts.size === 1) { moved += Math.hypot(p[0] - q[0], p[1] - q[1]); if (moved > 7) { ox += p[0] - q[0]; oy += p[1] - q[1]; draw(); } } else { const [a, b] = [...pts.values()], g = gap(); zoom(g / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = g; } });
const up = e => {
  if (!pts.delete(e.pointerId) || pts.size || e.type !== 'pointerup' || moved > 7 || !G || busy || watch || offer || G.fight || G.over) return; const [px, py] = pos(e), fx = (px - ox) / z, fy = (py - oy) / z, seen = R.reach(G); let k = R.key([Math.floor(fx), Math.floor(fy)]);
  const d = R.doors(G).filter(q => !q.to && !q.shut && R.pass(G, q)).map(q => ({ q, n: Math.hypot(q.x - fx, q.y - fy) })).sort((a, b) => a.n - b.n)[0]; if (d && d.n * z < Math.max(24, z * 1.2) && near1(seen, R.sides(d.q).map(R.key))) { through(d.q); return; }
  if (G.goal && Math.hypot(G.home[0] + .5 - fx, G.home[1] + .5 - fy) * z < 30 && seen.has(R.key(G.home))) k = R.key(G.home);
  if (k === R.key(G.at)) return; if (seen.has(k)) { walk(k); return; } const c = R.cardAt(G, Math.floor(fx), Math.floor(fy)); if (!c) return; let b = null; for (const q of seen.keys()) { const [x, y] = q.split(',').map(Number); if (R.cardAt(G, x, y) !== c) continue; const n = Math.hypot(x + .5 - fx, y + .5 - fy); if (!b || n < b.n) b = { n, q }; } if (b && b.q !== R.key(G.at)) walk(b.q);
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016), ...pos(e)); }, { passive: false });
new ResizeObserver(size).observe(cv); size();
// show one pilot's boarding; watching means the computer is playing it
function set(g, img, o = {}) { run++; busy = false; offer = null; G = g; watch = !!o.watch; if (!G) { draw(); return; } at = [...G.at]; tok = new Image(); tok.onload = draw; tok.src = img; size(); near(); panel(o.say || (G.turns > 1 ? '' : G.fixed ? 'Pack your gear, then go. The dark rooms are ones you haven’t been in yet.' : 'Pack your gear, then go.')); }
async function auto() {                                                          // the computer plays out its turn on the board
  const id = run; for (let i = 0; i < 60 && G && !G.over; i++) {
    const x = R.plan(G); if (!x || x.do === 'end' || x.do === 'stuck') return true;
    if (x.do === 'go') await walk(x.k); else if (x.do === 'open') await through(x.d);
    else if (x.do === 'use') { if (x.i === 'care') { R.use(G, 'care'); panel('10 HP back.'); } } else if (x.do === 'stock') { R.stock(G); panel(''); } else if (x.do === 'take') act('take:' + x.i); else if (x.do === 'leave') { R.leave(G, x.i); panel(''); } else act(x.do);
    if (id !== run) return false; await wait(450); if (id !== run) return false;
  } return true;
}
return { set, act, auto, near, whole, zoom, draw, panel, get G() { return G; }, get busy() { return busy; }, get offer() { return offer; }, screen: k => { const b = cv.getBoundingClientRect(), [x, y] = k.split(',').map(Number); return [b.left + ox + (x + .5) * z, b.top + oy + (y + .5) * z]; } };
};
