# Evertail checklist (from Hova, Dec 26 2026)

Name: Evertail, tail as in foxtail. Replaces the old Evertrail test. New build from scratch.

## Look and feel
- [x] All 3D, top-down, feels like A Link to the Past
- [x] Camera close in, character a good size
- [x] Matches the "Evertrail Gameplay Vision" pictures (blue-roof cottages, brown cliffs, river)
- [x] Fights stay overhead, no side-view switch
- [x] Better title screen / home page, foxtail in the logo
- [x] Map: full screen and small round one
## Hero
- [x] Human hero
- [x] Sword combo, real animation clips
- [x] Spinning sword attack
- [x] Fox form: glow like a power-up, stamina bar drains, back to human when empty
- [x] Fox runs fast and zips through low tunnels; human has to crawl
- [x] Boots let you swim
- [x] Bombs for cracked walls
## Cast
- [x] Co Realm characters as villagers and enemies
- [x] Repeating knight enemy for dungeons; enemies have combos
- [x] Animals as wild enemies
- [x] Tame and ride animals: turtle swims, elephant rams cracked walls
## World and sound
- [x] One test dungeon plus 8 dungeon places on the map
- [ ] Each dungeon has its own music (Mureka, versions 1 and 2 kept): songs made for all eight, only the first is in the game so far
- [x] Sound effects from the library or ElevenLabs


## Next
- [ ] Dungeons 2 to 8 (doors are on the map, sealed)
- [ ] Day and night

## Version 1.1 (Hova, Dec 26, after playing)
- [x] Never stuck looking for a key: dungeon map, goal text, "Show me the way" light, knights-left count, shields break, bombs never run out for good
- [x] Boss: big bouncing eyeball that splits until the last small one is gone; gives a heart and an ability
- [x] Ability from the boss: Sky Leap (super jump); Sky Sail (glide) unlocks after it
- [x] Jump from the start
- [x] Trusty horse from the Elder
- [x] Worn-out beasts can be tamed, or finished with a spin attack for meat
- [x] Cook food; cut trees for wood; break rocks for iron and gold ore; smelt, craft and sell
- [x] Village is safe and saves the game
- [x] All eight houses open: villagers to talk to, books to read, bed to sleep in
- [x] Phone voices, male and female, nothing to download

## Version 1.2: Aurora (Hova, Dec 26)
- [x] Aurora from My Echo Vision as a small glowing fairy with wings who follows you, on the round map too
- [x] Flies ahead and leads the way; points at clues as you pass; blue clue marks on the big map
- [x] Tap her to talk (blue crystal ready, red crystal listening), or type; same brain as Echo Vision
- [x] Knows the game guide and what you are doing right now
- [x] Test builds only: catches errors, reads the code, makes a code block to paste to Claude. Turn off for launch with CODE_HELP = false in src/aurora.js

## The big world (Hova, Dec 26)
- [x] 3 by 3 grid of maps. Mistfen is the centre, eight maps around it, each its own environment, loaded through passages
- [x] One main castle dungeon per map, eight in all, each with keys, a master key, a new item, a boss and a heart, getting harder
- [x] Other spots in a map are caves, shrines and finds (mining ore, treasure), not boss dungeons
- [x] Environments: desert, snow, forest, cliffs, underworld cave and more
- [x] Hidden village somewhere, and other villages
- [x] Items gate progress, like A Link to the Past (hookshot and so on)
- [x] More characters and animals as enemies; a mech-sized giant guardian boss

## Version 2.1 (Hova, Dec 26)
- [x] Aurora chat: Close button moved to her side (left) and kept above everything, so it can always be tapped
- [x] Aurora sees what is really in the cave, mine, shrine or castle room and names the right place; she can lead you out

## Version 2.2 (Hova, Dec 30)
- [x] No more getting stuck behind a locked passage: the lane behind every locked gate is solid rock until the gate opens, and the walls are higher and set back (all nine maps)
- [x] Aurora can really lift you out: tell her you are stuck, or tap "I am stuck", then "Get me out"
- [x] Stray bridge height removed from the eight outer maps

