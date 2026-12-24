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

## Capital ship decks
`tools/capital_ship/decks.py` snaps the game's traced decks (`tools/trace/fleet_imperium_capital/decks_v2/plan_*.json`) to 48 x 24 quarter-inch squares (14 m each, 12 x 6 in, three 4 x 6 cards a deck). Every lift sits on the same squares on every deck, and the script checks that every room can be reached with the right key card. Room names come from the owner's dungeon route map, then the game's own labels. `draw.py` draws the decks, `card.py` the ship card and token.
