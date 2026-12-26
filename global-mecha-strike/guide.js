// What Aurora knows about Global Mecha Strike. The guide herself is ../aurora/aurora.js, the same one in every game.
// What's going on in the battle comes from play/aurora.gd as window.GMS.
(() => {
'use strict';
const TEST = true, VER = 'v2.6';                                                // TEST: set to false for launch, then she's only the guide
if (!window.AURORA) return; const now = () => window.GMS || { screen: 'loading', buttons: [] }, tell = q => (window.GMS_DO = window.GMS_DO || []).push(q), an = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), cap = t => t.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
const FACTS = `Global Mecha Strike. You lead smart squads and mechs that turn into ships against the Imperium. This is Hova's game, set in the world of Homelancer, and an early test build. To win you must blow up the enemy reactor; clearing part of the enemy only opens it.
Winning an Assault. Blow up the reactor inside the enemy base at the far end of the map. First destroy the two shield generators next to it, and clear a quarter of the enemy. Then a squad plants the charge, which takes about four seconds, and it blows twelve seconds later. Get clear before it does.
Losing. In Assault you lose when all your squads and mechs are down before the charge is set. In Base War you lose when your own base is destroyed.
Game modes. Assault: attack their base with the force you pick. Base War: two bases, you earn money and buy more units, and you win by blowing up their reactor.
Base War money. You start with 250. Every five seconds you earn 12, plus 8 for each outpost you hold. The Buy button opens the shop: a squad costs 100, a robot team 130, three drones 70, and two mechs 280.
Outposts. Only in Base War. Move your units next to one with no enemies around and it's yours. The enemy can take it back.
Difficulty. Fair means the enemy has as many as you, Medium has double, Hard has triple. Set it on the start screen, with how many squads and mechs you bring: one to five squads and up to five mechs.
Giving orders. Tap a squad or a mech, then tap the ground to send it there, or tap an enemy to attack it. The Squads and Mechs buttons at the bottom left open lists of everyone. All picks everybody.
Looking around. Drag with one finger, pinch to zoom. On a computer: click to pick, right-click to order, wheel to zoom, middle button to drag, keys 1 to 5 for squads and 6 to 0 for mechs.
Squads. Each squad has six soldiers. They find cover, flank, throw smoke and grenades, and pull their wounded out by themselves.
Mechs. Each one has its own gun, and they use swords up close. They turn into ships to fly across the map. Walls don't stop them.
Buildings. Pick a squad and tap a building to send them inside. They come out when it starts to fall. Buildings come down in the fight, and the rubble is new cover.
Auto. Turn Auto on and your side fights by itself. Turn it off to give the orders again.
Watch. On the start screen, Watch lets the computer play both sides.
Air Strike. Hits the enemy squad closest to the middle of your screen, and opens walls. It's ready again after 45 seconds.
Jet Run. Your picked mechs fly up, fire missiles and guns, and land again. An enemy has to be close enough.
Reinforce. A transport brings soldiers to the squad you picked, or to the weakest one. You have three in an Assault, 40 seconds apart. In Base War you buy squads instead.
Mech Drop. A carrier brings two more mechs. You have one in an Assault.
Reactor button. Sends your picked squads, or all of them, to plant the charge.
Hold and Fall Back. Hold makes your picked units stay where they are. Fall Back pulls picked squads out of a fight.
Warning sign. A yellow sign on a squad or mech button means it's being hit. Tap the sign and they call for backup.
Turrets and drones. Turrets guard the enemy base. Drones keep coming out of it, and a robot team hunts you from the side. Beat them away from the base before you go in.
Stages. Ten: Megacity, Garden City, Volcano, Snow, Desert, Forest, Moon, Mars, Ice and Swamp. They look different, but the goal is the same.
Slow or choppy. Take fewer squads and mechs on the start screen. Hold the phone sideways for the best view.
Menu. Takes you back to the start screen, and the battle ends. Nothing in a battle is saved.`;
function state() {
  const g = now(); if (g.screen === 'loading') return 'waiting for the game to load.'; const s = g.setup || {}, force = an(s.squads, 'squad') + ' and ' + an(s.mechs, 'mech') + ', difficulty ' + ['', 'Fair', 'Medium', 'Hard'][s.level] + ', mode ' + ((g.screen === 'battle' ? g.war : s.mode) ? 'Base War' : 'Assault');
  if (g.screen !== 'battle') return 'On the start screen. Picked stage: ' + cap(g.stage || '') + '. Bringing ' + force + '.'; const r = g.reactor || {};
  return (g.watching ? 'Watching the computer play both sides' : 'In a battle') + ' on ' + cap(g.stage) + ', ' + force + '. ' + Math.round(g.time) + ' seconds in. ' + (g.over ? 'The battle is over: ' + (g.over === 'won' ? 'the player won. ' : 'the player lost. ') : '') + (g.squads && g.squads.length ? 'Squads: ' + g.squads.map(q => q.n + (q.up ? ' ' + q.up + ' of 6 up' + (q.fight ? ', fighting' : '') + ', ' + (q.to_reactor < 25 ? 'at the enemy base' : q.to_reactor < 70 ? 'more than halfway there' : 'far from the reactor') : ' all down')).join('; ') + '. ' : 'The squads are still landing. ')
    + (g.mechs && g.mechs.length ? 'Mechs: ' + g.mechs.map(m => m.n + (m.hp ? ' ' + m.hp + '%' : ' down')).join('; ') + '. ' : '') + 'Enemy left: ' + an(g.foe.soldiers, 'soldier') + ' and ' + an(g.foe.mechs, 'mech') + '. ' + (r.gone ? 'The reactor is destroyed. ' : r.armed ? 'The charge is set and about to blow. ' : r.shield ? 'The reactor shield is up, ' + an(r.shield, 'generator') + ' left. ' : 'The reactor shield is down. ' + (r.open ? 'The reactor is open, so a squad can plant the charge. ' : '')) + (g.war ? 'Money ' + g.money + '. Own base ' + g.base + '%. Outposts: ' + g.outposts.map((o, i) => i + 1 + ' ' + o).join(', ') + '. ' : g.cleared + '% of the enemy cleared, 25% needed before the reactor opens for a charge. Transports left ' + g.drops + ', carriers left ' + g.carriers + '. ')
    + 'Air strike ' + (g.strike ? 'ready in ' + g.strike + ' seconds' : 'ready') + '. Auto is ' + (g.auto ? 'on' : 'off') + '. ' + (g.paused ? 'The battle is paused while you two talk. ' : '');
}
/* ---------- the light on the game's own buttons ---------- */
const spot = document.createElement('i'); spot.id = 'gms-spot'; spot.style.cssText = 'position:fixed;z-index:2;pointer-events:none;display:none;border-radius:10px'; document.body.append(spot);
const button = t => (now().buttons || []).find(b => !b.off && b.t.toUpperCase().startsWith(t)); let lit = null;
function aim() { const b = lit && button(lit); spot.style.display = b ? 'block' : 'none'; if (b) { const [x, y, w, h] = b.r; Object.assign(spot.style, { left: x * innerWidth + 'px', top: y * innerHeight + 'px', width: w * innerWidth + 'px', height: h * innerHeight + 'px' }); } } setInterval(aim, 200);
/* ---------- the next step: the tutorial, and "What do I do next?" ---------- */
let did = {}, battle = '', last = null, since = 0, seen = {}, teaching = false;                    // the same tip comes up twice a battle at most
function step() {
  const g = now(), S = (id, text, on) => ({ id, text, on }); if (g.screen === 'loading') return null; if (g.screen !== 'battle') { did = {}; seen = {}; return S('menu', 'Pick a stage, then how many squads and mechs you bring. Fair is a good first match. Then tap Play.', 'PLAY'); }
  if (g.over) return null; if (g.watching) return S('watch', 'The computer is playing both sides. Pinch to zoom in and drag to look around. Menu takes you back.', 'MENU'); if (!g.squads || g.squads.length < g.setup.squads) return S('land', 'Your ships are bringing the squads in. The enemy base is at the far end of the map.');
  const r = g.reactor, up = g.squads.filter(q => q.up), front = Math.min(...up.map(q => q.to_reactor), 999), fight = up.some(q => q.fight), start = g.squads.every(q => q.order === 'hold');
  if (g.picked) did.pick = true; if (!start) did.sent = true; if (g.auto) did.sent = did.pick = true;
  if (r.armed) return S('run', 'The charge is set! Get everyone away from the reactor.'); if (!did.pick) return g.lists && g.lists.squads ? S('pick', 'Tap a squad to lead it. The bar under the name is how many are still up.', 'ALPHA') : S('squads', 'Tap Squads to see your soldiers.', 'SQUADS'); if (!did.sent) return S('send', 'Now tap the ground up ahead. They’ll run there and find cover by themselves.');
  if (up.length && up.some(q => q.up <= 2) && g.drops > 0 && button('REINFORCE')) return S('reinforce', 'One of your squads is nearly gone. Tap Reinforce and a transport brings more soldiers.', 'REINFORCE');
  if (g.war && g.money >= 100 && !did.money) return S('money', 'You have money to spend. Tap Buy to get more units. Hold the outposts and you earn more.', 'BUY');
  if (fight && !g.strike) return S('fight', 'You’re in a fight! Move the map so the enemy is in the middle, then tap Air Strike. Or tap an enemy to attack it.', 'AIR');
  if (r.open) return S('plant', 'The reactor is open! Tap Reactor and your squads will go in and plant the charge.', 'REACTOR');
  if (front > 45) return S('go', 'The enemy base is at the far end. Tap All, then tap the ground ahead to move everyone up. Or tap Auto and they fight for you.', 'ALL');
  if (r.shield) return S('shield', 'The reactor has a shield. Pick your units, then tap the generators next to it to destroy them.', 'ALL');
  return S('clear', 'The shield is down. Clear a quarter of the enemy and the reactor opens. You’re at ' + g.cleared + ' percent.');
}
const RUSH = ['run', 'plant', 'menu', 'watch', 'pick', 'send'];                                        // these don't wait their turn, the others stay up long enough to read
function coach() { const tour = teaching; teaching = false; let s; if (now().screen === 'battle' && !document.querySelector('#aur[open]') && last && last.id !== 'menu' && Date.now() - since < 9000) { s = step(); if (s && s.id !== last.id && !RUSH.includes(s.id)) s = last; } else s = step(); if (!s) { last = lit = null; return null; } if (!last || last.id !== s.id) { if (last && last.id === 'money') did.money = true; since = Date.now(); if (tour) seen[s.id] = (seen[s.id] || 0) + 1; } last = s; if (tour && seen[s.id] > 2) { lit = null; return null; } lit = s.on || null; aim(); return { id: s.id, text: s.text, sel: s.on ? '#gms-spot' : '' }; }
function finish() { teaching = true; const g = now(); return g.screen !== 'battle' || !g.over || g.watching ? null : g.over === 'won' ? 'You did it, the reactor is gone! Try a harder setting or another stage. Tap me any time.' : 'We lost this one. Try more squads, bring them up together, and use your air strikes. Tap me any time.'; }
/* ---------- for reports and code questions ---------- */
function code() { return new Promise(k => { if (window.GMS_CODE) return k(window.GMS_CODE); tell({ do: 'code' }); let n = 0; const t = setInterval(() => { if (window.GMS_CODE || ++n > 40) { clearInterval(t); k(window.GMS_CODE || {}); } }, 150); }); }
function extra() { const g = now(); return ['Battle data: ' + JSON.stringify({ ...g, buttons: undefined }).slice(0, 2600), 'Game buttons: ' + g.buttons.map(b => b.t + (b.off ? ' (off)' : '')).join(' | ')]; }
let heard = ''; setInterval(() => { const g = now(), t = [g.screen === 'battle' ? g.banner : '', g.hint].filter(Boolean).join(' / '); if (t && t !== heard) { heard = t; window.AURORA.log(t); } if (g.screen !== battle) { battle = g.screen; window.AURORA.log('screen: ' + battle); window.AURORA.ui && window.AURORA.ui.place(); } }, 500);
if (!window.SOUND) window.SOUND = { duck: on => tell({ do: 'duck', on }) };
let up = false; const ready = setInterval(() => {                                                      // she comes in once the game is on the screen
  if (up || document.getElementById('load')) return; up = true; clearInterval(ready); window.AURORA.start({ id: 'global-mecha-strike', game: 'Global Mecha Strike', version: VER, test: TEST, persona: 'In this battle you are the commander’s eyes in the sky and right hand. You are warm, calm and quick, with a little humor.', spot: () => now().screen === 'menu' ? innerHeight > innerWidth ? [.98, .93] : [.03, .92] : innerHeight > innerWidth ? [1, .3] : [0, .3],
    welcome: 'Hi, I’m Aurora. Want me to teach you to play?', hello: 'Hi, I’m Aurora. The battle waits while we talk. Ask me anything.', facts: () => FACTS, state, coach, finish, extra, code, ask: ['How do I win?', 'How do I get more troops?'],
    places: { reactor: 'the reactor', generator: 'the shield generators', squads: 'your squads', enemy: 'the nearest enemy', outpost: 'the outposts', base: 'your base' }, show: at => tell({ do: 'show', at }), opened: () => tell({ do: 'pause', on: true }), closed: () => { tell({ do: 'pause', on: false }); document.getElementById('canvas').focus(); } });
}, 300);
})();