## Version 2.3 (Hova, Dec 30): tidy buttons
- [x] Attack and Jump are the two big buttons, Guard, Roll, Fox and Item sit round them in an even ring
- [x] One item button, like Zelda: tap to use, hold to switch
- [x] Potion moved up by the hearts; Whistle sits next to Aurora

## Version 2.4 (Hova, Dec 30): fox gaps
- [x] One narrow gap in every land that only the fox fits through, with a Foxfire behind it (nine in all, each makes the animal light last longer)

## Version 2.5 (Hova, Dec 30): animal forms and switchable buttons
- [x] Tame an animal to learn its form: bear smashes ore rocks, tiger bites once to kill, turtle hides in its shell with GUARD, elephant knocks down big walls
- [x] Four buttons hold any animal or item (guard and roll too, from the menu); Attack and Jump stay put
- [x] You swim as yourself; animals only paddle in place, except the turtle at normal speed
- [x] A fast water animal (seahorse, v3.0)
- [ ] A flying animal (idea, needs a model)

## Version 2.6 (Hova, Dec 30): one horse, no parade
- [x] The horse is your main ride and waits where you left it until you whistle
- [x] Other animals never follow: after you get off they stay calm for a while, then go wild again, usually once off screen

## Version 2.7 (Hova, Dec 30): living off the land
- [x] Fishing at any water's edge; raw fish must be cooked
- [x] Apple trees: pick apples, they grow back
- [x] Food ladder: apple 1 heart, cooked fish 2, cooked meat 3
- [x] Wood and flint make a campfire anywhere; walk up and Cook. No crafting menu

## Ideas from Hova, still to build
- [ ] Real Zelda-style dungeons: puzzles built around each item and animal form, harder the farther out you go
- [ ] An animal trial that teaches a form before you win it
- [ ] Lands outside the 3 by 3 grid, harder than the first nine

## Version 2.8 (Hova, Dec 30): the hidden animal shrines
- [x] Fox gaps lead to a hidden cave with orbs; a crack at the top goes on to an animal statue; touch it, it shakes and falls away into a stairway
- [x] Five trials: hard way in as a person, win the animal, race back with its ability. Bear boulders, turtle darts, elephant bombs, tiger fights, fish river
- [x] New fish form, fast through currents and unhurt
- [x] Turtle can creep along while in its shell
- [x] The bear trial becomes a mine you can go back to
- [ ] Better shields along the way (idea)
- [ ] World map with fog that clears as you explore

## Version 2.9 (Hova, Dec 31): the bow
- [x] Archery range south of Mistfen village: 14 points in 30 seconds wins the bow
- [x] Hold to draw, turn any direction, let go. No auto-aim
- [x] Silver bow from Bram at four foxtails: draws faster, all arrows silver, they cut enemy arrows down and keep going

## Version 3.0 (Hova, Dec 31): his own seahorse and crab
- [x] Seahorse (his 3D model) is now the water animal, in place of the koi: fast in currents, GUARD dives under
- [x] Crab (his 3D model): shoots water on land, puts out fire and burning thorns, pushes enemies back
- [x] Sixth trial, Sunken Ruins: slip through sweeping flames as a person, then put them out as the crab
- [ ] Underwater level for the seahorse, needs more stamina
- [ ] Falcon form: glide without grip, climb at a stamina cost, trial very high up near the end of the game
- [ ] Wolf form that drains stamina
- [ ] Hookshot in mid-air, optional tricks; doors that open from the far side
- [ ] Harder puzzle dungeons

## Version 3.1 (Hova, Dec 31): stamina wheel and home beds
- [x] Stamina wheel beside the hero with the animal inside; the fourth Foxfire adds a second ring
- [x] Sleeping in any bed fills you up and becomes your save spot
- [x] "Take me home": Aurora carries you back to that bed from anywhere, dungeons too; stuck outdoors goes there as well

## Version 3.2 (Hova, Dec 31): ice paths and three rings
- [x] Ice rod freezes whatever it crosses: enemies, water, lava. The path melts, so you have to run
- [x] Lava freezes to obsidian. Ember Boots only resist the heat; you cannot walk on molten lava any more
- [x] Stamina rings: start with one, second at the fourth Foxfire, third and last at the eighth

