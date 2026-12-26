# Homelancer Tabletop
The tabletop version of Homelancer, separate from the digital game.

- `index.html`, `tabletop.js`, `tabletop.css`: the board page. `solara.js`: the Solara places, lanes and card text.
- Positions, names and descriptions come from Homelancer Digital v13.576 (branch homelancer-v1.2). Special rules come from the owner's rulebooks.
- `tools/make_board.py`: draws the board. Print version by default; `HL_WEB=1` draws it without names for the page. The captures and station holograms it needs are described in `tools/boardgame/README.md` in the game repo.
- All pictures here are made from the game's own files. The owner cleared all of his pictures for the public page on Dec 24, 2026.

## Versions
- v0.1: the Solara board. Zoom, drag, tap a place to open its card, show the six 4 x 6 card cuts.
- v0.2: the Imperium Capital Ship: ship card (front and deck map), five decks on quarter-inch squares, and a one-inch arrow token you can walk through them.
- v0.3: room pictures on the station and planet cards, the mech and ship frame sheets, and the drone and pod on the ship card.
- v0.4: the mech fight screen (`fight/`). No dice, 4 actions a turn, part damage, and a string for the line of fire. `engine.js` holds the rules and all the numbers. Ship card pay is now 9,000 plus 2,250 for blowing up the ship. First-pass numbers, not yet approved by the owner: core 120, arms and legs 60, shield 120, 20 shield back a turn, two boosts a fight.
- v0.5: the bounty hunt (`bounty/`), ship fights with one six-sided die, one to four players on one phone, and six printable cards. `rules.js` holds the rules.
- v0.6: status cards for pilot, mech and ship, a token sheet, and the print page (`print/`) with every card so far. One pilot token stands for the player everywhere. Pilot life 4 and two care kits are placeholders, not yet approved by the owner.
- v0.7: the ship duel (`duel/`), player against player or the computer on the Solara board. `rules.js` holds the rules.
- v0.8: Play Solara (`play/`), the first full test game: fly, take missions, fight, get paid, one to four pilots or the computer. `game.js` holds the rules, `space.js` the board. The duel and the printed board are on the quarter-inch grid too.
- v0.9: the owner's 24 character markers (`markers/`). They are the tokens in every game and on the print page, and you pick your pilot in Play Solara.
- v0.10: the owner's own cards (`cards/`), viewable and printable, plus the Solara destinations card his instructions card asks for.

