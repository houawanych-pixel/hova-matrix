# Hov GTA — source

Hov GTA is built on the open-source Godot game Defy (github.com/openfw-game/defy, MIT licence — see ../LICENSE-defy-MIT.txt).

`hov-gta-v0.9.bundle` holds every Hov GTA commit (v0.1 to v0.9) on top of Defy:

- v0.1 Kenney city (downtown, commercial, suburbs, industrial, park), traffic, Homelancer touch controls, radar and live map
- v0.2 FIGHT button with real Mixamo punch/kick clips retargeted onto the player
- v0.3 RUN · JUMP · FIGHT in one row, full screen button
- v0.4 HUD scales to screen height (thumb-sized on phones)
- v0.5 wall climbing, tap-to-web-zip, hold SWING to web-swing
- v0.6 Spider-Man game style swinging (ported from wyddy7/minecraft-spider-man-rust, MIT licence), map close fix
- v0.7 web swinging ported from gubs1888/Swing-city (MIT licence): two webs, spring web, dive, wall running, wall jumps
- v0.8 real Midtown Manhattan from NYC Open Data building footprints, own textures, traffic on real avenues
- v0.9 release flips, jump-off spinning flip, superhero landing and landing roll (Mixamo clips)

To rebuild the project:

    git clone https://github.com/openfw-game/defy hov-gta
    cd hov-gta
    git pull path/to/hov-gta-v0.9.bundle HEAD

Open in Godot 4.3, export preset "Web". City models: Kenney City Kits (CC0). Animations: Mixamo clips.
