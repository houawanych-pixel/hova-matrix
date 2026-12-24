# Homelancer Tabletop
The tabletop version of Homelancer, separate from the digital game.

- `index.html`, `tabletop.js`, `tabletop.css`: the board page. `solara.js`: the Solara places, lanes and card text.
- Positions, names and descriptions come from Homelancer Digital v13.576 (branch homelancer-v1.2). Special rules come from the owner's rulebooks.
- `tools/make_board.py`: draws the board. Print version by default; `HL_WEB=1` draws it without names for the page. The captures and station holograms it needs are described in `tools/boardgame/README.md` in the game repo.
- All pictures here are made from the game's own files. No Drive pictures are used.

## Versions
- v0.1: the Solara board. Zoom, drag, tap a place to open its card, show the six 4 x 6 card cuts.