- v0.11: his mission board and weapons catalog in every ship game. Bounty cards redrawn with his markers. `tools/upscale.py` sharpens the marker art four times.
- v0.12: catalog dice in the mech fight. Pick Mark One, Two or Three.
- v0.13: 40 room cards, the search pile and a playable boarding page. v0.13.1: a button back to the green door.
- v0.14: boarding missions inside Play Solara. Each pilot plays one boarding turn on their own turn, so one can be in a ship, one on the ground and one flying.
- v0.15: boarding is a card game. Weapon, ammo and enemy cards, a pack with 8 slots, your ship as the armory, mech rooms.
- v0.16: trade lanes slide you across, three lane squares for one.
- v0.17: boarding on fixed maps (the normal way) or random rooms. `rooms/maps.js` holds the set layouts, found by `tools/rooms/maps.js`; `tools/rooms/mapcard.py` draws the map cards. First pass, not yet approved: three more ammo in your ship on the fixed map, and guards with no key left drop two ammo.
- v0.18: ships and mechs in space (`duel/chase.js`): firing slices, drift, dash, 45 degree turns, in one-inch spaces. Chase cards HL-RUL-03 and 04. First pass, not yet approved: all marks move the same; ships get one 45 degree turn with each move; mechs turn up to 90; ships reach 4 spaces, mechs 3; fire before or after moving. In 150-game runs a Mark One mech and a Mark Three ship come out about even, and at equal marks the mech nearly always wins.
- v0.19: Unity's and Orion's capital ships: 20 room cards and an 18-card crew each. Same class layout as the Imperium's ship, reskinned (Bible, Dec 14, 2026). Names and ranks from `scripts/roster_data.gd`. Not yet approved: life by rank 20, 30, 40, 40, 50, leader 60.
- v0.20 (owner's design, by voice, Dec 25, 2026): **roll the halls.** It is an RPG, like D&D: long games are fine and your status cards are your save. One die a hall (1 straight, 2 straight with a guard, 3 T, 4 T with a guard, 5 cross, 6 dead end), drawn on the grid or laid as a tile. Three halls, then that color's room cards. Every color has its own deck and stays its own color; Low stops at orange, Medium at red, High at purple. Soldiers are rank C, B or A by color, rolled 1-3 or 4-6; S rank is only for bosses. Sneak past a hall guard on 4 or more. Only the main rooms are cards; the filler rooms are shelved (they stay on the fixed maps). New Bio Lab room. Unity and Orion facilities. Ship weapon sheets with numbered slots (6, 9, 12, from the owner's SHIP TEMPLATES).
- First pass, not yet approved: three halls a color, 4 or more to sneak, soldiers leave two ammo and S-rank bosses four, the yellow and orange key guards carry the safe's two pieces.
- Dec 25, 2026: owner OK'd the first-pass enemy life, ammo and reach numbers for testing. On the Hova Matrix home page as card 11.

- v0.21 (owner's design, by voice, Dec 25, 2026): **a faster game.** Lasers never run out, so no hunting for ammo; heavy weapons (rocket launcher, grenades) are the ones with limited shots. Everyday missions in Play Solara are one roll at the waypoint; battleships and facilities are the dungeons. Halls grow as you go: 3 yellow, 4 orange, 5 red, 6 purple, and you start in yellow. Guards in halls by color: 5-6, 4+, 3+, up to three. Stealth Gear adds one to a sneak. You move by hall or room, not by squares. On a ship the mission's difficulty sets the troops' rank. The Bio Weapon, our own alien (`tools/rooms/creature.py`), is loose in the Bio Lab and fights like a boss. Shell SMG and ammo cards are shelved.
- First pass in v0.21, not yet approved: laser damage is the roll times ten (mechs times 30), rocket 50, grenade 30, bosses 80 and 90 life, Bio Weapon 100, a miss on an everyday mission costs 20, Super Missile +1 and nuke +2 to that roll, two rockets in the Armory and from an S rank. Lord Kraeg is still a full fight. Space still counts squares. Computer player at its own rank: Low nearly always, Medium about 95%, High about 85%; one rank under, High about 55%. A dungeon is 7, 10 or 13 turns and a full Solara game about 28 rounds (it was about 62).

- v0.22 (owner, by voice, Dec 25, 2026): Lord Kraeg is a boarding mission. Board his capital ship, fight down to purple, beat him, and bring him to a Unity station to win. The named villains are rank S: Vexa, Garrik or Nyx holds the red deck on an Imperium ship. First pass: Kraeg 100 life. Computer player at S rank wins about 75% on rolled halls.

- v0.23: music and sound. `sound.js` plays Hova's own Homelancer songs by place: Space Station when docked, Spaceways in space, Dungeon aboard, Bio Lab in the Bio Lab, Rift Gate Collapse for the bosses. New songs made in Mureka on Dec 25, 2026 (takes 1 and 2 of each). Sound effects are from the Homelancer library; `dice.mp3` was made in ElevenLabs. Music and Sound buttons at the top remember your choice.

- v0.24 (owner, by voice, after playing it): hop from place to place, no squares to count; flights are straight lines, no zigzags; asteroid fields are half speed; docking no longer heals for free. First pass, not yet approved: a repair is 50 credits a point, a kit is 1,000 (20 points). A pilot who is blown up still restarts with a new ship for free. Computer games run about 36 rounds.

- v0.25: Play Solara saves itself on the device after every step, dungeon included. Come back and tap Continue. One saved game at a time.

- v0.26 (owner, by voice): travel has risk. Go through a nebula or asteroid field, or go around. Around is one turn longer and safe. Through: roll 1D6, 1 or 2 clear, 3 or 4 asteroids hold you up a turn, 5 or 6 pirates. Pirates: two rolls, each hit takes out half, one hit carries to next turn. The mess hall, galley and the other shelved rooms are back in the digital dungeons, mixed in with the halls; the printed deck stays as it was. First pass, not yet approved: a hit is 4 or more, a miss costs 10 life, beating the pirates pays 500 credits, a boost gets you away, and in open space pirates come on a 6. This replaces half-speed asteroid fields. New printed card: TRAVEL (HL-REF-02).

- v0.27: the New Terra map (`new-terra/`, `tools/terra/`), from Hova's own seamless 3 x 3 map in Drive (`HL_NewTerra_SeamlessMap_20261109_v1.png`), cleaned and sharpened. Facility missions land at Port Meridian and go to Elyza's facility of the right level: Old Mine (Low), Foundry Shaft (Medium), Cold Store (High). Nine printable cards. The soldiers inside are still the Imperium's: there is no Elyza crew art yet.

## Rules (owner, Dec 24, 2026; code in `bounty/rules.js`, `duel/rules.js`, `play/game.js`)
- **Missions**: roll 1D6 on the mission board, then 1D6 on the Solara destinations card. The mission board is the newest one ("draft payouts").
- **Ranks** C, B, A, S. Same rank hits a wave on 4 or higher, one above 5, two above 6, three above can't be rolled. Low, Medium and High missions are C, B and A rank; Lord Kraeg is S.
- **Waves**: ten ships, a hit takes out five and costs five missiles, two rolls a turn, hits carry over, one wave a turn. A miss costs life. Blow up and you lose the mission and the pay.
- **Bosses, duels**: weapon dice from his weapons catalog. Bounties are two ambushes, then the boss, then capture. Escorts have one or two ambushes.
- **Mech fight** (`fight/engine.js`): four actions a turn. Pulse cannon on the left arm, laser cannon on the right, missile in the core (Super Missile from Mark Two), all with catalog dice. The shield soaks first, the rest hits the picked part, cover halves the total. If one mech can reach the other with the string, both can.
- **Boarding in Play Solara**: rescue and capture are on a capital ship at the rolled destination, destroy is the facility on New Terra. `rooms/view.js` draws the rooms for both pages. First pass: pay on getting out; die and you restart at Liberty Hub.
- **Duels**: one mine stops one missile; a boost dodges, one, two or three by mark; fire as many missiles at once as the ship has fitted.
- **Ships**: Mark One is levels 1 to 4, Two 5 to 8, Three 9 to 12. They fly 8, 12 and 16 quarter-inch squares a turn. **Trade lanes slide you across: three lane squares count as one** (the digital game flies at about 3,000 m/s and 10,000 in a lane), so almost any single lane is one turn. Nukes need level 8. One pilot token for everything.
- **First pass, not yet approved**: shield and hull 20/40, 30/60, 40/80 by mark; a miss costs 15; kits give 20; mech shield 20/30/40, core 40/60/80, arms and legs 20/30/40 by mark, 5 shield back a turn; boss life 30, 50, 80, 120 and guns 2d6, 3d6, 3d8, 4d8; missiles and mines come ten for the catalog price; missiles in a duel do 3d6 and cover halves it; a finished mission at your rank or higher ranks you up; Mark Two 7,000 and Mark Three 12,000 (the digital game's prices); one re-roll of a mission; range 12; first to bring in Lord Kraeg wins; blow up a pilot carrying a bounty and you take it.
- Super Missiles and nukes are in. The three upgraded mines are not used yet.

## Still to build (owner, Dec 24, 2026)
- **How you travel and fight (owner, by voice)**: the ship is for the galaxy map, it travels faster. Mechs are the heart of the fighting: they fight better and are more maneuverable. On foot is for tight rooms. Your ship is your home base on a mission, like Samus's: restock there, but not everywhere.
- **Sides in Solara**: Unity and its ally Orion against the Imperium. Each side has its own capital ship, so card sets for the Imperium, Orion and Unity ships and for each facility. They are set cards; the randomizer shuffles more of them together. Names and rooms come from the game's lore, never made up.
- A digital card game demo that is also the printed card game (owner, inspired by the Resident Evil card game). New Terra and Haven on the grid. Isometric ship, mech and weapon cards with status. Other star systems.

## Room cards (`rooms/`, `tools/rooms/`)
- Forty 4 x 6 cards, 24 x 16 quarter-inch squares, a two-square door in the middle of an edge, so any two doors join. `layouts.py`, `cards_ship.py`, `cards_base.py` hold every room; `render.py` builds them in Blender (`pip install bpy`) from the game’s own props and floor plates (`tex/`: its `assets/kit/walls` pictures, sharpened with `tools/upscale.py`, plus a rock floor); `compose.py` adds squares, door colours and names; `export.py` writes `rooms/cards.js`; `itemcards.py` draws the search pile, rewards and rules card.
- Owner's rules: T, cross and dead-end rooms, few doors, key doors yellow, orange, red, purple, objective rooms for the hostage or target, puzzle pieces with a special weapon or tool as the reward.
- **Fights are cards (owner, by voice, inspired by the Resident Evil card game: the idea only, none of its cards, art or words)**: enough ammo takes the enemy out, a little gets you away. Come prepared, find more, carry only so much, stock up at the armory or at your own ship, and in some areas you can't. In mech rooms you're in your mech, which hits harder and is quicker.
- **First pass, not yet approved**: twelve cards a mission; one action a turn; 4 lives; 8 slots; the starting pack and what waits in your ship; every weapon, enemy and boss number in `rules.js`; 10 more life for each rank above yours, 30 for mechs; on High missions your ship pulls away; what's in the search pile; the three rewards; the lift when every door is used up. The computer wins about nine in ten at its rank, half at one rank above, half on High missions, about 22 turns.

## Capital ship decks
`tools/capital_ship/decks.py` snaps the game's traced decks (`tools/trace/fleet_imperium_capital/decks_v2/plan_*.json`) to 48 x 24 quarter-inch squares (14 m each, 12 x 6 in, three 4 x 6 cards a deck). Every lift sits on the same squares on every deck, and the script checks that every room can be reached with the right key card. Room names come from the owner's dungeon route map, then the game's own labels. `draw.py` draws the decks, `card.py` the ship card and token.
