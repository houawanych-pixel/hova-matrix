// New Terra: his seamless 3 x 3 map with the docks and facilities on it. Used by its own page and by Play Solara when you land.
window.TERRA = (() => {
  const SECTORS = ['Open Ocean', 'Coastal City', 'Desert', 'Mountains', 'Capital City', 'Forest', 'Ice Sheet', 'Industrial Zone', 'Red Canyon'];
  // x, y: where the building stands; the name goes under it. All in parts of a hundred of the map.
  const SITES = [{ id: 'mine', n: 'Old Mine', side: 'Elyza', l: 1, x: 25.4, y: 14.5 }, { id: 'shaft', n: 'Foundry Shaft', side: 'Elyza', l: 2, x: 43, y: 16 }, { id: 'cold', n: 'Cold Store', side: 'Elyza', l: 3, x: 92, y: 12 }, { id: 'port', n: 'Port Meridian', side: 'Unity', l: 0, x: 43, y: 49 }, { id: 'dome', n: 'Research Dome', side: 'Unity', l: 1, x: 55.8, y: 52.5 }, { id: 'shaft2', n: 'Foundry Shaft', side: 'Unity', l: 2, x: 75.5, y: 56.5 }, { id: 'relay', n: 'Relay Bunker', side: 'Unity', l: 3, x: 21.5, y: 87 }, { id: 'iron', n: 'Iron Foundry', side: 'Elyza', l: 0, x: 54.4, y: 85.5 }];
  const at = id => SITES.find(s => s.id === id), target = (rank, side = 'Elyza') => SITES.find(s => s.side === side && s.l === Math.min(rank, 2) + 1);   // Low, Medium and High missions go to Elyza's level 1, 2 and 3 facilities: a Unity mission sends you to the other side
  function pinch(el) {                                                                   // two fingers zoom, one finger drags once you're in close, double tap goes back
    const map = el.querySelector('.t-map'), pts = new Map(); let k = 1, x = 0, y = 0, g0 = 1, last = 0; const put = () => { const r = map.offsetWidth * (k - 1) / 2; x = Math.max(-r, Math.min(r, x)); y = Math.max(-r, Math.min(r, y)); map.style.transform = k > 1 ? 'translate(' + x + 'px,' + y + 'px) scale(' + k + ')' : ''; el.style.touchAction = k > 1 ? 'none' : 'pan-y'; };
    const zoom = (f, cx, cy) => { const b = el.getBoundingClientRect(), u = cx - b.left - b.width / 2, v = cy - b.top - b.height / 2, n = Math.max(1, Math.min(6, k * f)); x = u - (u - x) * n / k; y = v - (v - y) * n / k; k = n; put(); }, two = () => { const [a, b] = [...pts.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    el.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) g0 = two()[0]; else if (e.timeStamp - last < 280 && k > 1) { k = 1; x = y = 0; put(); } last = e.timeStamp; }); el.addEventListener('pointermove', e => { const q = pts.get(e.pointerId); if (!q) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [g, u, v] = two(); zoom(g / g0, u, v); g0 = g; } else if (k > 1) { x += e.clientX - q[0]; y += e.clientY - q[1]; put(); } });
    for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => pts.delete(e.pointerId)); el.addEventListener('wheel', e => { if (k === 1 && e.deltaY > 0) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * .0016), e.clientX, e.clientY); }, { passive: false }); el.addEventListener('dragstart', e => e.preventDefault()); put(); return () => { k = 1; x = y = 0; put(); };
  }
  function view(el, base) {
    el.classList.add('terra'); el.innerHTML = '<div class="t-map"><img class="t-img" src="' + base + 'new-terra/map.webp" alt="New Terra from above, nine sectors">' + SECTORS.map((n, i) => '<span class="t-sec" style="left:' + i % 3 * 100 / 3 + '%;top:' + Math.floor(i / 3) * 100 / 3 + '%"><b>' + 'ABC'[Math.floor(i / 3)] + (i % 3 + 1) + '</b> ' + n + '</span>').join('')
      + SITES.map(s => '<span class="t-pin ' + s.side.toLowerCase() + '" data-site="' + s.id + '" style="left:' + s.x + '%;top:' + s.y + '%"><i>' + (s.l || '⬢') + '</i>' + s.n + '</span>').join('') + '<img class="t-me" alt="" hidden></div>';
    const me = el.querySelector('.t-me'), put = s => { me.style.left = s.x + '%'; me.style.top = s.y + '%'; }, whole = pinch(el);
    return { land(img, col, id) { whole();                                                           // down at Port Meridian, then across to the facility
      el.querySelectorAll('.t-pin').forEach(p => p.classList.toggle('on', p.dataset.site === id)); el.classList.toggle('aim', !!id); me.src = img; me.style.borderColor = col; me.hidden = false; me.style.transition = 'none'; put(at('port')); void me.offsetWidth; me.style.transition = ''; if (id) requestAnimationFrame(() => put(at(id)));
    } };
  }
  function moon(el, base) {                                                              // Haven: one map, with his own names on it
    el.classList.add('terra'); el.innerHTML = '<div class="t-map"><img class="t-img" src="' + base + 'haven/map.webp" alt="Haven from above: Selene Colony, Haven Landing, Regolith Mine, craters, a ridge, polar ice and a canyon"><img class="t-me" alt="" hidden></div>'; el.querySelector('.t-map').classList.add('plain'); const me = el.querySelector('.t-me'), whole = pinch(el);
    return { land(img, col) { whole(); me.src = img; me.style.borderColor = col; me.style.left = '26.5%'; me.style.top = '69%'; me.hidden = false; } };
  }
  const plain = (el, src, alt) => { el.classList.add('terra'); el.innerHTML = '<div class="t-map plain"><img class="t-img" alt=""></div>'; const i = el.querySelector('img'); i.src = src; i.alt = alt; pinch(el); };   // any other world: one map with its names on it
  return { SECTORS, SITES, at, target, view, moon, plain };
})();
if (typeof module !== 'undefined') module.exports = window.TERRA;
