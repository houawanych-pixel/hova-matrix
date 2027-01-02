# Aurora Intel — source

Aurora Intel (formerly Hov GTA) is a Godot 4.3 game set in real Midtown Manhattan.
It grew out of the open-source game Defy (github.com/openfw-game/defy, MIT — see ../LICENSE-defy-MIT.txt).

`aurora-intel-v1.2.bundle` holds every commit from Hov GTA v0.1 to Aurora Intel v1.2 on top of Defy.
`aurora-intel-v1.3.bundle`, `aurora-intel-v1.4.bundle` and `aurora-intel-v1.5.bundle` hold only what changed after that. Pull them in order.

    git clone https://github.com/openfw-game/defy aurora-intel
    cd aurora-intel
    git pull path/to/aurora-intel-v1.2.bundle HEAD
    git pull path/to/aurora-intel-v1.3.bundle HEAD
    git pull path/to/aurora-intel-v1.4.bundle HEAD
    git pull path/to/aurora-intel-v1.5.bundle HEAD

Open in Godot 4.3, or export and publish with `bash web/publish.sh <hova-matrix folder>`.

- Building shapes: NYC Open Data (see ../CREDITS-city-data.txt)
- Cars, trucks, motorcycles, walking tanks and 48 of the characters: made by Hova in Tripo, lightened and rigged for the game
- Movement: Mixamo clips
- Breaking buildings, effects, day and night, gunship and mechs: from Future Warfront
- Aurora (stand-in body: Serin) and the people on the streets: Homelancer
- Music: Mureka. Sound effects: ElevenLabs and the shared sound library. Street and rider voices: the My Echo Vision voice cloner (Pocket TTS, Kyutai, CC BY 4.0)