## The big list from Hova's voice calls (Dec 31), one piece at a time
### Night
- [ ] Doors that only open at night, ghosts that only show after dark (villagers going home is done)
- [ ] Blood moon in the dark world too (the red moon every fourth night is done)
### Castles, one at a time (Gloomroot Keep first, as the blueprint)
- [ ] Room cards at 4 by 6 first (straight, corner, cross, dead end, rooms); lay them out, look it over, move things, only then build
- [ ] Learn pacing and puzzles from A Link to the Past, draw our own rooms, never copy room for room
- [ ] First castle easy to learn; tougher the farther out. Each built round its item, needed for the back half and the boss
- [ ] Two to four floors, holes that drop you a floor, coloured switches that raise and lower blocks
- [ ] Warp tiles matched by colour, drawn on the dungeon map once used
- [ ] Fox holes: a small hole only the fox fits. Bomb walls look cracked, a bomb leaves a big hole in the middle
- [ ] Ice blocks to melt out of the way with fire in the snow castle
- [ ] Animal and item puzzles; doors that open from the far side
### Gear
- [ ] Head, body and boots slots. Fur coat keeps you warm; snow boots only make you faster in snow
- [ ] Heat helmet and body piece for the volcano
### World
- [ ] Top left: high mountains with many bridges, canyon jumps, hookshot points, little trees and clouds far below. No village. The bird trial is here
- [ ] Bottom right: fishing island village on the coast. Bottom left: desert village
- [ ] Far north: village the villain turned into his tower; beat him and it becomes a normal village again
- [ ] Dark world: always night, twisted lands, its own castles with one big gimmick each, some animals won there
- [ ] A volcano that erupts
- [ ] Spread the animals out evenly, each near where you need it
### Sound
- [ ] Music from Mureka, sound effects from ElevenLabs into the shared library

## Version 3.3 (Hova, Dec 31): day and night
- [x] Day and night on one clock, with a dial under the map; lamps light up at dusk
- [x] Skeletons climb out of the ground at night with glowing yellow eyes and crumble at sunrise
- [x] Villagers go home at night; sleeping at night skips to morning
- [x] Every fourth night is a blood moon: red light, twice the skeletons

## Version 3.4 (Hova, Jan 1): the first four castles rebuilt from room cards
- [x] Castle parts: fox holes, cracked bomb walls, crystal switch with blue and orange blocks, stairs between floors, drop holes, one-way doors, blue warp, ice blocks, thorns, boulders, map chest
- [x] Gloomroot Keep (14 rooms, 2 floors), Windbreak Castle (15, 2 floors), Sunscar Citadel (15, 2 floors), Castle Frostmaw (18, 3 floors)
- [x] tools/solve.mjs proves each can always be finished; tools/cards.mjs prints the room cards

## Version 3.5 (Hova, Jan 1): castles 5 to 8 rebuilt from room cards
- [x] Tidehollow Fort (18 rooms), Sunken Cathedral (19), Crystal Underkeep (19), Throne of Embers (21), each on three floors
- [x] All eight castles pass the solver; lava rooms are crossed by freezing a path
- [ ] Still to do: falcon, mid-air hookshot, gear slots, night doors and ghosts, wolf, map fog, new lands and villages, dark world
- [ ] Castle polish after Hova plays them: more puzzle variety per castle, a gimmick each

## THE BIG BUILD (Hova, Jan 1). One piece at a time, each its own version, tested before it is pushed
Rules: one land at a time, one castle at a time. Lands first, so every dungeon has its place. Bosses and big enemies use Hova's Tripo models (stand-ins are fine, swap later). Castles follow the Link to the Past blueprint for flow and puzzles, with our own room layouts.

