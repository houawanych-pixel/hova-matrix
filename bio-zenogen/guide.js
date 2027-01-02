// What Aurora knows about Bio Zenogen. The guide herself is ../aurora/aurora.js, the same one in every game on Hova Matrix.
(() => {
'use strict';
if (!window.AURORA) return;
const TEST = true, VER = 'graybox 01', $ = k => document.getElementById(k), g = () => window.BIOZ ? window.BIOZ() : null;   // TEST: set to false for launch, then she's only the guide
const FACTS = `Bio Zenogen. Hova's side-view action game like Metroid Dread: run, climb and blast through a base as fast as you can. This is the first gray test level, called graybox test 01. There are no enemies, no health and no story in it yet, and you start with every ability unlocked.
The goal. Get from the start on the left to the green exit gate on the far right, as fast as you can. The clock is at the top left and your best time is saved on this device.
What's planned. A full 2.5D world to explore, speedrunning, and four player races. None of that is in the test level yet.
Controls on a phone. Hold it sideways. The left stick moves and aims. The buttons on the right are JUMP, SLIDE, FIRE, HOOK and SWORD, and the small top one switches weapon.
Controls on a keyboard. A and D or the arrows move, W and S aim up and down, Space jumps, Shift slides, F fires, E is the sword, G is the hook, Q switches weapon, and R starts the level over.
The level in order. One: push the crate to the ledge. Two: slide under the low gap. Three: climb the shaft with wall jumps. Four: smash the orange wall with a speed run. Five: the Ability Lab with its five marked blocks. Six: grapple up onto the ledge. Seven: slash the cyan block. Eight: throw the sword at three targets. Nine: run through the sinking wall, then over the sinking pillars to the exit.
The crate. The first ledge is too high to jump. Push the crate to it, climb on, then jump up.
Slide. Run and press SLIDE to get under a gap that's too low to walk.
Wall jump. Hold toward a wall and press JUMP. Go back and forth to climb a shaft.
Speed booster. In this test you have it from the start. To charge it, run left to the far wall, then hold right on the long straight. When you glow you can smash the orange wall.
Shinespark. While you glow, press SLIDE to store the speed, then JUMP with no direction to launch straight up.
Weapons. Beam, missile, super missile and mine. Hold FIRE to charge the beam for a bigger blast.
Blocks. The icon on a block shows what breaks it. Blue: any shot. Red: missile or super missile. Green: super missile only. Yellow: a charged blast. Purple: a mine. Cyan: the laser sword. Orange: running with the speed booster. If it says no effect, switch weapon.
Hook. Hold HOOK, point the stick at the blue hook block, and let go to fire. Stick up reels you in. Swing and press JUMP to fly off onto the ledge.
Sword. Tap SWORD to slash. Hold it, point the stick at targets and let go to throw it, and it comes back to you.
Lock-on and the three targets. Hold SWORD, aim up at the three targets and let go. Your lock-on already holds up to five. All three must be hit in one throw, and then the wall sinks for only three seconds, so run through.
Sinking pillars. They drop into the acid while you stand on them. Keep hopping. If you fall in you start the pillars again.
Blast jump. Hold FIRE to charge, let go into a wall, and jump just as it blows up. It throws you higher than a normal jump.
Talking to Aurora. Tap her icon and it turns red: she is listening, and the game goes on while you talk. Tap it again to stop. Hold it down, or say open the big chat, to bring her up full size. You can drag the icon anywhere, and you can ask her about anything, not only the game.`;
const LAB = x => x > 120.6 ? 'at the sinking pillars near the exit' : x > 99 ? 'at the sword block and the three targets' : x > 84 ? 'at the grapple ledge' : x > 63 ? 'in the Ability Lab with the marked blocks' : x > 30.5 ? 'in the wall jump shaft, near the speed booster and the orange wall' : 'at the start, with the crate and the low gap';
function state() { const s = g(); if (!s) return 'loading.'; return (s.done ? 'Finished the level in ' + s.time + ' seconds. ' : 'Playing, ' + s.time + ' seconds in, ' + LAB(s.x) + '. ') + 'Weapon: ' + s.weapon.toLowerCase() + '. Speed booster: ' + (s.boost ? 'yes' : 'not yet') + '. Lock-on: ' + s.lock + ' target' + (s.lock > 1 ? 's' : '') + '. ' + (s.targets ? s.targets + ' sword targets left. ' : 'All sword targets are down. ') + (s.best ? 'Best time ' + s.best + ' seconds. ' : 'No best time yet. ') + 'Best next step: ' + TIP(s); }
const TIP = s => s.x < 13.4 ? 'The ledge is too high to jump. Push the crate to it, climb on, and jump up.' : s.x < 30.5 && s.y > 4.5 ? 'The gap is too low to walk. Run and press SLIDE to get under it.' : s.x < 55 ? 'Run left to the far wall, then hold right on the long straight. When you glow, smash the orange wall.' : s.x < 63 ? 'Keep going right, to the Ability Lab.' : $('hint').textContent;
function coach() { const s = g(), t = s && TIP(s); return !s || s.done || !t ? null : { id: t, text: t }; }
const ready = setInterval(() => {
  if (!window.__ready || !g()) return; clearInterval(ready);
  AURORA.start({ id: 'bio-zenogen', game: 'Bio Zenogen', version: VER, test: TEST, repo: 'the hova-matrix repo, folder bio-zenogen', persona: 'You are the pilot’s suit computer and friend. You are warm, quick and a little playful.', spot: [.99, .2], live: true, welcome: 'Hi, I’m Aurora. Want me to talk you through it?', hello: 'Hi, I’m Aurora. Ask me anything, about the game or not.',
    facts: () => FACTS, state, coach, finish: () => g().done ? 'You made it! Run it again and beat your time.' : null, say: '#toast', files: ['anim.js'], ask: ['How do I use the hook?', 'What breaks this block?'], opened: () => g().pause(true), closed: () => g().pause(false) });
}, 300);
})();
