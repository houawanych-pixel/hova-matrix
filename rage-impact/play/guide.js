// What Aurora knows about Rage Impact. The guide herself is /aurora/aurora.js, the same one in every game on Hova Matrix.
// What's going on in the game comes from systems/aurora_link.gd as window.RAGE.
(() => {
'use strict';
const TEST = true, VER = 'v0.2';                                              // TEST: set to false for launch, then she's only the guide
if (!window.AURORA) return;
const now = () => window.RAGE || { screen: 'loading', buttons: [] }, tell = q => (window.RAGE_DO = window.RAGE_DO || []).push(q);
const FACTS = `Rage Impact. A 3D martial arts game where one fighter walks into a base and beats everyone inside. This is Hova's game, part of Hova Matrix, and an early test build with one stage so far.
Winning. Fight through every area of Blackgate Installation and beat the commander, Drakus. The gates open when an area is clear.
Losing. You go down when your health is empty or the clock hits zero. You can continue a limited number of times, and each one costs some score. After that it's game over.
The clock. It only runs during a fight. Every enemy you beat adds seconds, tougher enemies add more, and new waves add ten.
Buttons on a phone. LP is left punch, RP is right punch, LK is left kick, RK is right kick. The stick on the left moves you. Guard, Grab, Duck, Jump and Swap are the smaller buttons.
Buttons on a keyboard. W A S D moves. U is left punch, I is right punch, J is left kick, K is right kick. L guards, O grabs, Space ducks, F jumps, Shift runs, Tab swaps target and Escape pauses. You can change them in Options.
Buttons on a gamepad. X left punch, Y right punch, A left kick, B right kick. LB ducks, RB jumps, LT guards, RT runs, press the left stick to grab, press the right stick to swap target.
Moving in a fight. Stick up goes towards the enemy, down goes away, left and right sidestep around their attacks.
Guard and parry. Hold Guard to block. Press it at the very last moment and you parry, which leaves the enemy open.
Throws. Get close and press Grab. A blocking enemy can still be thrown. Throwing one enemy into the others knocks them over too.
Juggles. Some moves launch the enemy into the air. Keep hitting them before they land. The combo lessons in Training show you how.
Counters. Hit an enemy while they're attacking and it's a counter: it does more damage.
Swapping target. Press Swap, or push the stick at another enemy and attack.
Food and items. Rice balls, noodles and full meals give health back. The charge drink makes your next hit count as a counter. The medal gives score. They disappear after a while. Break crates to find more.
Fighters. Mambo Knuckles does karate and kung fu and is balanced. Jin Hua does taekwondo: fast kicks and long chains, but the least health. Thunderclap Rhee is a boxer with punch combinations and body shots. Brick Sunday is a slow, huge wrestler with five throws and the most health.
Enemies. Gate Trainees are the weakest, then Gate Troopers, then the red Gate Experts. Gate Crushers are big and tough. Drakus is the boss, and he gets harder in his second phase.
Difficulty. Easy, Normal or Hard, on the stage screen. It changes how hard enemies hit, their health, and how many attack at once.
Rank. At the end you get D, C, B, A or S from your score. Throws, big combos and health left over all add up.
Training. Pick a move and it shows you the buttons, plays it for you, and tells you when you got it right. There are combo lessons too.
Move Editor. Load a motion file, BVH, GLB or FBX, for example from Hova clip2motion, set when it hits and how hard, and use it as a move in the game. Your moves are saved in this browser.
Move list. Press the pause button at the top right to see all your fighter's moves.
Slow or choppy. In Options, turn 3D sharpness down and shadows off. Hold the phone sideways.
Not made yet. Music, voices, more stages and more fighters are still coming.`;
function state() {
  const g = now(); if (g.screen === 'loading') return 'waiting for the game to load.';
  const who = 'Fighter: ' + g.fighter + ' (' + g.style + '). Difficulty: ' + g.difficulty + '. Playing with ' + (g.touch ? 'on-screen buttons' : 'a keyboard or gamepad') + '. ', list = g.moves ? 'Some of the moves, with their command (1 LP, 2 RP, 3 LK, 4 RK, f towards, b away, d duck): ' + g.moves.slice(0, 14).map(m => m[0] + ' ' + m[1]).join('; ') + '. ' : '';
  if (g.screen === 'force') return 'In a fight stage, ' + g.stage + '. ' + who + 'Health ' + g.hp + '%. Continues left ' + g.lives + '. Area ' + Math.min(g.area + 1, g.areas) + ' of ' + g.areas + '. Score ' + g.score + '. ' + (g.clock >= 0 ? 'Clock ' + g.clock + ' seconds. ' : 'No fight right now, walk on. ') + (g.foes && g.foes.length ? 'Enemies: ' + g.foes.map(f => f[0] + ' ' + f[1] + '%').join('; ') + '. ' : '') + (g.charge ? 'The charge drink is active. ' : '') + list;
  return 'On the ' + ({ menu: 'main menu', select: 'fighter select', stages: 'stage select', training: 'training mode', editor: 'Move Editor', results: 'results' }[g.screen] || g.screen) + ' screen. ' + who + (g.lesson ? 'Practising ' + g.lesson + '. ' : '') + list;
}
/* the light on the game's own buttons */
const spot = document.createElement('i'); spot.id = 'rage-spot'; spot.style.cssText = 'position:fixed;z-index:2;pointer-events:none;display:none'; document.body.append(spot);
const button = t => (now().buttons || []).find(b => !b.off && b.t.toUpperCase().startsWith(t)); let lit = null;
function aim() { const b = lit && button(lit); spot.style.display = b ? 'block' : 'none'; if (b) { const [x, y, w, h] = b.r; Object.assign(spot.style, { left: x * innerWidth + 'px', top: y * innerHeight + 'px', width: w * innerWidth + 'px', height: h * innerHeight + 'px' }); } } setInterval(aim, 200);
/* the next step: the tutorial, and "What do I do next?" */
function step() {
  const g = now(), S = (id, text, on) => ({ id, text, on }), T = g.touch;
  switch (g.screen) {
    case 'loading': return null;
    case 'menu': return S('menu', 'Tap Force Mode to go in and fight. Or start with Training to learn the moves first.', 'FORCE');
    case 'select': return S('select', 'Pick your fighter. Mambo Knuckles is a good first one.', 'MAMBO');
    case 'stages': return S('stages', 'Set Easy if it’s your first time, then tap Blackgate Installation.', '1 ');
    case 'training': return S('training', 'Tap a move in the list. I’ll show it to you, then you try it.');
    case 'force': {
      if (g.state !== 'play') return null;
      if (g.clock < 0) return S(g.area ? 'on' : 'walk', g.area ? 'Clear! Keep walking. Break crates and pick up food if you’re hurt.' : 'Walk forward ' + (T ? 'with the stick on the left.' : 'with W A S D.') + ' The guards are up ahead.');
      if (g.hp < 35) return S('hurt', 'You’re hurt. Hold Guard, sidestep, and look for food.');
      const s = g.stats || {};
      if (!s.hits) return S('hit', T ? 'Fight! Tap LP, then RP, then RP again for a quick combo.' : 'Fight! Press U, then I, then I again for a quick combo.');
      if (!s.throws) return S('throw', 'If they block, get close and ' + (T ? 'tap Grab.' : 'press O.') + ' Throws beat blocking.');
      return S('fight', 'Hold Guard when they swing, then hit back. Beat them before the clock runs out.');
    }
  }
  return null;
}
function coach() { const s = step(); if (!s) { lit = null; return null; } lit = s.on || null; aim(); return { id: s.id, text: s.text, sel: s.on ? '#rage-spot' : '' }; }
const finish = () => now().screen === 'results' ? 'Nice fighting. Try another fighter, they all play differently. Tap me any time.' : null;
/* for reports and code questions: the page carries a copy of the scripts */
let src; const code = () => src = src || fetch('code.json?' + VER).then(r => r.ok ? r.json() : {}).catch(() => ({}));
const extra = () => [ 'Game data: ' + JSON.stringify({ ...now(), buttons: undefined, moves: undefined }).slice(0, 2000), 'Game buttons: ' + (now().buttons || []).map(b => b.t + (b.off ? ' (off)' : '')).join(' | ') ];
let was = ''; setInterval(() => { const s = now().screen; if (s !== was) { was = s; AURORA.log('screen: ' + s); AURORA.ui && AURORA.ui.place(); } }, 500);
if (!window.SOUND) window.SOUND = { duck: on => tell({ do: 'duck', on }) };
const ready = setInterval(() => {                                               // she comes in once the game is on the screen
  if (document.getElementById('l') || now().screen === 'loading') return; clearInterval(ready);
  AURORA.start({ id: 'rage-impact', game: 'Rage Impact', version: VER, test: TEST, persona: 'You are the fighter’s corner coach. You are warm, calm and quick, with a little humor.', spot: () => now().screen === 'force' || now().screen === 'training' ? [0, .32] : [.98, .9],
    welcome: 'Hi, I’m Aurora. Want me to teach you to fight?', hello: 'Hi, I’m Aurora. The fight waits while we talk. Ask me anything.', facts: () => FACTS, state, coach, finish, extra, code, ask: ['How do I block?', 'Who should I pick?'],
    opened: () => tell({ do: 'pause', on: true }), closed: () => { tell({ do: 'pause', on: false }); document.getElementById('canvas').focus(); } });
}, 300);
})();
