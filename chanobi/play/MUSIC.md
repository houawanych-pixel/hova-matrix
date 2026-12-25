# Chanobi music
Songs made in Mureka (Dec 25, 2026), two takes each, named `<mood>-1.mp3` / `-2.mp3` in `music/`: stage1..stage6, chase, battle, clutch.
- `override.cfg` + `tune.gd` load beside `index.pck` and tell the page the mood. The game build itself is not changed.
- `music.js` plays and fades the songs and runs the Music button.
- When a new build is exported, replace only index.pck / index.js / index.wasm and the index.pck size in index.html. Keep the preloadFile lines, music.js, tune.gd, override.cfg and music/.
- Mood: chase when an alarm is on, battle when a guard is within 4 m (boss 9 m), clutch when health is 34 or less during a fight.
