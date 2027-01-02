// What Aurora knows about Hova Arena. The guide herself is ../../aurora/aurora.js, the same one in every game on Hova Matrix.
(() => {
'use strict';
if (!window.AURORA) return;
const TEST = true, VER = 'v1.3', $ = s => document.querySelector(s), H = () => window.HA, up = s => { const e = $(s); return !!e && !e.hidden; }, PHONE = matchMedia('(pointer:coarse)').matches;   // TEST: set to false for launch, then she's only the guide
const cast = () => (H().CAST || []).map(c => c[1] + ' (' + c[4].toLowerCase() + ', ' + c[5].toLowerCase() + ')').join('; '), group = r => (H().CAST || []).filter(c => c[4] === r).map(c => c[1]).join(', ');
const FACTS = () => `Hova Arena. Hova's team arena game: you run a big map with computer teammates, and when you get close to an enemy the camera swings to the side for a one on one duel. Early build, one player.
Winning. Break both towers in one lane, top, middle or bottom, then step into the ring of the boss in the back corner and bring him down. That wins the match.
The boss. Watch the red circles on the ground and get out of them. He only wakes up when one lane is open and you step into his ring.
Healing. Your base heals you. Healers on your team help too.
Getting knocked out. You come back after a few seconds. The score at the top counts knockouts, but knockouts alone don't win.
The opening screen. Pick a fighter, a stage and your own team's boss, then tap Fight.
Moving on the map. Left stick on a phone, W A S D or arrows on a computer. Pinch or the mouse wheel zooms, and the map and the duel each remember their own zoom.
Duels. Get close and you lock on. Toward them is forward, away is back. Switch left and Switch right move your lock to another enemy. Break lock lets go so you can run.
Blocking. Hold back, on the ground or in the air. Block slides with down and back, and jump-ins standing up. Grabs and hits from behind get through.
Easy combo. Keep tapping L, or hold it: jabs, kick, heavy, launcher, chase, air hits twice, and a super if you have a bar.
Rush combo. Keep tapping M, or hold it: two kicks, heavy, rising attack, super dash after them, air kicks, and a super if you have a bar.
Combo by hand. L, L, M, H, Special, then hold up to chase. In the air: L, M, H, jump, L, M, H, Special.
Dash. The super dash flies straight at your target, even through small shots, but it can be blocked. A short dash is L and M together, or forward twice.
Grab. Walk up and grab. It beats blocking. Hold back to throw them behind you. Tap Grab right away to escape one.
Duck. Hold down. Shots and high kicks go over you. Down and M is a slide kick, down and H is a rising kick.
Axe kick. Forward and H hits people who block low. Dive kick. In the air, down and H.
Jumping. Jump again in the air for a double jump. Down then up is a super jump, high enough for a one story ledge. Jump into a ledge and jump again to kick off it.
Super and Ult. Super costs one bar and Ult costs three. While a super is hitting, tap Super again with three bars for the Ult.
Assist. A partner steps out of a portal and throws one fireball. Use it to keep a combo going.
Corners. Ledges and cliffs are walls. A big special into one bounces them back to you. In Mega City a big enough blast drops a building.
Keyboard. W A S D moves, U light, I medium, O heavy, J special, G grab, Shift super dash, Space jump, L super, K ultimate, Q and E switch, H assist, F lock on or off.
Kinds of fighters. All-round: ${group('All-round')}. Healers: ${group('Healer')}. Tanks: ${group('Tank')}. Grapplers: ${group('Grappler')}. Rushdown, the fast ones: ${group('Rushdown')}. Casters, who fight from far: ${group('Caster')}. Brawlers: ${group('Brawler')}.
All the fighters. ${cast()}.
Good first fighter. Lance, a swordsman who is good at everything. Hova's grabs beat blocking, and the Blue-Gold Mech is huge and can fly.
Stages. Ten: ${(H().STAGES || []).map(s => s.name || s.n).join(', ')}.
Bosses. ${Object.entries(H().BOSS || {}).filter(([k]) => !/trinity[23]/.test(k)).map(([, b]) => b.n).join(', ')}. Threefold changes form twice.
Menu. The Menu button has every move of your fighter, and Main menu to leave the match.
Not in the game yet. Playing against other people online, sound effects and music. Your teammates are the computer.
Talking to Aurora. Tap her icon and it turns red: she is listening, and the game goes on while you talk. Tap it again to stop. Hold it down, or say open the big chat, to bring her up full size. You can drag the icon anywhere, and you can ask her about anything, not only the game.`;
const towers = t => H().all.filter(e => e.kind === 'tower' && e.team === t && e.alive);
function state() {
  if (!H()) return 'loading.'; const P = H().P, lock = H().sel, pick = up('#pick'); if (pick) return 'On the fighter select screen. Picked ' + $('#sn').textContent + ': ' + $('#sr').textContent + ' ' + $('#bs').textContent + '.';
  if (!P) return 'loading.'; const S = (H().STAGES || []).find(s => s.id === H().stage) || {};
  return (H().over ? 'The match is over: ' + $('#end h2').textContent + '. ' : 'In a match') + ' on ' + (S.name || S.n || H().stage) + ', playing ' + P.name + ' (' + (P.role || '').toLowerCase() + '). ' + (P.alive ? 'Health ' + Math.round(P.hp / P.max * 100) + ' percent, super meter ' + Math.floor(P.meter) + ' of 5 bars. ' : 'Knocked out, coming back soon. ') + (document.body.classList.contains('duel') ? 'In a duel with ' + ($('#fn').textContent || 'an enemy') + '. ' : 'Running on the map. ') + 'Knockouts ' + H().score[P.team] + ' to ' + H().score[1 - P.team] + '. Enemy towers standing: ' + (towers(1 - P.team).map(t => t.lane + ' lane').join(', ') || 'none') + '. Own towers standing: ' + towers(P.team).length + '. Enemies near: ' + (H().all.filter(e => e.kind === 'f' && e.team !== P.team && e.alive && Math.hypot(e.x - P.x, e.z - P.z) < 12).map(e => e.name).join(', ') || 'none') + '.';
}
function open() { const t = towers(1 - H().P.team); return ['top', 'mid', 'bot'].some(l => H().all.some(e => e.kind === 'tower' && e.team !== H().P.team && e.lane === l) && !t.some(e => e.lane === l)); }
function coach() {
  const S = (id, text, sel) => ({ id, text, sel }); if (!H() || up('#load')) return null; if (up('#pick')) return S('pick', 'Pick a fighter. Lance is a good first one. Then tap Fight.', '#go');
  const P = H().P; if (!P || H().over || H().busy) return null; if (!P.alive) return S('dead', 'You’re down for a few seconds. Then head back out with your team.');
  if (document.body.classList.contains('duel')) return P.hp / P.max < .3 ? S('low', 'You’re low. Hold back to block, or break the lock and run to your base to heal.', '#free') : P.meter >= 3 ? S('ult', 'You have three bars. Land a combo, then tap Ult.', '[data-b="X"]') : S('duel', PHONE ? 'Keep tapping L for a whole combo. Hold back to block.' : 'Keep pressing U for a whole combo. Hold back to block.', '[data-b="L"]');
  if (P.hp / P.max < .35) return S('heal', 'Go back to your base to heal.');
  if (open()) return S('boss', 'A lane is open! Run to the back corner and step into the boss’s ring. Dodge the red circles.');
  return S('lane', 'Follow a lane with your teammates and hit the enemy tower. Get close to an enemy and the duel starts.');
}
const ready = setInterval(() => {
  if (!H() || !H().CAST || up('#load') || !(up('#pick') || H().P)) return; clearInterval(ready);
  AURORA.start({ id: 'hova-arena', game: 'Hova Arena', version: VER, test: TEST, repo: 'the hova-matrix repo, folder hova-arena/play', persona: 'You are the fighter’s coach and teammate. You are warm, quick and a little playful.', spot: () => up('#pick') ? [1, .02] : [.37, .02], live: true,
    welcome: 'Hi, I’m Aurora. Want me to teach you to play?', hello: 'Hi, I’m Aurora. Ask me anything, about the game or not.', facts: FACTS, state, coach, finish: () => H().over ? 'Good match. Try another fighter, they all play differently. Tap me any time.' : null, files: ['game-1.3.js'], ask: ['How do I win?', 'How do I block?', 'Who should I pick?'],
    opened: () => { H().manual = true; }, closed: () => { H().manual = false; } });
  let was; setInterval(() => { const s = up('#pick') ? 'select' : 'match'; if (s !== was) { was = s; AURORA.log('screen: ' + s); AURORA.ui.place(); } }, 500);
}, 400);
})();
