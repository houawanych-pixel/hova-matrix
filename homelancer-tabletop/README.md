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

## Play Solara rules (owner, Dec 24, 2026)
- Quarter-inch squares everywhere: the 12 inch board is 48 x 48. Mark One flies 8 squares a turn, Mark Two 12, Mark Three 16, and 4 more on a trade route. You arrive, and the fight starts on your next turn. One pilot token for everything.
- From the game: missiles 10 credits, mines 60, nukes 400.
- First pass, not yet approved: the first to bring in Lord Kraeg wins; a bounty at your rank or above moves you up a rank; Mark Two costs 3,000 and Mark Three 7,000, and come at levels 8 and 12; kits 100; docking repairs the ship for free; ships fire at each other within 12 squares, never at a docked ship or one in a fight; blow up a pilot carrying a bounty and you take it; blown up means the mission is lost and you restart at Liberty Hub.

## Ship duel rules (owner, Dec 24, 2026)
- Boosts by mark: one, two, three. A boost dodges. Ten mines, more on higher marks; one mine stops one missile. Fire as many missiles at once as the ship has fitted. Ammo runs down first, then the damage starts.
- From the rulebooks: move up to 2, range 5.
- First pass, not yet approved: mines 10, 12, 14 and missiles fitted 2, 3, 4 by mark; a missile hits on 3 or higher, 4 or higher in clouds and rocks; one of each kit; guns fire one shot when the missiles are gone. No nukes in duels yet.

## Ship fight rules (owner, Dec 24, 2026)
- Ranks C, B, A, S. Same rank: 4 or higher hits. One rank above you: 5. Two above: 6. Three above: no roll can hit.
- A wave is ten ships. A hit takes out five, so two hits clear it. Roll twice a turn, then pass. Hits carry over. One wave a turn at most.
- A miss costs you a chunk of life. If you blow up, you lose the mission and the pay.
- One missile blows up one ship; carry 30. Fewer missiles means a hit takes out fewer.
- Bounties: two ambushes by the target's crew, then the boss, then you capture them. Escorts: one or two ambushes by distance and difficulty. The ambush card is reused at any rank.
- Nukes: ships of level 8 and up, five at most, bought with credits. One clears a wave or drops a capital ship's shield.
- Ship marks: Mark One is levels 1 to 4, Mark Two 5 to 8, Mark Three 9 to 12.
- From the game: the targets, their ships, the pay (600 a rank) and the nuke price (400).
- Filled in to make it playable, not yet approved by the owner: shield 2 and hull 4, two of each kit, a kit takes one roll, a nuke takes the turn and counts as one hit on a boss, the boss takes two hits, a hit with no missiles takes out one ship, and the square each target hides in.
- `tools/bounty/cards.py` draws the cards.

## Capital ship decks
`tools/capital_ship/decks.py` snaps the game's traced decks (`tools/trace/fleet_imperium_capital/decks_v2/plan_*.json`) to 48 x 24 quarter-inch squares (14 m each, 12 x 6 in, three 4 x 6 cards a deck). Every lift sits on the same squares on every deck, and the script checks that every room can be reached with the right key card. Room names come from the owner's dungeon route map, then the game's own labels. `draw.py` draws the decks, `card.py` the ship card and token.
