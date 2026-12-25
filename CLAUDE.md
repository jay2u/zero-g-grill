# Zero-G Grill

A burger conveyor-belt browser game by JW (Jan-Willem Korver). Read `docs/DESIGN.md` for how it works and `docs/WISHLIST.md` for what's next.

## Working with JW

- Call him JW. He has been coding for 40+ years, starting with 6502 assembly on the C64, so skip the basics.
- He likes to settle choices interactively: ask, and give a recommendation.
- The game must stay playable for a person, on a phone too. Check new timing with the simulated players.
- Every kitchen station can be switched on or off at the start of a game. New stations follow that rule.
- When a wish-list item is built, move it from `docs/WISHLIST.md` to `docs/DESIGN.md`.
- Keep the play card current: when a change affects how the game plays or looks, update `docs/playcard.js` (its text and pictures) and rebuild `docs/playcard.pdf` with `sh build.sh && node docs/playcard.js`. Look at the pages before committing.

## Code

The game is one HTML file, built by joining these parts in order (`sh build.sh` writes `index.html`):

- `1.html`: markup and styles
- `2-sim.js`: the rules, a fixed 60 Hz simulation. `2b-music.js`: the tunes.
- `3-retro.js`: old skool drawing (Canvas 2D). `5-modern.js`: modern drawing (Three.js r159).
- `3b-ships.js`: the passing spaceships, their pixel art and who flies by when, shared by both looks.
- `4-ui.js`: the tabs and menus. `6-loop.js`: the main loop and the look switch.

The code is written compactly on purpose, with short names and long lines. Keep that style.

Saves are kept in localStorage under `zero-g-grill-1`, along with `-look`, `-sound`, `-tune` and `-best<station>`. The challenge of the day and the career have their own saves (`-daily`, `-career`; `-slot` says which is open, `-dailybest` holds the scores, `-wall` the finished seasons). Old saves must keep loading, so check with `test/mig.js`.

Open `index.html#test` to get the test hook `T` in the page.

## Tests

Run `npm install` once, then `npx playwright install --with-deps chromium`. `npm test` builds the site and runs the main tests side by side; open its logs to check the results. `test/patient.js` stretches the browser timeouts so a busy machine doesn't fail them. To run one by hand, build first, then start it from the top folder:

- `node test/bot.js` runs the simulated players without a browser. `ST=1` or `ST=2` picks a station, `SCR=1` adds the order screen, `HOME1=1` sends the queue home at eight, `PREP=1` adds the prep board, `CAL=sear` or `CAL=slow` fits grill plates, `PROF=quick` runs one kind of player (run several side by side), and `KIT='[[1,1,1,1,1]]'` gives a list of kitchens to try, each switching the grill, fries, drinks, plate washer and oven.
- `node test/play2.js` plays a day with the mouse, and `node test/touch.js` with touch.
- `node test/season.js 0 5 touch retro 0 1` plays whole days in simulated time (station, days, mouse or touch, look, easy going, send the queue home). It reports what covers what on screen and why the belt was empty; `W=360 H=640` sets the phone, `MODE=daily` or `MODE=career` plays those, and `PREP=1` uses the prep board.
- `node test/shut.js` checks closing time, `node test/clan.js` the clan’s warning and the bow, `node test/first.js` the pace of day one, `node test/result.js` the result card and the burgers in the night report, `node test/next.js` that the order screen shows what really comes, `node test/freight.js` the ore freighter, `node test/prep.js` the prep board, `node test/daily.js` the challenge of the day and the separate saves, `node test/career.js` the career, the grill plates and doing the place up.
- `node test/mig.js` checks that old saves still load. `node test/why.js` checks the walk-out reasons, `node test/ask.js` the off-menu requests. `node test/pwa.js` checks installing and offline play.

## Versions

- `MAJOR.MINOR.PATCH`, kept in `package.json`; the build stamps it into the About box.
- Major: old saves stop loading, or it's as good as a new game. Minor: something new a player would notice. Patch: fixes, tuning, small text changes. Docs, tests and housekeeping don't count.
- Bump at release, not at each commit: when JW OKs a deploy, take the biggest change since the last release, add the entry to `CHANGELOG.md` (player language), commit, tag `vX.Y.Z`, and push the tag with the branch.

## Shipping

- `npm run site` builds the installable site in `site/`.
- The site lives on Cloudflare Pages, project `zero-g-grill`, at https://zero-g-grill.pages.dev. Ask JW before deploying.
- Ask JW before pushing to GitHub.
