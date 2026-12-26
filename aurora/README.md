# Aurora, the guide for every game

The helper from My Echo Vision, with her free brain, as one file any game page can use. First used in the Homelancer Tabletop (`homelancer-tabletop/guide.js`).

## Add her to a game
1. Load her before the game's own scripts, so she catches errors: `<script src="/aurora/aurora.js?v=1.2"></script>` (use the right path from your page).
2. After the game's scripts, call `AURORA.start({...})`:

| Setting | What it is |
|---|---|
| `id`, `game`, `version` | A short id, the game's name, its version |
| `test` | `true` while building: problem reports, code questions, error notices. `false` for launch: guide only |
| `facts()` | The rules as text, one topic a line, starting with a heading ("Mining. Fly into..."). Without the brain she answers from these lines |
| `state()` | One paragraph: what the player has and what's on screen. Leave out anything that should stay secret |
| `coach()` | The next step: `{ id, text, sel }`. `sel` is the button to light up. `null` hides it, `undefined` waits. Also the tutorial |
| `finish()` | Text when the tutorial is over, else `null` |
| `places`, `show(id)` | Places she can point at, and how to show one |
| `persona`, `hello`, `welcome`, `ask` | Who she is in this game, her first words, quick questions |
| `say` | The element with the game's messages, for the event log |
| `files` | The game's scripts, for code questions |
| `extra()`, `save()` | More lines for a report, and the saved game as text |

`AURORA.log('text')` adds a line to the event log. If the page has `SOUND.duck(on)`, the music goes down while she talks.

## Reading a report
The last block is the player's saved game: `base64 -d | gunzip`. Her guess is an AI guess from part of the code, so check it.

## Good to know
- Brain: the free Echo Vision relay (`echo-brain`), with the key kept on the server. It has a limit, and when it's busy or offline she answers from `facts()`.
- Voice: the phone's own voice. Microphone: the browser's speech recognition. Where a browser has none, people type.
- Pictures: `idle`, `talk` and `wave` clips from My Echo Vision, colour on the left half and the cut-out on the right.
