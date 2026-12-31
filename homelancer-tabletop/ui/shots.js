// The widescreen picture above the buttons, and the place name on top of the map (owner, Dec 29, 2026)
(() => {
'use strict';
const at = document.currentScript.src.replace(/ui\/shots\.js.*$/, ''), V = '?v=1.01', turn = {}, last = {};
const PICS = { shootout: ['shootout', 'clash'], mechs: ['mechs'], boss: ['boss'], beast: ['beast'], rescue: ['rescue'], capture: ['capture'], destroy: ['charge'], loot: ['loot'], sneak: ['sneak'], board: ['board'], walk: ['sneak', 'board'], dogfight: ['dogfight'], win: ['win'], down: ['down'] };
const ALT = { shootout: 'A shootout in a ship corridor', clash: 'You and an enemy soldier fire at close range', mechs: 'Two mechs fight in a hangar', boss: 'You face the enemy leader', beast: 'The Bio Weapon leaps at you', rescue: 'You free the hostage', capture: 'The target is in cuffs', charge: 'You run from the explosion', loot: 'You open a weapon crate', sneak: 'You hide while two guards walk past', board: 'You step aboard', dogfight: 'Two ships fight above a planet', win: 'Pilots cheer for you', down: 'You are down, and they are closing in' };
// q: { k: which picture, id: a new id picks the next picture of that kind, img: any other picture, ship: a ship flying across it, face, who, line: someone talking }. Nothing takes the picture away
function shot(host, q) {
  if (!host) return; let d = host.previousElementSibling; if (!d || !d.classList.contains('shot')) { d = document.createElement('div'); d.className = 'shot'; d.innerHTML = '<div class="pic"></div><div class="talk" hidden><img alt=""><p><b></b><span></span></p></div>'; host.before(d); }
  d.hidden = !q; if (!q) { d.dataset.u = ''; return; }
  let u = q.img, alt = q.alt || ''; if (q.k) { const L = PICS[q.k], id = q.k + '|' + (q.id === undefined ? '' : q.id); if (last[q.k] !== id) { last[q.k] = id; turn[q.k] = turn[q.k] === undefined ? Math.floor(Math.random() * L.length) : turn[q.k] + 1; } const n = L[turn[q.k] % L.length]; u = at + 'scenes/' + n + '.webp'; alt = ALT[n]; }
  const key = u + '|' + (q.ship || ''); if (d.dataset.u !== key) { d.dataset.u = key; const p = d.firstChild, i = new Image(); i.alt = alt; i.className = 'bg' + (q.ship ? ' far' : ''); i.src = u + V; p.replaceChildren(i); if (q.ship) { const s = new Image(); s.alt = ''; s.className = 'fly'; s.src = q.ship + V; p.append(s); } }
  const t = d.lastChild; t.hidden = !q.line; if (q.line) { const f = t.firstChild; f.hidden = !q.face; if (q.face && f.getAttribute('src') !== q.face + V) f.src = q.face + V; t.querySelector('b').textContent = q.who || ''; t.querySelector('span').textContent = q.line; }
}
// the name of where you are sits on top of the map
function place(...ids) { const w = document.querySelector('.boardwrap'); if (!w) return; const p = document.createElement('div'); p.className = 'place'; for (const i of ids) { const e = document.getElementById(i); if (e) { e.dataset.of = e.parentElement.id; p.append(e); } } w.prepend(p); return p; }
window.SHOTS = { shot, place, PICS };
})();
