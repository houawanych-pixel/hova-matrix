// Every number of the ship combat rules that still needs playtesting, in one place. Change one here and the whole game follows.
// From the owner's Master Gameplay and Combat Design Update, Dec 27, 2026. "his" is his number, "first pass" isn't approved yet.
(function (root) {
'use strict';
const N = {
  // pulse is the Nexus Blue Shieldbreaker, laser the Nexus Yellow Balancer, plasma the Nexus Red Ripper (names from Homelancer Digital)
  // how hard each kind of weapon hits shield and hull. His: one kind is balanced, one is for shields, one is for hull. The multipliers are a first pass
  against: { pulse: { shield: 2.5, hull: .5 }, laser: { shield: 1, hull: 1 }, plasma: { shield: .5, hull: 1.25 }, missile: { shield: .5, hull: 1 } },   // his, Dec 29: a missile does half on a shield and all of it on the hull
  kind: { pulse: 'Breaks shields', laser: 'Good at both', plasma: 'Breaks hull' },
  wings: [.5, .25],           // his: at half hull one wing goes, at a quarter the other one
  superHull: .5,              // his: a Super Missile on bare hull takes half of its full hull
  boosts: 3,                  // his: never more than three
  nukes: 2,                   // his proposal: two at most (it was five)
  nukeLevel: 8,               // his, from before: a level 8 ship or better carries them
  mineStops: 2,               // his, Dec 29: one mine destroys two missiles. A Super Missile takes one mine
  mineGroup: 5,               // first pass: this many mines take out half a pirate wave
  mineSlip: 3, slipNeeds: 3,  // first pass: drop this many mines and roll this or more to get away without a boost
  shieldBack: 5,              // first pass: shield that comes back each turn, not while pirates are on you
  hullPoint: 50               // first pass: credits to fix one point
};
if (typeof module !== 'undefined') module.exports = N; else root.HL_NUMBERS = N;
})(this);
