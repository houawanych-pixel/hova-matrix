// Music and sound for the tabletop. Songs are Hova's own (Mureka); sounds come from the Homelancer library. Each song has two takes: 1 plays, then 2.
(() => {
'use strict';
const at = document.currentScript.src.replace(/sound\.js.*$/, 'sound/'), V = '?v=1.01', get = k => { try { return localStorage.getItem('hl-tt-' + k) !== '0'; } catch (e) { return true; } }, put = (k, v) => { try { localStorage.setItem('hl-tt-' + k, v ? '1' : '0'); } catch (e) { /* private window */ } };
const SONGS = { station: ['space-station-1', 'space-station-2'], haven: ['haven-station-1', 'haven-station-2'], freeport: ['freeport-1', 'freeport-2'], space: ['spaceways-1', 'spaceways-2'], dungeon: ['dungeon-1', 'dungeon-2'], bio: ['bio-lab-1', 'bio-lab-2'], boss: ['rift-gate-2', 'rift-gate-4', 'rift-gate-1', 'rift-gate-3'], battle: ['battle-1', 'battle-2', 'battle-3'], unity: ['unity-1', 'unity-2'], orion: ['orion-1', 'orion-2'], liberator: ['liberator-1', 'freeport-1', 'liberator-2', 'freeport-2'], elyza: ['elyza-1', 'elyza-2'], covenant: ['covenant-1', 'covenant-2'], solarion: ['solarion-1', 'solarion-2'], imperium: ['imperium-1', 'imperium-2'], savagers: ['savagers-1', 'savagers-2'], enemy: ['enemy-1', 'enemy-2']}, take = {};
let low = false, music = get('music'), fx = get('sound'), mood = null, el = null, live = false, ac = null; const buf = {}, log = [];
function song(m) {                                                              // change the song when the place changes
  if (m === mood && el) return; mood = m; if (!live || !music) return; if (el) { fade(el); el = null; } if (!m) return; const L = SONGS[m], n = take[m] || 0; take[m] = (n + 1) % L.length;
  const a = el = new Audio(at + L[n] + '.mp3' + V); a.loop = L.length < 2; a.onended = () => { if (el === a) { el = null; song(m); } }; a.volume = low ? .2 : .8; const p = a.play(); if (p) p.catch(() => { if (el === a) { el = null; live = false; } });
}
function fade(a) { let v = a.volume; const t = setInterval(() => { v -= .06; if (v <= 0) { clearInterval(t); a.pause(); a.removeAttribute('src'); a.load(); } else a.volume = v; }, 50); }
let siren = -1; const SIRENS = ['alert-2', 'alert-3', 'alert-1', 'alarm'];   // the alarm is never the same twice in a row
async function play(n, wait = 0) {
  if (n === 'alarm') n = SIRENS[siren = (siren + 1) % SIRENS.length];
  log.push(n); if (!live || !fx || !ac) return; try { if (!buf[n]) buf[n] = fetch(at + 'fx/' + n + '.mp3' + V).then(r => { if (!r.ok) throw new Error(n); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)); const b = await buf[n], s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = .7; s.buffer = b; s.connect(g).connect(ac.destination); s.start(ac.currentTime + wait); } catch (e) { delete buf[n]; }
}
function wake() { if (live) return; live = true; if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } if (ac && ac.state === 'suspended') ac.resume(); const m = mood; mood = null; song(m); }
for (const e of ['pointerup', 'keydown', 'click']) addEventListener(e, wake, true);   // phones only allow sound after a tap
document.addEventListener('visibilitychange', () => { if (el) { if (document.hidden) el.pause(); else if (music) el.play().catch(() => {}); } });
const bar = document.querySelector('.top'), ver = bar && bar.querySelector('.ver');
if (ver) { const b = (k, t, on, f) => { const q = document.createElement('button'); q.className = 'snd'; q.id = 'b-' + k; q.textContent = t; q.setAttribute('aria-pressed', on); q.onclick = () => { const v = f(); put(k, v); q.setAttribute('aria-pressed', v); }; bar.insertBefore(q, ver); };
  b('music', 'Music', music, () => { music = !music; const m = mood; if (!music) { if (el) fade(el); el = null; } else { mood = null; song(m); } return music; }); b('sound', 'Sound', fx, () => fx = !fx); }
window.SOUND = { song, play, log, duck(on) { low = on; if (el) el.volume = on ? .2 : .8; }, get mood() { return mood; }, get now() { return el && el.currentSrc; }, SONGS };
})();
