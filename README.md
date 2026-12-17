# Zero-G Grill

A burger conveyor-belt management game for the browser, inspired by the burger job in Space Quest IV. Build orders on a belt in a run-down space station diner, in old skool pixels or modern 3D. Three stations, optional grill, fries, drinks, dish and dessert stations, and an installable offline app.

Idea, design and direction by JW. Code, art and music written with Claude (Anthropic).

Play it at https://zero-g-grill.pages.dev

## Source

Parts are joined by `build.sh` into one `index.html`:
- `1.html` markup and styles
- `2-sim.js` rules, `2b-music.js` tunes
- `3-retro.js` old skool drawing (Canvas 2D), `5-modern.js` modern drawing (Three.js r159)
- `4-ui.js` interface, `6-loop.js` main loop and look switch

Installable site: `icons.js` draws the icons, then `build_site.py` writes `site/`, using `sw.src.js` for offline play. It needs `npm i three@0.159.0 @fontsource/bungee @fontsource/pixelify-sans @fontsource/rubik`. `hashes.py` prepares the Cloudflare Pages upload (needs `pip install blake3`).

`npm install` gets the fonts, Three.js and Playwright. `sh build.sh` builds `index.html`.

Tests live in `test/`. They expect to be run from the top folder, e.g. `node test/bot.js`, after building. `bot.js` is the simulated players (plain Node, no browser; `ST=1 node bot.js` picks a station). The others use Playwright: `play2.js` plays a day with the mouse, `touch.js` with touch, `pwa.js` checks installing, offline and updates.