### Part 1: the outer lands. The world grows from 3 by 3 to 5 by 5 (16 new lands around the nine)
Themes marked (idea) are Claude's suggestion and wait for Hova's yes.
- [x] L0 (v3.6) World grid 5 by 5: the nine lands sit in the middle, the world map shows the sixteen outer lands as unexplored, old passages unchanged
- [x] (v3.8) Skyreach cliffs rebuilt after Hova's note that they looked like logs: broken rock slabs stepping down into the cloud, and the turf of the land hangs over the edge
- [x] L1 (v3.7) Skyreach Peaks, north of Frostpine Ridge (second square of the top row, so it touches a land you can already reach; the corner square stays for L5). Rock towers over a sea of clouds, four rope bridges on three heights, five canyon jumps, two hookshot crossings, a drop-down shortcut, cave, mine and the shrine Falcon's Rest at the top. Gate needs the Ember Boots
- [ ] L1b Falcon form and its trial at Falcon's Rest
- [ ] L2 Bottom right: fishing island village on the coast
- [ ] L3 Bottom left: desert village
- [ ] L4 Far north: the village the villain turned into his tower. Beat him and it is a village again
- [ ] L5 Top left corner, west of Skyreach (idea: glacier shelf)
- [ ] L6 North, east of the tower (idea: crater of fallen stars)
- [ ] L7 Top right (idea: storm coast)
- [ ] L8 West, beside Frostpine (idea: frozen pass)
- [ ] L9 West, beside Gloomwood (idea: the deep old wood)
- [ ] L10 West, beside Sunken Ruins (idea: waterfall marsh)
- [ ] L11 East, beside the Underworld (idea: twilight caves)
- [ ] L12 East, beside Sunscar Desert (idea: sea of dunes)
- [ ] L13 East, beside Emberpeak (idea: ash shore, the volcano that erupts)
- [ ] L14 South, below Sunken Ruins (idea: mangrove delta)
- [ ] L15 South, below Tidehollow (idea: open reef, the underwater level for the seahorse)
- [ ] L16 South, below Emberpeak (idea: black sand bay)
- [ ] Spread the animals evenly across the 25 lands

### Camera (Hova, Jan 1)
- [ ] Pinch with two fingers to zoom in and out; drag the screen with one finger to look around, and it eases back behind the hero when you move
- Decided by Hova: free camera outside, fixed high camera indoors, so no ceilings are built

### Buttons (Hova, Jan 1)
- [x] (v3.8) Eight buttons in an L: ATTACK in the corner, three item buttons up the side (empty until you own the item), JUMP, GUARD, ROLL and the animal along the bottom

### The kingdom (Hova, Jan 1). Mistfen village grows into your kingdom and you become its leader
- [ ] Wood and stone (and ore) have a use: upgrade your house, the blacksmith (better weapons) and the village
- [ ] Villagers with jobs, like Sims: they chop wood, mine rock, forge and haul it home
- [ ] Trees and rocks grow back after a few days
- [ ] A steakhouse that takes your spare meat and fish, or sell them
- [ ] The village visibly grows: huts to stone houses, walls, archer towers, a keep (like Clash of Clans)
- [ ] The town can be attacked and damaged, and you rebuild it

### Part 2: castles, bigger, one at a time
Every castle gets: more floors with a floor name on screen (1F, 2F, B1), a map you page through floor by floor, loops between floors, holes you fall through on purpose to reach a sealed room below, a big key and a big chest, and one gimmick of its own.
- [ ] C0 Floor system: any number of floors, floor names, map per floor
- [ ] C1 Gloomroot Keep: 3 floors, about 20 rooms. Stays the simple one
- [ ] C2 Windbreak Castle: a tower, 5 floors, about 24 rooms. Fall through holes to the floor below
- [ ] C3 Sunscar Citadel: 4 floors, about 26 rooms. Wings you enter from different sides, torches
- [ ] C4 Castle Frostmaw: goes DOWN, 6 floors, about 28 rooms. Ice floors, melt your way
- [ ] C5 Tidehollow Fort: 5 floors, about 30 rooms. Water that rises and drains
- [ ] C6 Sunken Cathedral: 5 floors, about 32 rooms. A big hub with many side rooms
- [ ] C7 Crystal Underkeep: goes DOWN, 6 floors, about 34 rooms. Lava, light beams
- [ ] C8 Throne of Embers: a tower, 8 floors, about 44 rooms. Old bosses come back on the way up
- [ ] New dungeons for the outer lands, placed once each land is built

### Part 3: bosses from Hova's Tripo models
- [ ] List every model on the laptop (shark, gryphon, dragon, lion and the rest) and match each to a land or castle
- [ ] Put them in one at a time: rig or bend, attack patterns, test
