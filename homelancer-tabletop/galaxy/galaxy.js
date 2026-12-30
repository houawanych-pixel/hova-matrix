// The galaxy: 121 star system boards, drawn from the digital game's own layout (data.js).
(() => {
const G = window.GALAXY, $ = s => document.querySelector(s), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), V = '?v=1.00';
const COL = { Unity: '#6fb8ff', Imperium: '#ff5c56', Liberator: '#50d2c8', Savagers: '#ff7832', Elyza: '#7d9cff', Covenant: '#b478ff', Solarion: '#ffbe46', Orion: '#4fc07a', Neutral: '#a9b4c0', Void: '#5a6472', Hidden: '#d8dee6', Heart: '#ffffff', Enemy: '#c0304a' };
const RIVAL = { Unity: 'Imperium', Imperium: 'Unity', Liberator: 'Savagers', Savagers: 'Liberator', Elyza: 'Covenant', Covenant: 'Elyza', Solarion: 'Orion', Orion: 'Solarion' };
const SIDE = [['Unity', 'Liberator', 'Elyza', 'Solarion'], ['Imperium', 'Orion', 'Covenant', 'Savagers']];
// Hostile factions: name, ship picture, and what the owner's own lore says about them
const FOE = { Solrath: ['Solrath', 'Solrath', 'Black and blood red. They come from the Void System.'], Gadversee: ['Gadversee', 'Gadversee', 'A fungal hive in dark armor with glowing green growths.'], Arctides: ['Arctides', 'Arctides', 'Ice elves in white and ice-blue armor.'], Cybermorph: ['Cybermorphs', 'Cybermorph', 'Gigantic living robots. They eat stations and planets, and they all belong to Omicron.'], Phenom: ['Phenom', 'Phenom', 'Pale skin, white hair and black armor.'], Kaijurai: ['Kaijurai', 'Kaijurai', 'Humans in fur, scars and chains, who ride titan beasts.'], Nexus: ['Nexus Collective', 'NexusCollective', 'Scientists with holograms and drones.'], Unknown: ['The Unknown', 'Unknown', 'Ships of black glass and shapes that shouldn’t be possible.'], Exile: ['Exiled Fleet', 'ExiledFleet', 'Refugees in torn cloth and salvaged gear.'], Celeste: ['Celestine Choir', 'CelestineChoir', 'Porcelain and gold ships with lavender halos.'], Zard: ['Zard Brood-Lords', 'ZardBrood', 'Ships covered in black and olive scales.'], Voidborn: ['Voidborn', 'Voidborn', 'Mystics in black robes with a violet void glow.'], Nether: ['Nether Court', 'NetherCourt', 'Gothic ships of black iron and bone.'], Yezer: ['Yezer Dominion', 'YezerDominion', 'Black crescent ships in hot pink and rose gold.'], CorsairPirates: ['Corsair Pirates', 'CorsairPirates', 'Raider clans in patched ships with skull prows. Their boss is the Corsair King.'], Creators: ['The Prometheans', 'Creators', 'Giant warriors who grow living weapons. Their ships are bone, lit from inside.'], DriftTamers: ['Drift Tamers', 'DriftTamers', 'Beast tamers who ride void rays with fortresses for saddles.'], EnforcerSyndicate: ['Enforcer Syndicate', 'EnforcerSyndicate', 'A cyber gang boss and his flying biker gang.'], HeartWardens: ['Heart Wardens', 'HeartWardens', 'Guardians of the center of the galaxy.'], HollowRequiem: ['Hollow Requiem', 'HollowRequiem', 'A haunted fleet of wrecked, ghostly ships.'], Hollowfang: ['Hollowfang', 'Hollowfang', 'A rival clan of bounty hunters.'], IronHalo: ['Iron Halo', 'IronHalo', 'A company of mercenaries.'], RogueDrones: ['Rogue Drones', 'RogueDrones', 'An old automated defense that went rogue.'] };
const main = s => s.f in RIVAL, col = s => COL[main(s) ? s.f : s.f] || '#888', who = s => main(s) ? s.f : s.h ? FOE[s.h][0] : { Neutral: 'Neutral', Void: 'Empty space', Hidden: 'Hidden', Heart: 'The center of the galaxy', Enemy: 'Hostile' }[s.f] || s.f;
const the = n => (/^(Imperium|Savagers)$/.test(n) ? 'the ' : '') + n, ink = s => s.f === 'Enemy' ? '#ff8095' : col(s), codeOf = s => 'HL-' + s.t, cap = s => /capital|home$/.test(s.r || '');
const line = s => 'Galaxy ' + s.t + '  ·  ' + (s.f === 'Heart' ? 'Center of the galaxy' : s.f === 'Hidden' ? 'Hidden system' : s.f === 'Void' ? 'Empty space' : who(s) + (main(s) ? s.r === 'capital' ? ' capital' : ' space' : s.f === 'Neutral' ? ' space' : /home$/.test(s.r) ? ' home, hostile' : ', hostile'));

/* ---- the board: a baked sky with the sun, clouds and worlds, and everything else drawn sharp on top */
const f = v => +v.toFixed(3);
function art(k, six) {
  const s = G[k], o = [], I = s.i, sun = I.find(i => i.k === 'u');
  o.push(`<image href="sky/${k}.webp${V}" width="10" height="10"/>`);
  o.push('<g fill="none" stroke="#5fd7ff">' + `<path stroke-width=".002" stroke-opacity=".16" d="${Array.from({ length: 47 }, (_, i) => { const v = f((i + 1) * 10 / 48); return `M${v} 0V10M0 ${v}H10`; }).join('')}"/>` + `<path stroke-width=".006" stroke-opacity=".34" d="${Array.from({ length: 11 }, (_, i) => `M${i} 0V10M0 ${i}H10`).join('')}"/>`);
  for (const p of I.filter(i => i.k === 'p')) o.push(`<circle cx="${sun.x}" cy="${sun.y}" r="${f(Math.hypot(p.x - sun.x, p.y - sun.y))}" stroke-width=".008" stroke-opacity=".5" stroke-dasharray=".06 .05"/>`);
  o.push('</g>');
  for (const c of I.filter(i => i.k === 'c')) o.push(`<circle cx="${c.x}" cy="${c.y}" r="${c.R}" fill="none" stroke="${c.col}" stroke-opacity=".8" stroke-width=".009" stroke-dasharray=".07 .05"/>`);
  for (const [a, b, c, d] of ['Enemy', 'Void', 'Hidden', 'Heart'].includes(s.f) ? [] : s.l) {   // enemy systems have no trade lanes (owner, Dec 29, 2026)
    const L = Math.hypot(c - a, d - b) || 1, x = -(d - b) / L * .02, y = (c - a) / L * .02; o.push(`<path d="M${f(a + x)} ${f(b + y)}L${f(c + x)} ${f(d + y)}M${f(a - x)} ${f(b - y)}L${f(c - x)} ${f(d - y)}" stroke="#78e6ff" stroke-opacity=".9" stroke-width=".009" stroke-dasharray=".045 .03"/>`); }
  o.push('<g fill="#5fd7ff" fill-opacity=".62" font-size=".068">' + Array.from({ length: 100 }, (_, i) => `<text x="${i % 10 + .03}" y="${(i / 10 | 0) + .085}" stroke-width=".012">${'ABCDEFGHIJ'[i % 10]}${(i / 10 | 0) + 1}</text>`).join('') + '</g>');
  for (const j of I.filter(i => i.k === 'j')) o.push(`<path d="M${j.x} ${f(j.y - .045)}l.045 .045l-.045 .045l-.045 -.045z" fill="#08192d" stroke="#78e6ff" stroke-width=".009"/>`);
  for (const g of I.filter(i => i.k === 'g')) o.push(`<image href="st/${g.w ? 'warp' : 'jump'}.webp${V}" x="${f(g.x - .2)}" y="${f(g.y - .2)}" width=".4" height=".4"/>`);
  for (const t of I.filter(i => i.k === 's')) o.push(`<image href="st/${t.art}.webp${V}" x="${f(t.x - t.z)}" y="${f(t.y - t.z)}" width="${t.z * 2}" height="${t.z * 2}"/>`);
  for (const i of I) { // leader line for a name that had to sit away from its place
    const [x, y, w] = i.b, h = i.s ? .178 : .095, px = Math.max(x, Math.min(i.x, x + w)), py = Math.max(y, Math.min(i.y, y + h)), d = Math.hypot(px - i.x, py - i.y), r = { u: .3, p: .3, s: i.z, g: .2, j: .05, c: i.R || 0, b: .33 }[i.k];
    if (d > r + .2 && i.k !== 'c') { const a = r / d; o.push(`<path d="M${f(i.x + (px - i.x) * a)} ${f(i.y + (py - i.y) * a)}L${f(px)} ${f(py)}" stroke="#d6f3ff" stroke-opacity=".75" stroke-width=".007"/>`); }
    const c = i.k === 'g' ? i.w ? '#a5c8ff' : '#aaffbe' : i.k === 'u' ? '#ffe6b4' : '#f0faff', m = f(x + w / 2);
    const t = `<text class="t" x="${m}" y="${f(y + .082)}" font-size=".095" text-anchor="middle" fill="${c}">${esc(i.n.toUpperCase())}</text>` + (i.s ? `<text x="${m}" y="${f(y + .16)}" font-size=".066" text-anchor="middle" fill="#5fd7ff">${esc(i.s)}</text>` : '');
    o.push(i.to ? `<a href="#${i.to}" aria-label="Gate to ${esc(G[i.to].n)}"><circle cx="${i.x}" cy="${i.y}" r=".26" fill="transparent"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>${t}</a>` : t);
  }
  o.push(`<text class="t" x="5" y=".36" font-size=".24" text-anchor="middle" fill="#f0faff" stroke-width=".04">${esc(s.n.toUpperCase())}</text><text x="5" y=".52" font-size=".078" text-anchor="middle" fill="#5fd7ff" xml:space="preserve">${esc(line(s))}</text>`);
  o.push('<text class="t" x="9.9" y="9.83" font-size=".11" text-anchor="end" fill="#f0faff">HOMELANCER</text><text x="9.9" y="9.93" font-size=".072" text-anchor="end" fill="#5fd7ff">homelancergame.com</text>');
  if (six === false && HERE.img && HERE.k === k) o.push(`<g aria-label="You are here"><circle cx="${f(HERE.x)}" cy="${f(HERE.y)}" r=".2" fill="none" stroke="#ffd440" stroke-width=".03"/><image href="../markers/${HERE.img}.webp${V}" x="${f(HERE.x - .2)}" y="${f(HERE.y - .32)}" width=".4" height=".4"/></g>`);
  if (six) o.push('<path d="M3.3333 0V10M6.6667 0V10M0 5H10" stroke="#ffd440" stroke-width=".02" stroke-dasharray=".12 .08" fill="none"/>');
  return o.join('');
}
const svg = (k, box, six) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" ${six === undefined ? 'preserveAspectRatio="none"' : `role="img" aria-label="Board of the ${esc(G[k].n)} star system"`}>${art(k, six)}`;

window.GALAXYART = { art, line, who, col, the, COL, V, esc }; if (!$('#sys')) return;                       // the campaign draws the same boards
/* ---- where you are: the game saved on this phone, or Solara, where everybody starts */
const HERE = (() => { const d = { k: 'solara', x: 5, y: 5, img: null }; try { const o = JSON.parse(localStorage.getItem('hl-tabletop-solara')), g = JSON.parse(o.g), p = g.P[g.turn] && g.P[g.turn].human ? g.P[g.turn] : g.P.find(q => q.human) || g.P[0], k = p.sys || g.where || 'solara'; if (G[k] && p.c >= 0) return { k, x: (p.c + .5) / 4.8, y: (p.r + .5) / 4.8, img: p.img, n: p.name }; } catch (e) {} return d; })(), MV = window.MAPVIEW;
/* ---- the galaxy map */
let pick = '';
const order = Object.keys(G).sort((a, b) => +G[a].t.slice(1) - +G[b].t.slice(1) || G[a].t.charCodeAt(0) - G[b].t.charCodeAt(0));
$('#grid').innerHTML = order.map(k => { const s = G[k], c = s.t.charCodeAt(0) - 65, r = +s.t.slice(1) - 1; return `<button data-k="${k}" class="${cap(s) ? 'home' : ''}" style="--c:${col(s)};--p:${c * 10}% ${r * 10}%" aria-label="${s.t}, ${esc(s.n)}, ${esc(who(s))}"><b>${s.t}</b><span>${esc(s.n)}</span></button>`; }).join('');
const GR = [...Object.keys(RIVAL), 'Enemy', 'Neutral', 'Void', 'Hidden', 'Heart'], NAME = { Enemy: 'Hostile', Void: 'Empty space', Heart: 'The Heart' };
$('#key').innerHTML = GR.map(g => `<button data-f="${g}" aria-pressed="false" style="--c:${COL[g]}"><i></i>${NAME[g] || g} ${order.filter(k => G[k].f === g).length}</button>`).join('');
function filter() { const q = $('#q').value.trim().toLowerCase(), hit = k => { const s = G[k]; return (!pick || s.f === pick) && (!q || (s.n + ' ' + s.t + ' ' + who(s)).toLowerCase().includes(q)); }, on = q || pick, l = order.filter(hit);
  document.querySelectorAll('#grid button').forEach(b => b.classList.toggle('dim', !!on && !hit(b.dataset.k))); document.querySelectorAll('#key button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === pick));
  $('#found').innerHTML = on ? `<p>${l.length} ${l.length === 1 ? 'system' : 'systems'}</p><ul class="rows">${l.map(k => `<li><button data-k="${k}">${esc(G[k].n)}<span>${G[k].t}, ${esc(who(G[k]))}</span></button></li>`).join('')}</ul>` : ''; }
$('#q').addEventListener('input', filter); $('#key').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { pick = pick === b.dataset.f ? '' : b.dataset.f; filter(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) location.hash = b.dataset.k; });

/* ---- one system */
let cur = '', six = false, vb = [0, 0, 10];
const home = () => { if (MV.whole) { vb = [0, 0, 10]; view(); return; } const q = HERE.k === cur ? HERE : { x: 5, y: 5 }; vb = [q.x - 2.2, q.y - 2.2, 4.4]; clamp(); };   // the view you picked
const near = () => { const w = $('.gridwrap'), b = $(`#grid [data-k="${HERE.k}"]`); $('#gal').classList.toggle('near', !MV.whole); if (!MV.whole && w.clientWidth) { w.scrollLeft = b.offsetLeft + b.offsetWidth / 2 - w.clientWidth / 2; w.scrollTop = b.offsetTop + b.offsetHeight / 2 - w.clientHeight / 2; } };
const view = () => { const s = $('#board svg'); if (s) s.setAttribute('viewBox', `${f(vb[0])} ${f(vb[1])} ${f(vb[2])} ${f(vb[2])}`); $('#board').classList.toggle('z', vb[2] < 9.99); };
const clamp = () => { vb[2] = Math.max(1.6, Math.min(10, vb[2])); vb[0] = Math.max(0, Math.min(10 - vb[2], vb[0])); vb[1] = Math.max(0, Math.min(10 - vb[2], vb[1])); view(); };
const draw = () => { $('#board').innerHTML = svg(cur, '0 0 10 10', six) + '</svg>'; view(); };
const rows = (h, a) => a.length ? `<h3>${h}</h3><ul class="rows">${a.join('')}</ul>` : '';
function info(k) { const s = G[k], I = s.i, foe = s.h && FOE[s.h], R = RIVAL[s.f], ally = R && SIDE.find(x => x.includes(s.f)).filter(n => n !== s.f), li = (n, t) => `<li><div>${esc(n)}<span>${esc(t)}</span></div></li>`, play = { solara: 1, veranthos: 1 }[k];
  let h = `<h2>${esc(s.n)}</h2><p class="who" style="--c:${ink(s)}">${esc(line(s).replace(/ {2}· {2}/, ', '))}</p>`;
  if (R) h += `<p>${s.f === 'Imperium' || s.f === 'Savagers' ? 'The ' : ''}${s.f} ${s.f === 'Savagers' ? 'control' : 'controls'} this system. The rival is ${the(R)}. Allies are ${ally.map(the).join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>`;
  if (foe) h += `<img class="ship" src="ships/${foe[1]}.webp${V}" alt="${esc(foe[0])} ship" loading="lazy"><p>${esc(foe[2])}</p><p>They’re always hostile. There’s no deal to make and no leader to capture. Get aboard their ship and blow it up.</p>`;
  else if (s.f === 'Enemy') h += '<p>Hostile space. No faction has claimed it yet.</p>';
  if (play) h += `<a class="go" href="../play/?where=${k}">Play ${esc(s.n)}</a>`;
  h += rows('Gates', I.filter(i => i.k === 'g').map(i => `<li><button data-k="${i.to}">${esc(G[i.to].n)}<span>${i.w ? 'Warp' : 'Jump'} gate, ${G[i.to].t}, ${esc(who(G[i.to]))}</span></button></li>`));
  h += rows('Worlds', I.filter(i => i.k === 'p').map(i => li(i.n, i.s.replace(' · ', ', ')))) + rows('Stations', I.filter(i => i.k === 's').map(i => li(i.n, i.s))) + rows('Clouds and rocks', I.filter(i => i.k === 'c' || i.k === 'b').map(i => li(i.n, i.s)));
  return h; }
function route() { const k = location.hash.slice(1); cur = G[k] ? k : ''; $('#gal').hidden = !!cur; $('#sys').hidden = !cur; $('#back').textContent = cur ? '← Galaxy' : '← Tabletop'; $('#back').href = cur ? '#' : '../'; $('#h1').textContent = cur ? G[cur].n : 'The Galaxy'; document.title = (cur ? G[cur].n + ' star system' : 'The Galaxy') + ' | Homelancer Tabletop';
  if (cur) { vb = [0, 0, 10]; draw(); home(); $('#info').innerHTML = info(cur); } else near(); scrollTo(0, 0); }
addEventListener('hashchange', route);
$('#six').onclick = () => { six = !six; $('#six').setAttribute('aria-pressed', six); draw(); }; MV.bind($('#me'), $('#whole'), home); MV.bind($('#gme'), $('#gwhole'), near); $(`#grid [data-k="${HERE.k}"]`).classList.add('here'); addEventListener('resize', () => { if (!cur) near(); });
const CARD = i => { const c = i % 3, r = i / 3 | 0; return [c * 10 / 3, r * 5, 10 / 3, 5]; };
function pages(k) { const s = G[k]; $('#pages').innerHTML = [0, 1, 2, 3, 4, 5].map(i => { const [x, y, w, h] = CARD(i); return svg(k, `${x} ${y} ${w} ${h}`) + `<text x="${f(x + .1)}" y="${f(i < 3 ? y + .2 : y + h - .1)}" font-size=".06" fill="#82d2ff">${esc(s.n)} ${i + 1} of 6, ${codeOf(s)}-${i + 1}</text></svg>`; }).join(''); return Promise.all([...document.querySelectorAll('#pages image')].map(m => new Promise(d => { const q = new Image; q.onload = q.onerror = d; q.src = m.getAttribute('href'); }))); }
$('#print').onclick = async () => { await pages(cur); print(); };
addEventListener('beforeprint', () => { if (cur && !$('#pages').innerHTML.includes('sky/' + cur + '.')) pages(cur); });
/* pinch, drag, wheel */
const B = $('#board'), P = new Map; let last = null, moved = 0; const at = e => { const b = B.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
const zoom = (q, z) => { const n = Math.max(1.6, Math.min(10, vb[2] * z)); vb[0] += q[0] * (vb[2] - n); vb[1] += q[1] * (vb[2] - n); vb[2] = n; clamp(); };
B.addEventListener('pointerdown', e => { P.set(e.pointerId, at(e)); if (P.size === 1) moved = 0; last = null; });
B.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; const was = P.get(e.pointerId), q = at(e); P.set(e.pointerId, q); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (last) zoom([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], last / d); last = d; moved = 1; } else if (vb[2] < 9.99) { moved += Math.hypot(q[0] - was[0], q[1] - was[1]); vb[0] -= (q[0] - was[0]) * vb[2]; vb[1] -= (q[1] - was[1]) * vb[2]; clamp(); } });
for (const n of ['pointerup', 'pointercancel', 'pointerleave']) B.addEventListener(n, e => { P.delete(e.pointerId); last = null; });
B.addEventListener('click', e => { if (moved > .02) { e.preventDefault(); e.stopPropagation(); } }, true);
B.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
B.addEventListener('dblclick', e => zoom(at(e), vb[2] > 5 ? .45 : 10)); B.addEventListener('wheel', e => { if (e.ctrlKey || vb[2] < 9.99 || e.deltaY < 0) { e.preventDefault(); zoom(at(e), e.deltaY > 0 ? 1.15 : .87); } }, { passive: false });
window.GALAXYPAGE = { G, line, who, pages, art, get cur() { return cur; } };
filter(); route();
})();
