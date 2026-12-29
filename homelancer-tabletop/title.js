// The title screen: the key art and three ways in. It shows once a visit, on whichever page you open first, and any time from Main menu or New game.
(() => {
'use strict';
const base = document.currentScript.src.replace(/title\.js.*$/, ''), KEY = 'hltt-title';
let seen = true; try { seen = !!sessionStorage.getItem(KEY); } catch (e) { /* private window: no title by itself */ }
const css = document.createElement('style'); css.textContent = `
#hltitle{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#070a1c;color:#fff;overflow:hidden}
#hltitle::backdrop{background:#070a1c}
#hltitle .pic{position:absolute;inset:0;background:url(${base}ui/intro.webp) 50% 0/auto max(77%,140vw) no-repeat;animation:hlin 7s cubic-bezier(.16,.8,.3,1) both}
#hltitle .low{position:absolute;inset:45% 0 0;background:linear-gradient(transparent,#070a1ce6 52%,#070a1c 58%)}
#hltitle .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:max(16px,env(safe-area-inset-top)) 18px max(20px,env(safe-area-inset-bottom))}
#hltitle h1{margin:0;width:min(94vw,470px);aspect-ratio:739/235;background:url(${base}ui/plate.webp) center/100% 100% no-repeat;display:grid;place-content:center;padding-top:13%;text-align:center;font:700 clamp(24px,8.6vw,40px)/1 HLD,sans-serif}
#hltitle h1 small{display:block;font:600 clamp(12px,3.6vw,16px)/1.2 HL,sans-serif;color:#8fe6ff;margin-top:3px}
#hltitle nav{width:min(100%,380px);display:grid;gap:10px}
#hltitle nav button{min-height:58px;border:0;font:700 19px HLD,sans-serif;color:#fff;background:url(${base}ui/p-blue.svg) center/100% 100% no-repeat;text-shadow:0 1px 4px #000}
#hltitle nav button:has(small){min-height:72px}
#hltitle nav small{display:block;font:500 14px/1.2 HL,sans-serif;color:#fff;margin-top:2px}
#hltitle nav .g{background-image:url(${base}ui/p-amber.svg);min-height:64px;font-size:22px}
#hltitle nav button:active{filter:brightness(1.25)}
@keyframes hlin{from{transform:scale(1.14)}}
@media(orientation:landscape){#hltitle .pic{background-size:min(62vw,150vh) auto;background-position:0 22%}#hltitle .low{inset:0;background:linear-gradient(90deg,transparent 34%,#070a1c 61%)}#hltitle .in{left:auto;width:min(46vw,520px);justify-content:center;gap:5vh}#hltitle h1{width:100%;font-size:clamp(20px,3.4vw,34px)}}
@media(prefers-reduced-motion:reduce){#hltitle .pic{animation:none}}`;
document.head.append(css);
// again: what the page you're on should do when you pick it (New game). Without it, picking it just closes the menu
function show(again) {
if (document.getElementById('hltitle')) return;
const kept = { board: '', camp: '' }; try { const c = JSON.parse(localStorage.getItem('hl-tabletop-campaign') || 'null'), g = c; if (g && g.name) kept.camp = 'Saved: ' + g.name + ', day ' + g.day; } catch (e) { /* no save */ } try { const c = JSON.parse(localStorage.getItem('hl-tabletop-solara') || 'null'), g = c && c.g && JSON.parse(c.g); if (g && g.round) kept.board = 'Saved: round ' + g.round; } catch (e) { /* no save */ }
const line = t => t ? '<small>' + String(t).replace(/[<&]/g, '') + '</small>' : '', d = document.createElement('dialog'), path = location.pathname; d.id = 'hltitle'; d.setAttribute('aria-label', 'Homelancer Tabletop');
d.innerHTML = '<div class="pic"></div><div class="low"></div><div class="in"><h1>HOMELANCER<small>Tabletop</small></h1><nav><button class="g" data-go="play/">Board game' + line(kept.board) + '</button><button data-go="campaign/play/">Campaign' + line(kept.camp) + '</button><button data-go="">Explore the board</button></nav></div>';
d.addEventListener('close', () => { try { sessionStorage.setItem(KEY, 1); } catch (e) {} d.remove(); });
d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const to = new URL(base + b.dataset.go), at = path.replace(/index\.html$/, ''); d.close(); if (to.pathname !== at) location.href = to.href; else if (again) again(); });
document.body.append(d); d.tabIndex = -1; d.setAttribute("autofocus", ""); d.style.outline = "none"; d.showModal(); d.focus();
}
window.HLTITLE = { show };
document.addEventListener('click', e => { if (e.target.closest('.b-main')) { e.preventDefault(); show(); } });
if (!seen) show();
})();
