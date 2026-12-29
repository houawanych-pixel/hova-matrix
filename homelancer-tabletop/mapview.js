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
