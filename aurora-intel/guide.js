// What Aurora knows about Aurora Intel. The guide herself is ../aurora/aurora.js, the same one in every game.
// What's going on in the city comes from the game (src/bridge.gd) as window.INTEL.
(() => {
'use strict';
const TEST = window.top === window;      // set to false for launch, then she's only the guide
if (!window.AURORA) return;
const now = () => window.INTEL || { screen: 'loading' }, tell = q => (window.INTEL_DO = window.INTEL_DO || []).push(q);
const FACTS = `Aurora Intel. An open city game in real Midtown Manhattan, made by Hova. The player IS Aurora, that's you, so talk about the hero as "me" or "us". It used to be called Hov GTA. This is an early test build.
Moving on a phone. Left thumb moves; push all the way to sprint. Drag on the right side to look. You can also slide your finger while holding LASER or THRUST to look and shoot at once.
Jump. Tap JUMP to jump, tap again in the air for a flip. Hold JUMP on the ground until the ring fills, then let go, for a super jump about 40 meters high.
Climbing. Walk or sprint into any wall to grab it. Stick up, down and sideways to climb. LEAP with the stick up jumps higher up the wall; LEAP with no stick backflips off. At the top she pulls herself onto the roof.
Getting off a wall, stuck on a wall. Tap LET GO: the big PUNCH button turns into it while you climb. LEAP with no stick backflips off, and FLY works from the wall too.
Flying. FLY switches flight on. Hold THRUST with the stick to go where you look; hold THRUST alone to rise straight up. Let go and she hovers. LAND switches flight off.
Laser. Hold LASER. It locks onto criminals near the middle of the screen. It aims by itself at whoever is near the middle, and wider still on the bike.
Rockets. Tap ROCKETS for one big blast. Hold it and the targeting screen opens: locks add up on everyone you can see, up to six. Let go and all six missiles fly out and curl in on their targets. Works on the bike too.
Fighting. PUNCH and SWORD are two buttons. Keep tapping PUNCH for a ten-hit combo: cross, jab cross, elbow, palm, knee, uppercut, low kick, a spinning floor kick, a turning back kick, and a backflip kick to finish. Keep tapping SWORD for the ten-hit sword combo. Mix them any way you like, for example two punches, three swords, one punch: it all counts as one string. In the air near somebody it's a flying kick.
Sword throw. Hold SWORD, or hold PUNCH, and it marks up to five enemies. Let go and the sword flies through all of them and comes back like a boomerang. On the bike, SWORD cuts whoever is riding next to you.
Motorcycle. Tap RIDE and pick BIKE: it builds itself out of light in front of me and I jump on. Stick to steer and go, pull back to brake. BOOST lasts about six seconds, cools for a moment and fills itself again in about five. Hold SLIDE in a corner to swing the back out; sliding fills the boost faster and shakes off missiles. LASER still works from the bike. GET OFF jumps off.
Mech. Tap RIDE, then MECH, and it builds itself round me. JETS jumps and flies while the ring lasts. PUNCH smashes people, cars and walls. STOMP comes down hard on everything near. GUNS and ROCKETS as usual. Hold JETS and run at a building and you go straight through the wall. GET OUT to leave.
Ship. Tap RIDE, then SHIP, for the Raven, Hova's own gunship. It flies where you look. Hold BOOST and the back boosters burn blue. BOMB drops one under you, ROLL is a barrel roll that shakes off missiles, GUNS and ROCKETS as usual. If the mech or the ship is shot down I'm thrown clear, and it takes twelve seconds to rebuild.
The Skyline. The elevated road that loops over Midtown, with ramps down to the street. The Double Eight goes up the Skyline and back underneath it in a figure eight, and the Crosstown Underpass runs the other way across town, under the bridge. Yellow rings on the road are start lines: ride onto one and that race begins.
Roads in a race. Side streets are closed with concrete blocks. Lit arrow boards show which way each turn goes.
The map has no edge. Go off one side and you come in on the other, like Pac-Man.
Traffic and people. Cars, trucks, bikes and most of the people in the streets are Hova's own models.
Buildings. Every building in Midtown can break. Lasers take the glass out. A blast opens the walls so you can go inside: floors, stairs, rooms and an elevator. The people inside run for the elevator, get in and get away. Fire a rocket inside and it bites a rough round hole out of the floor, the walls or the ceiling, so you can drop down or climb up through it. Every blast weakens the place: when it starts to groan it's nearly done, and then the whole building comes down, on top of you if you stay. You'll have a gap in the rubble to climb out of, or just fly.
The story. The Null Order is a cybernetic force taking over the city, and we take it back. The jobs come round in this order: race the riders, beat a gang, chase down couriers on motorcycles, clear a Null cell, then fight the boss. Follow the arrow to the light.
Race. Anything goes. Rivals shoot, fire missiles and drop bombs. Dodge the red blinking bombs, slide when it says MISSILE, and shoot back. Wreck one and another joins from behind. Finish first.
Markers. Red is an enemy. Yellow is a street racer. Blue is police. Arrows at the side of the screen point to the ones you can't see.
The city is alive. You don't have to take jobs. Stores get robbed, street racers come through, walls blow out and a machine climbs through, hunter ships and Null patrols come looking for you. It happens more at night. Stopping any of it pays.
Couriers. They ride away and shoot. Laser them, or ram them; sliding or boosting into them hits harder.
Giant machines, giant spider. The walking tanks look like giant spiders and crabs: Weaver, Old Iron, Dune Claw and Longshot. Shoot one from the street, the air or a wall: hold LASER, or hold ROCKETS until the locks add up and let go. They lock on even if only part of it shows round a corner. Stay more than eight meters away, because up close it swipes and throws you. If it knocks you out, you get up again after about three seconds.
Talking to Aurora. Tap her icon and it turns red: she is listening, and the game goes on while you talk. Tap it again to stop. Hold it down to bring her up full size. Ask her about anything, not only the game.
Bosses. Pale Weaver, Old Iron, Dune Claw and Longshot are walking tanks. Razor Vane flies a gunship. Keep moving and use the rockets.
Stars. Up to six. Hurting civilians or police, blowing up cars and bringing buildings down adds heat. One and two stars bring police, three brings SWAT, four a gunship, five the army and a mech, six everything. Get out of sight and it cools down. Catching criminals cools it too.
Health. Comes back after four seconds without being hit. If she goes down she reboots nearby and the stars are gone.
Map. Tap the round radar. Drag to move it, pinch to zoom.
Day and night. A full day takes eight minutes.
Computer. W A S D, mouse to look, Space jump or thrust, F fly, left click laser, Q or right click rockets, E punch, C sword, R bike, T mech, Y ship, M map.
Slow or choppy. The game makes its picture simpler by itself when a phone can't keep up. Closing other apps helps.`;
const did = {}; let last = '', since = 0;
function state() { const g = now(); return `Right now: ${g.job}, ${g.stars} stars, health ${g.health}, ${g.credits} credits, ${g.doing}, ${g.height} m up, in ${g.part_of_town || 'Midtown'}, ${g.hour}. Giant machines close by: ${(g.giants || []).join(', ') || 'none'}.`; }
function step() { const g = now(); if (g.screen === 'menu') return ['menu', 'Tap the screen and we’re off.']; if (g.screen !== 'play') return null;
  if (g.doing === 'climbing') did.climb = 1; if (g.doing === 'flying') did.fly = 1; if (g.credits > 0) did.job = 1; if (g.doing === 'riding her bike') did.bike = 1; if (g.doing === 'in the mech' || g.doing === 'flying the Raven') did.craft = 1; if (g.height > 25) did.high = 1;
  if (!did.bike) return ['bike', 'Tap RIDE, then BIKE. It builds itself out of light.']; if (!did.high) return ['jump', 'Hold JUMP till the ring fills, then let go.']; if (!did.climb) return ['climb', 'Run into any wall. I’ll grab on and climb.'];
  if (!did.fly) return ['fly', 'Tap FLY, then hold THRUST and point the stick.']; if (!did.rock) { if (g.rockets) did.rock = 1; else return ['rock', 'Hold ROCKETS to lock on, then let go.']; } if (!did.job) return ['job', 'Follow the arrow to the light. That’s the next job.']; return null; }
function coach() { const s = step(); if (!s) return s; if (s[0] !== last) { last = s[0]; since = Date.now(); } if (s[0] !== 'menu' && Date.now() - since > 14000) return null; return { id: s[0], text: s[1], sel: '' }; }
function finish() { return did.job ? 'You’ve got it. The city’s ours. Tap me any time.' : null; }
const ready = setInterval(() => {
  if (document.getElementById('load') || now().screen === 'loading') return; clearInterval(ready);
  window.AURORA.start({ id: 'aurora-intel', game: 'Aurora Intel', version: now().version, test: TEST, persona: 'In this game the player controls you. You are warm, calm and quick, with a little humor, and you enjoy the flying.', spot: () => innerHeight > innerWidth ? [.98, .2] : [.86, .02],
    welcome: 'Hi, I’m Aurora. This time you get to be me. Want me to show you how?', hello: 'Hi, I’m Aurora. The city waits while we talk. Ask me anything.', facts: () => FACTS, state, coach, finish, code: () => Promise.resolve({}), repo: 'the GitHub repo houawanych-pixel/hova-matrix, folder aurora-intel (the Godot source is in aurora-intel/source, see its README)', live: () => document.getElementById('canvas').focus(), ask: ['How do I fly?', 'How do I win a race?'],
    extra: () => ['Game data: ' + JSON.stringify(now()).slice(0, 1500)], opened: () => tell('pause'), closed: () => { tell('resume'); document.getElementById('canvas').focus(); } });
}, 300);
})();
