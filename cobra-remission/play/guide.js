// What Aurora knows about Cobra Remission. The guide herself is ../../aurora/aurora.js, the same one in every game on Hova Matrix.
(() => {
'use strict';
if (!window.AURORA) return;
const TEST = true, VER = 'v1.6', $ = k => document.getElementById(k), txt = k => { const e = $(k); return e && !e.hidden ? e.textContent.trim() : ''; }, PHONE = matchMedia('(pointer:coarse)').matches;   // TEST: set to false for launch, then she's only the guide
const CARDS = ['yellow', 'orange', 'red', 'purple', 'black', 'white', 'gold'], h = () => window.__h, shown = k => $(k) && !$(k).hidden;
const FACTS = `Cobra Remission. Hova's stealth action game: sneak alone into six bases around the world. An early build, and the rooms inside every base are put together fresh each time you play.
The goal. On every floor find that floor's key card, then take the stairs down. On the bottom floor open the core vault, which sets the charges, and get back to the lift by the stairs within 90 seconds.
Missions. Six: Snow base, Forest facility, Mountain range, Desert dig, Cargo port and Orbital station. Pick one on the world map, in any order.
Mission goals. Snow base and Forest facility: get to the hostage. Mountain range: steal the guidance chip. Desert dig: copy the dig records. Cargo port: find the shipping list. Orbital station: shut it down from the inside.
Floors. Snow base and Desert dig have 5 floors, Forest facility, Cargo port and Orbital station have 6, and Mountain range has 7.
Key cards. In order from the top floor: ${CARDS.join(', ')}. Any room could have the card. On some floors a mech guards it and drops it when it's beaten. The cards you hold show as colored boxes at the top left.
Getting in. Every mission starts outside. Sneak past the patrols to the way in. If you're caught out there you start from the last checkpoint. The Skip button goes straight inside.
The way in, place by place. Snow base: follow the tunnels to the cargo lift, then reach the air vent right of the gate. Forest: cross the jungle to the bunker door. Mountain: climb the ledges to the radar tunnel. Desert: through the canyon to the lift house. Port: cross the docks to the pump house. Station: over the glass walkways to the main airlock.
Hiding outside. Move slowly in tall grass and ferns and they lose you. Stay out of searchlights and flashlight beams, and keep rocks, crates or containers between you and them.
Moving. Left stick on a phone, W A S D on a computer. Push the stick a little to walk quietly. Running makes noise, mostly on metal or wet floors.
Looking and cameras. Drag the screen to look around. Set, Chase and First at the top right change the camera, or C on a keyboard. Pinch or the mouse wheel zooms.
Fire and weapons. The Fire button or Space. The weapon button, Q or keys 1 to 6 change weapon.
Weapons. Pistol with sleep darts, which puts guards to sleep but bounces off machines. Sniper with zoom. Launcher with homing rockets, loud. Grenades. Pulse grenade, which stuns machines. Binoculars for looking far.
Wall. Keep pushing into a wall to put your back against it. Slide to a corner to peek, fire to pop out, pull away to let go.
Knocking. On the wall, the white button or E knocks, and a guard comes to look.
Get low. The Get low button or X. You can crawl under tables and slip under scanners.
Lockers, doors and ladders. The white button or E. In a locker they can't find you, but you can't climb in while they can see you.
Crates. The Grab button or F. Push a crate for cover or to climb higher.
Scanners. Red beams across a doorway set off the alarm. Get low to slip under, or use a terminal to shut them off. A terminal also downloads the floor map.
Alarm. A squad comes for you. Get out of sight and stay hidden. After they lose you they search for about 24 seconds with the doors locked, then it's over.
Health. It comes back slowly when nobody is hunting you. An armour vest adds 25 more.
Guards, dogs, drones and cameras. Guards can be put to sleep, but others wake them up. Drones and cameras are machines, so use the pulse grenade, sniper or launcher on them.
Mechs. Two big ones in every base, on floor 3 and on the bottom floor. The sniper hurts them most, then rockets and grenades, and darts hardly at all. The pulse grenade stuns them for five seconds. Keep moving and use cover. The one at the bottom is the strongest.
Dying. You can try the same floor again and keep your cards. New layout on the map builds a new base.
Map. Top right. It shows rooms you have seen, and colored dots for locked gates.
Talking to Aurora. Tap her icon and it turns red: she is listening, and the game goes on while you talk. Tap it again to stop. Hold it down, or say open the big chat, to bring her up full size. You can drag the icon anywhere, and you can ask her about anything, not only the game.`;
function state() {
  if (shown('menu')) return 'On the world map, picking a mission. Picked: ' + txt('job') + ' ' + txt('msg').replace(/Hova Matrix$/, '');
  if (shown('intro')) return 'Outside, on the way in, not inside the base yet. Goal: ' + txt('i_goal') + '. ' + (shown('i_seen') ? 'A guard is noticing them right now. ' : '');
  const s = h() ? h().s : null, P = h() && h().P; if (!s || !P) return 'loading.';
  return 'Inside the base on floor ' + (s.lvl + 1) + '. Goal: ' + txt('goal') + '. Health ' + Math.round(P.hp) + ' of ' + P.max + '. Key cards: ' + (s.cards.map(c => CARDS[c]).join(', ') || 'none') + '. Weapon: ' + $('wep').firstChild.textContent + '. ' + (shown('alarm') ? txt('alarm') + '. ' : 'Nobody has noticed them. ') + (shown('boss') ? 'Fighting a mech that has ' + Math.round(s.boss) + ' life left. ' : '') + (P.hide ? 'Hiding in a locker. ' : P.low ? 'Crouched low. ' : P.hug ? 'Back against a wall. ' : '') + (s.esc ? Math.ceil(s.esc) + ' seconds until it blows up. ' : '');
}
function coach() {
  const S = (id, text, sel) => ({ id, text, sel });
  if (shown('menu')) return $('go').disabled ? null : S('go', 'Pick a place on the map, then tap ' + txt('go') + '. Snow base is a good first one.', '#go');
  if (shown('intro')) return S('intro', txt('i_goal') + '. ' + (PHONE ? 'Move with the left stick, gently to stay quiet.' : 'Move with W A S D.') + ' Keep out of the lights.');
  const s = h() && h().s; if (!s || !s.run) return null;
  if (s.esc) return S('esc', 'It’s going to blow! Run back to the lift by the stairs.');
  if (s.hunt) return S('hunt', 'They saw you. Break their line of sight and hide in a locker or behind cover.', shown('act') ? '#act' : '');
  if (shown('boss')) return S('boss', 'Use the sniper, rockets and grenades on the mech, and keep moving from cover to cover.', '#wep');
  if (/scanner/i.test(txt('say'))) return S('scan', 'Get low to slip under the scanner.', '#low');
  return S('floor' + s.lvl + (s.cards.includes(s.lvl) ? 'down' : ''), txt('goal') + '. ' + (s.cards.includes(s.lvl) ? 'The gate opens now.' : 'Sneak room to room, and dart guards from behind.'));
}
const ready = setInterval(() => {
  if (!window.__h || $('go').disabled) return; clearInterval(ready);
  AURORA.start({ id: 'cobra-remission', game: 'Cobra Remission', version: VER, test: TEST, repo: 'the hova-matrix repo, folder cobra-remission/play', persona: 'You are the agent’s voice on the radio. You are warm, calm and quick, with a little humor.',
    spot: () => shown('menu') ? [.99, .97] : [.01, .36], live: true, welcome: 'Hi, I’m Aurora. Want me to teach you to sneak?', hello: 'Hi, I’m Aurora. Ask me anything, about the game or not.', say: '#say', facts: () => FACTS, state, coach, ask: ['How do I hide?', 'How do I beat a mech?'],
    files: ['game.js', 'world.js', 'intro.js', 'hero.js', 'gen.js', 'stages.js', 'zoom.js'].map(f => f + '?v=1.6'), extra: () => ['Game data: ' + JSON.stringify(h().s)], opened: () => h().pause && h().pause(true), closed: () => h().pause && h().pause(false) });
  let was; setInterval(() => { const m = shown('menu') ? 'menu' : shown('intro') ? 'intro' : 'base'; if (m !== was) { was = m; AURORA.log('screen: ' + m); AURORA.ui.place(); } }, 500);
}, 300);
})();
