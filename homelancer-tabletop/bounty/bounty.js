(() => {
'use strict';
const H = window.HUNT, $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)'), wait = ms => new Promise(ok => setTimeout(ok, still.matches ? 30 : ms));
const cr = n => n.toLocaleString('en-US'), plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'), wants = t => t ? (t === 6 ? 'a 6' : t + ' or higher') : '';
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
let count = 1, pick = [0, 1, 2, 3].map(i => ({ rank: 0, level: 4, job: H.JOBS[i % 4 === 0 ? 0 : 4].id, nukes: 0 })), P = [], at = 0, busy = false, faces = [null, null], run = 0;
// ---- setup
const opt = (list, v) => list.map(([k, t]) => '<option value="' + k + '"' + (String(k) === String(v) ? ' selected' : '') + '>' + t + '</option>').join('');
function setup() {
  document.querySelectorAll('[data-n]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === count));
  $('pilots').innerHTML = pick.slice(0, count).map((p, i) => {
    const j = H.JOBS.find(q => q.id === p.job), t = H.need(p.rank, j.rank), can = p.level >= H.NUKE_LEVEL;
    return '<div class="pilot" data-i="' + i + '"><b>' + (count > 1 ? 'Pilot ' + (i + 1) : 'You') + '</b><label class="m">Mission<select data-k="job">' + opt(H.JOBS.map(q => [q.id, H.RANKS[q.rank] + ' rank: ' + q.name + ', ' + cr(q.pay) + ' credits']), p.job) + '</select></label>' +
      '<label>Your rank<select data-k="rank">' + opt(H.RANKS.map((r, k) => [k, r + ' rank']), p.rank) + '</select></label><label>Your ship<select data-k="level">' + opt(Array.from({ length: 12 }, (_, k) => [k + 1, H.mark(k + 1) + ', level ' + (k + 1)]), p.level) + '</select></label>' +
      '<label class="m">Nukes, 400 credits each<select data-k="nukes"' + (can ? '' : ' disabled') + '>' + (can ? opt([0, 1, 2, 3, 4, 5].map(n => [n, n ? plural(n, 'nuke') : 'None']), p.nukes) : '<option>Needs a level 8 ship</option>') + '</select></label>' +
      '<p class="odd">' + (t ? 'You need ' + wants(t) + ' to hit.' : 'Three ranks above you: no roll can hit.' + (can && p.nukes >= 4 ? ' Four nukes can do it.' : ' You need a level 8 ship with four nukes, or a higher rank.')) + '</p></div>';
  }).join('');
}
$('pilots').onchange = e => { const s = e.target.closest('select'); if (!s) return; const i = +s.closest('.pilot').dataset.i, k = s.dataset.k; pick[i][k] = k === 'job' ? s.value : +s.value; if (pick[i].level < H.NUKE_LEVEL) pick[i].nukes = 0; setup(); $('pilots').querySelector('[data-i="' + i + '"] [data-k="' + k + '"]').focus(); };
document.querySelector('.count').onclick = e => { const b = e.target.closest('button'); if (b) { count = +b.dataset.n; setup(); } };
$('cards').innerHTML = [['bounty-1', 'Vexa Drak bounty card'], ['bounty-2', 'Garrik Rend bounty card'], ['bounty-3', 'Nyx Dar’Kesh bounty card'], ['bounty-4', 'Lord Kraeg bounty card'], ['ambush', 'Ambush card'], ['ship-fight', 'Ship fight rules card']].map(([f, a]) => '<a href="card-' + f + '.webp?v=0.5"><img src="card-' + f + '.webp?v=0.5" alt="' + a + '" loading="lazy" width="1500" height="1000"></a>').join('');
// ---- play
const me = () => P[at], solo = () => P.length === 1, stuck = p => !H.target(p) && !p.nukes;
function die(el, n, cls) { el.className = cls || ''; el.innerHTML = Array.from({ length: 9 }, (_, i) => n && PIPS[n].includes(i + 1) ? '<u></u>' : '<span></span>').join(''); }
function show(msg) {
  const p = me(), b = H.boss(p), won = p.done === 'won', t = H.target(p), hunt = p.job.kind === 'bounty', R = H.RANKS[p.job.rank], stage = Math.min(p.stage, H.stages(p) - 1), over = P.every(q => q.done);
  if (msg !== undefined) $('say').textContent = msg;
  $('scene').className = 'scene' + (b || won || !hunt ? '' : ' waves'); $('who').src = hunt ? p.job.id + '.webp' : 'fighter.webp'; $('who').alt = hunt ? p.job.name : 'Raider fighter';
  $('step').textContent = p.job.at + (p.job.sq ? ', ' + p.job.sq : '');
  $('name').textContent = won ? (hunt ? p.job.name + ' captured' : 'Cargo delivered') : p.done ? 'You blew up' : b ? p.job.name : 'Ambush ' + (stage + 1) + ': ' + plural(p.left, 'ship') + ' left';
  $('odds').textContent = won ? 'You earn ' + cr(p.job.pay) + ' credits.' + (p.used ? ' Your ' + plural(p.used, 'nuke') + ' cost ' + cr(p.used * H.NUKE_PRICE) + '.' : '') : p.done ? 'No pay.' : t ? R + ' rank. You need ' + wants(t) + '.' : R + ' rank. No roll can hit. Use a nuke.';
  const f = $('fleet'); f.className = b || won ? 'boss' : ''; f.hidden = !!p.done; f.setAttribute('aria-label', b ? plural(Math.ceil(p.left / 5), 'hit') + ' to go' : p.left + ' of 10 ships left');
  f.innerHTML = Array.from({ length: b ? 2 : 10 }, (_, i) => '<span class="' + (i < (b ? Math.ceil(p.left / 5) : p.left) ? '' : 'x') + '"></span>').join('');
  $('track').innerHTML = Array.from({ length: H.stages(p) }, (_, i) => '<li class="' + (won || i < p.stage ? 'ok' : i === p.stage ? 'on' : '') + '">' + (i < p.job.waves ? 'Ambush ' + (i + 1) : 'Boss') + '</li>').join('');
  $('turn').textContent = (solo() ? '' : p.name + ': ') + (p.done ? (won ? 'mission done' : 'mission lost') : p.rolls ? plural(p.rolls, 'roll') + ' left' : 'turn over'); $('turn').textContent = $('turn').textContent.replace(/^./, c => c.toUpperCase());
  const bar = (n, k, c) => '<span>' + n + '</span><div style="--k:' + c + '">' + Array.from({ length: H.START[k] }, (_, i) => '<s class="' + (i < p[k] ? '' : 'x') + '"></s>').join('') + '</div><span>' + p[k] + ' of ' + H.START[k] + '</span>';
  $('ship').innerHTML = bar('Shield', 'shield', '#60b8ff') + bar('Hull', 'hull', '#ff9650') + '<span>Missiles</span><div></div><span>' + p.missiles + ' of 30</span>';
  const can = !busy && !p.done && p.rolls > 0, next = p.done || !p.rolls || stuck(p);
  $('roll').disabled = busy || (!next && !t);
  $('roll').textContent = over ? 'Fly out again' : next && !(solo() && p.done) ? (stuck(p) && !p.done ? 'Pull out, no pay' : solo() ? 'Next turn' : 'Pass to ' + (P[nextUp()] || p).name) : t ? 'Roll' : 'No roll can hit';
  for (const [id, n, k] of [['repair', 'Repair kit', 'hull'], ['shieldfix', 'Shield repair', 'shield']]) { $(id).textContent = n + ', ' + p[id]; $(id).disabled = !can || !p[id] || p[k] >= H.START[k]; }
  $('nuke').textContent = 'Nuke, ' + p.nukes; $('nuke').disabled = !can || !p.nukes || p.rolls < H.ROLLS;
  $('others').innerHTML = solo() ? '' : P.map((q, i) => '<p class="' + (i === at ? 'me' : '') + '"><span>' + q.name + ', ' + q.job.name + '</span><span>' + (q.done === 'won' ? cr(q.job.pay) + ' credits' : q.done ? 'Blew up' : H.boss(q) ? 'At the boss' : 'Ambush ' + (q.stage + 1)) + '</span></p>').join('');
}
function nextUp() { for (let k = 1; k <= P.length; k++) { const i = (at + k) % P.length; if (!P[i].done) return i; } return at; }
function start() { run++; busy = false; P = pick.slice(0, count).map((p, i) => H.pilot(count > 1 ? 'Pilot ' + (i + 1) : 'You', p.rank, p.level, p.job, p.nukes)); at = 0; $('setup').hidden = true; $('play').hidden = false; scrollTo(0, 0); blank(); show(opening()); }
const opening = () => { const p = me(); return H.boss(p) ? p.job.name + ' is alone now. Two hits to win.' : p.job.kind === 'bounty' ? p.job.name + '’s crew is in your way.' : 'Raiders are after the cargo.'; };
function blank() { faces = [null, null]; [...$('dice').children].forEach(e => die(e, 0)); }
function after(e) {
  const p = me(), hunt = p.job.kind === 'bounty'; if (e.won) return hunt ? 'You got them. ' + p.job.name + ' is in your hold.' : 'The cargo is through.';
  if (e.cleared) return (e.nuke ? 'The nuke clears the wave.' : 'Wave cleared.') + (H.boss(p) ? ' Next turn: ' + p.job.name + '.' : ' The next one is waiting.');
  if (e.nuke) return 'The nuke lands. One more hit to win.'; if (e.hit) return H.boss(p) ? 'Hit! ' + (p.left > 5 ? 'Keep firing.' : 'One more to win.') : 'Hit! ' + plural(e.down, 'ship') + ' down.' + (e.down < 5 && p.left ? ' You’re low on missiles.' : '');
  return p.done ? 'Missed, and they hit your hull. That was the last of it.' : 'Missed. They hit your ' + e.lost + '.';
}
$('roll').onclick = async () => {
  if (busy) return; const p = me();
  if (P.every(q => q.done)) { start(); return; }
  if (!p.done && stuck(p)) { p.done = 'lost'; if (solo()) { back(); return; } }
  if (p.done || !p.rolls) { at = nextUp(); me().rolls = H.ROLLS; blank(); show(opening()); return; }
  const id = run, slot = $('dice').children[H.ROLLS - p.rolls]; busy = true; show('Rolling.');
  for (let i = 0; i < 7; i++) { die(slot, 1 + Math.floor(Math.random() * 6), 'r'); await wait(70); if (id !== run) return; }
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 6 + 1, e = H.roll(p, n); die(slot, n, e.hit ? 'h' : 'm'); busy = false; show(n + '. ' + after(e));
};
for (const k of ['repair', 'shieldfix']) $(k).onclick = () => { if (!busy && H.use(me(), k)) show(k === 'repair' ? 'One hull back.' : 'One shield back.'); };
$('nuke').onclick = () => { if (busy) return; const e = H.nuke(me()); if (e) show(after(e)); };
function back() { run++; busy = false; $('play').hidden = true; $('setup').hidden = false; setup(); scrollTo(0, 0); }
$('again').onclick = back; $('go').onclick = start; setup();
window.PLAY = { get P() { return P; }, get at() { return at; }, get busy() { return busy; } };
})();
