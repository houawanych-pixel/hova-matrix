// The map view you pick stays picked (owner, Dec 29, 2026): "Find me" or "Whole map", highlighted, on every map and through everybody's turn. Kept on this phone.
'use strict';
window.MAPVIEW = (() => {
  const KEY = 'hl-map-view', subs = []; let m = 'me'; try { m = localStorage.getItem(KEY) === 'whole' ? 'whole' : 'me'; } catch (e) {}
  const mark = () => { for (const s of subs) s(m); };
  return {
    get whole() { return m === 'whole'; }, get mode() { return m; },
    set(v) { m = v === 'whole' ? 'whole' : 'me'; try { localStorage.setItem(KEY, m); } catch (e) {} mark(); },
    bind(me, whole, go) {                                                      // the two buttons, and what to do when one is picked
      const f = v => { me.setAttribute('aria-pressed', v === 'me'); whole.setAttribute('aria-pressed', v === 'whole'); }; subs.push(f); f(m); me.onclick = () => { this.set('me'); go(m); }; whole.onclick = () => { this.set('whole'); go(m); };
    }
  };
})();
// Full screen, and Auto play at two speeds (owner, Dec 29, 2026). Every page with a map gets the same two buttons.
(() => {
  const V = window.MAPVIEW, D = document; V.auto = 0; V.pace = 1;                // 0 off, 1 normal, 2 fast
  const bar = D.querySelector('.tools'); if (!bar) return; const mk = (id, t) => { const b = D.createElement('button'); b.id = id; b.type = 'button'; b.innerHTML = t; bar.append(b); return b; };
  V.addAuto = go => {                                                            // go: what to do when it's switched
    const b = mk('auto', ''), set = n => { V.auto = n; V.pace = n === 2 ? .22 : 1; b.setAttribute('aria-pressed', n > 0); b.textContent = ['Auto', 'Auto 1x', 'Auto 4x'][n]; b.setAttribute('aria-label', ['Auto play is off', 'Auto play, normal speed', 'Auto play, fast'][n]); }; set(0); b.onclick = () => { set((V.auto + 1) % 3); go(V.auto); }; V.stopAuto = () => set(0); const f = D.getElementById('full'); if (f) bar.append(f);
  };
  const f = mk('full', '<svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.500V3h4.500M12.500 3H17v4.500M17 12.500V17h-4.500M7.500 17H3v-4.500"/></svg>'), E = D.documentElement; f.setAttribute('aria-label', 'Full screen'); f.setAttribute('aria-pressed', 'false');
  const big = on => { D.body.classList.toggle('big', on); f.setAttribute('aria-pressed', on); dispatchEvent(new Event('resize')); };
  f.onclick = async () => { const on = !D.body.classList.contains('big'); big(on); try { if (on && E.requestFullscreen) await E.requestFullscreen({ navigationUI: 'hide' }); else if (!on && D.fullscreenElement) await D.exitFullscreen(); } catch (e) { /* an iPhone can't, so the bigger map has to do */ } };
  D.addEventListener('fullscreenchange', () => { if (!D.fullscreenElement) big(false); });
})();
