# Zero-G Grill

**Burgers for people who are a long way from home.**

A burger conveyor-belt management game for the browser, in the spirit of the burger job in Space Quest IV. You run a small diner on a run-down space station: design the menu, buy the stock, then build every order on a moving belt before it disappears through the hatch. Grill the patties, fry, pour, shake, wash up and bake pies, for customers who are rarely human.

**Play it at https://zero-g-grill.pages.dev.** It works on a phone and can be installed as an app that plays offline.

![The Rust Belt diner in the modern look, with two burgers, fries and a drink on the belt](docs/modern-rust-belt.jpg)

## Two looks, one game

Switch at any moment between **old skool**, hand-placed pixel art that would feel at home on a 16-bit machine, and **modern**, a glossy 3D diner lit like a food commercial. Both are drawn by the game itself, with no image files: every sprite, model, texture and tune is generated in code.

![The same diner in old skool pixels and in modern 3D](docs/two-looks.jpg)

## Three stations

| Frostbite Dock | Casino Nova |
|---|---|
| ![Frostbite Dock](docs/modern-frostbite-dock.jpg) | ![Casino Nova](docs/modern-casino-nova.jpg) |
| An ice moon with northern lights. Stock never spoils, but the grill heats slowly and Flurfs want their patties rare. | A gilded diner above a neon city. Customers pay more and tip double, but the rent is higher and mistakes get talked about. |

Rust Belt, the original diner, is where it all started. Each station has its own customers, local ingredient, regular with a wish, and pie.

## What you do

- **Design the menu** and drag the layers into an order that people like. Some combinations are loved, others are not. You find out by selling them.
- **Run the kitchen**, as much of it as you like. The grill, fries, drinks, milkshakes, dish washing and dessert oven can each be switched off at the start of a game. The counter holds three of them a day, and the belt slows down for every station you run yourself.
- **Pick your way to play:** a season of your own, a career past all three stations with a goal at each, or the challenge of the day, the same three days for everybody.
- **Keep the regulars happy**, follow the fashions, build a streak for bigger tips, and survive ten days, or keep going in endless mode.
- **Mind the Leather Babes of Hang-Ging.** They are there from the first day, strict from day one: a flaw pays nothing (half once you are a Friend of the Clan), costs reputation, and means the wronged sister or Mei makes you bow over the counter and hangs the sign of shame on you. They tip double. Their leader, Lady Mei Vex, arrives in her own ship with a rite to be made exactly, and you rise from Worm to friend of the clan one perfect order at a time. Treat her three sisters well, because they talk. At the top she has a gift for your cook.
- **Send it to take out.** Every order leaves in a paper bag, and you’re paid when the customer picks it up.
- **Run out of something?** Even the sauce bottles run dry. The food replicator makes more, at double the price, with a suitably dramatic shimmer.

| On a phone | Choosing where to work |
|---|---|
| ![The game on a phone](docs/phone.jpg) | ![The new game screen](docs/new-game.jpg) |

## Credits

**JW: idea, game design and direction.** Coding since the C64, where it started with BASIC and 6502 assembly at fifteen.

Zero-G Grill is JW's game. He came up with it, played it on his phone as it grew, and decided what it should be:

- the concept and its roots in Space Quest IV, a full management sim instead of an arcade game, and a run-down space diner with dry humour;
- the rule that shaped everything else: **a human must always be able to keep up**, on a phone, by thumb;
- the old skool and modern looks side by side;
- the depth: layer order that matters, shifting tastes, named regulars, streaks, and grilling, frying, pouring, washing up and baking as optional stations, each worked out step by step (deep-fry, scoop, carton, sauce);
- the food replicator, the plate washer, the drinks station, the milkshake mixer and the warming tray, the music and the extra tunes;
- the new stations, the dessert oven paired with the order screen, the installable app, drag-to-reorder and dozens of fixes from playing it;
- the JW logo, and the neon sign it became.

**Claude (Anthropic): code, pixels, 3D, music and testing.** Claude wrote the code, drew the sprites, built the 3D models and composed the tunes, all to JW's direction. Before anything reached JW, Claude tested it with simulated players at three skill levels, and with Playwright playing real days by mouse and touch.

**Inspired by** the burger job in Space Quest IV, by Sierra On-Line.

**Thanks to** Three.js, and the fonts Bungee, Pixelify Sans and Rubik.

![The About page, with the JW neon sign](docs/about.jpg)

Version numbers and what changed in each are in [CHANGELOG.md](CHANGELOG.md).

## License

The code is released under the [MIT License](LICENSE), © 2026 Jan-Willem Korver. You're welcome to reuse and build on it, as long as the copyright notice comes along.

Most of the code was written by an AI, Claude, to JW's design and direction.

The song “Sunday in the Marina” and its recording in [`tunes/`](tunes) are **not** covered by the MIT License. The song is © Jan-Willem Korver, all rights reserved. The chip arrangement was made with Claude, on an emulation of two SID chips.

The fonts Bungee, Pixelify Sans and Rubik are not covered by the MIT License. They're used under the SIL Open Font License 1.1: see the files in [`licenses/`](licenses). Three.js is MIT licensed by the Three.js authors. Space Quest is a trademark of its owners; this game is an homage and contains nothing from it.

## Source

Parts are joined by `build.sh` into one `index.html`:

- `1.html` markup and styles
- `2-sim.js` the rules, `2b-music.js` the tunes, `tunes/` the recorded one
- `3-retro.js` old skool drawing (Canvas 2D), `5-modern.js` modern drawing (Three.js r159)
- `3b-ships.js` the passing spaceships, shared by both looks
- `4-ui.js` the interface, `6-loop.js` the main loop and look switch

`npm install` gets the fonts, Three.js and Playwright. `sh build.sh` builds `index.html`.

The installable site: `icons.js` draws the icons, then `build_site.py` writes `site/`, using `sw.src.js` for offline play. `hashes.py` prepares the Cloudflare Pages upload (needs `pip install blake3`).

How the game works and why is in [docs/DESIGN.md](docs/DESIGN.md). Ideas for what's next are in [docs/WISHLIST.md](docs/WISHLIST.md).

New to the game? Read the [play card](docs/playcard.pdf).

`npm test` builds the site and runs the main tests side by side (the first time, run `npx playwright install --with-deps chromium`). Tests live in `test/`; to run one by hand, build first and start it from the top folder:

- `node test/bot.js` runs the simulated players, without a browser. `ST=1` or `ST=2` picks a station, `SCR=1` gives them the order screen.
- `test/play2.js` plays a whole day with the mouse, `test/touch.js` with touch, and `test/pwa.js` checks installing, offline play and updates.
- `test/why.js` sends in customers who should walk out for each reason, and checks what they say.
- `test/ask.js` checks an off-menu request: asked, accepted, built and paid, and one that runs out.
