# Aurora, the guide for every game

The helper from My Echo Vision, with her free brain, as one file any game page can use. First used in the Homelancer Tabletop (`homelancer-tabletop/guide.js`).

## Add her to a game
1. Load her before the game's own scripts, so she catches errors: `<script src="/aurora/aurora.js?v=2.0"></script>` (use the right path from your page).
2. After the game's scripts, call `AURORA.start({...})`:

| Setting | What it is |
|---|---|
| `id`, `game`, `version` | A short id, the game's name, its version |
| `test` | `true` while building: problem reports, code questions, error notices. `false` for launch: guide only |
| `facts()` | The rules as text, one topic a line, starting with a heading ("Mining. Fly into..."). Without the brain she answers from these lines |
| `state()` | One paragraph: what the player has and what's on screen. Leave out anything that should stay secret |
| `coach()` | The next step: `{ id, text, sel }`. `sel` is the button to light up. `null` hides it, `undefined` waits. Also the tutorial |
| `finish()` | Text when the tutorial is over, else `null` |
| `places`, `show(id)` | Places she can point at (or a function that gives them fresh), and how to show one |
| `persona`, `hello`, `welcome`, `ask` | Who she is in this game, her first words, quick questions |
| `say` | The element with the game's messages, for the event log |
| `files` | The game's scripts, for code questions |
| `code()` | Instead of `files`: hand over the code yourself, as `{ name: text }` (used for Godot games) |
| `read(text)`, `hush()` | If the game has that line recorded, play it and return a promise, else `null` and the phone's voice reads it. `hush()` stops it |
| `repo` | Where the code lives, for the first line of a problem report |
| `live(on)` | Give this to let people talk while they play: a tap turns the icon red and she listens, nothing covers the screen. Holding the icon opens the big screen. Called when it goes on or off, for example to give the game its keys back. `true` is enough when the game needs nothing |
| `opened()`, `closed()` | Called when her talk screen opens and closes, to pause the game |
| `extra()`, `save()` | More lines for a report, and the saved game as text |

`AURORA.log('text')` adds a line to the event log. If the page has `SOUND.duck(on)`, the music goes down while she talks.

## Godot games
`games/global-mecha-strike/play/aurora.gd` in the gametapgo repo shows how. The page copies it and an `override.cfg` in next to the game before it starts, so the game's own export isn't touched and any new export keeps working. It tells the page what's going on, where the buttons are, and what the code says. Set `window.AURORA_QUIET` before loading `aurora.js` to leave out the engine's own chatter.

## Reading a report
The last block is the player's saved game: `base64 -d | gunzip`. Her guess is an AI guess from part of the code, so check it.

## Good to know
- Brain: the free Echo Vision relay (`echo-brain`), with the key kept on the server. It has a limit, and when it's busy or offline she answers from `facts()`.
- Voice: the phone's own voice. Microphone: the browser's speech recognition. Where a browser has none, people type.
- Pictures: `idle`, `talk` and `wave` clips from My Echo Vision, colour on the left half and the cut-out on the right.
