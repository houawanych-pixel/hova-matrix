# Hova Matrix

A multi-world home for games, stories, artwork and creative projects.

## Website

The site is static HTML, CSS and JavaScript. Open `index.html` locally or publish the repository root with GitHub Pages.

### Enable GitHub Pages

In Settings → Pages, choose **Deploy from a branch**, **main**, **/(root)**, then Save.

Expected address after publishing: https://houawanych-pixel.github.io/hova-matrix/

## Included

11 pages, project branches, early beta launch links, themed world sections, horizontal galleries, image enlargement, shop category filters and a local permission-request draft.

There is one Chronicle Clash game, at https://chronicleclashgame.com/play/. The older test versions are no longer linked. Concept artwork is not current gameplay footage.

EchoVision and I Odin show only their names and under-construction status. Private planning documents and PRDs are not included.

## Pending content

Merchandise checkout, donations, social channels, permission contact delivery, music and video uploads remain unconfigured. The permission form only creates a local downloadable draft; it does not send data or grant approval.

## Validation

All local page links, assets and anchors checked. JavaScript syntax checked. Beta launch pages returned their expected titles. Browser interaction and mobile visual review remain pending; gameplay has not been playtested in this website pass.

Evertail lives in `evertail/`: source in `evertail/src`, built game in `evertail/play`, checklist in `evertail/CHECKLIST.md`.

Cobra Remission lives in `cobra-remission/`: the page, and the game itself in `cobra-remission/play` (plain JavaScript and three.js, no build step). The hero is Hova (`play/hova.glb`, driven by `play/hero.js`). His moves come from the shared motion library in chronicle-clash-mg3d: `ual_*` clips are Quaternius, CC0; idle, walk, run and sneak are Mixamo (see docs/ANIMATION.md there before a store release). Rebuild him with `cobra-remission/tools/lighten.mjs`, then `bake.mjs`. Guards carry a carbine and fight as a squad (`HVGuard` in `hero.js`, `tactic()` in `game.js`): cover spots, peek and burst, two elements that take turns moving, suppression, grenade scatter and waking a darted man, modelled on the squads in Global Mecha Strike.
