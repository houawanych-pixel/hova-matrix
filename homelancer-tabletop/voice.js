// The spoken lines: recorded with Hova's own cloned voices from My Echo Vision. One line at a time, and the music goes down while somebody talks.
window.VOICE = (() => {
'use strict';
const at = document.currentScript.src.replace(/voice\.js.*$/, 'voice/'), V = '?v=1.02', a = new Audio(), log = []; let on = true, q = [], done = null, live = false, ear = null; try { on = localStorage.getItem('hl-tt-voice') !== '0'; } catch (e) { /* private window */ } a.preload = 'auto';
const duck = v => { if (window.SOUND) window.SOUND.duck(v); }, end = ok => { const f = done; done = null; if (!q.length) duck(false); if (f) f(ok); };
function next() { const n = q.shift(); if (!n) { end(true); return; } log.push(n); a.src = at + n + '.mp3' + V; duck(true); const p = a.play(); if (p) p.catch(() => { if (a.src.includes('/' + n + '.')) { q = []; end(false); } }); }
a.onended = next; a.onerror = () => { if (a.getAttribute('src') && !a.src.startsWith('data:')) next(); };
function stop() { q = []; a.pause(); end(false); }
// say one line or a list. The promise tells you whether it was heard to the end
function say(l) { stop(); if (!on || !l || !l.length) return Promise.resolve(false); q = [].concat(l); return new Promise(r => { done = r; if (live) next(); else if (!ear) { ear = 1; } }); }
function wake() { if (live) return; live = true; if (q.length) next(); else { a.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='; const p = a.play(); if (p) p.catch(() => {}); } }
for (const e of ['pointerup', 'keydown', 'click']) addEventListener(e, wake, true);   // phones only allow sound after a tap
document.addEventListener('visibilitychange', () => { if (!done) return; if (document.hidden) a.pause(); else a.play().catch(() => {}); });
const bar = document.querySelector('.top'), ver = bar && bar.querySelector('.ver');
function set(v) { on = v; try { localStorage.setItem('hl-tt-voice', v ? '1' : '0'); } catch (e) { /* private window */ } if (!v) stop(); document.querySelectorAll('.b-voice').forEach(b => b.setAttribute('aria-pressed', v)); }
if (ver) { const b = document.createElement('button'); b.className = 'snd b-voice'; b.textContent = 'Voice'; b.setAttribute('aria-pressed', on); b.onclick = () => set(!on); bar.insertBefore(b, ver); }
return { say, stop, set, log, get on() { return on; }, get busy() { return !!done; } };
})();
