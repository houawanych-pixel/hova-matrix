# Hov GTA — source

Hov GTA is built on the open-source Godot game Defy (github.com/openfw-game/defy, MIT licence — see ../LICENSE-defy-MIT.txt).

`hov-gta-v0.5.bundle` holds every Hov GTA commit (v0.1 to v0.5) on top of Defy:

- v0.1 Kenney city (downtown, commercial, suburbs, industrial, park), traffic, Homelancer touch controls, radar and live map
- v0.2 FIGHT button with real Mixamo punch/kick clips retargeted onto the player
- v0.3 RUN · JUMP · FIGHT in one row, full screen button
- v0.5 HUD scales to screen height (thumb-sized on phones)

To rebuild the project:

    git clone https://github.com/openfw-game/defy hov-gta
    cd hov-gta
    git pull path/to/hov-gta-v0.5.bundle HEAD

Open in Godot 4.3, export preset "Web". City models: Kenney City Kits (CC0). Animations: Mixamo clips.
