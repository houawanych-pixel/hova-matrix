# Global Mecha Strike on the Hova Matrix

`play/` is the Godot 4.3 web export. Aurora, the guide, sits beside it and doesn't change the export:

- `guide.js`: what she knows, the tutorial, what goes in a problem report. `TEST = false` for launch.
- `play/aurora.gd`: her link to the game. `play/index.html` puts it next to the game with an `override.cfg` before the start.
- `../aurora/aurora.js`: Aurora herself, the same in every game.

**When you export a new version:** replace `index.pck`, `index.wasm` and `index.js`, and keep `play/index.html` (update only the two file sizes in it). If you do replace `index.html`, put back the lines that mention Aurora. If the names in `FacilityAssault.gd` or `BattleHud.gd` change (`unity`, `imperium`, `mechs`, `core`, `hud`, `cleared()`), update `look()` in `aurora.gd`. Set the version in `guide.js`.
