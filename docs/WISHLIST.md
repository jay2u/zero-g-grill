# Wish list

Ideas for Zero-G Grill that are picked, liked or only suggested. Everything that is built is in [DESIGN.md](DESIGN.md).

## Next up: more species

Decided by JW on 18 December 2026. Not built yet.

- **A bigger pool, five in port at a time.** The screens keep five species across. A station's own species (Flurf, Drift) always stays.
- **Three new species,** at all stations:

| Species | Purse | Likes | What it takes |
|---|---|---|---|
| Vant, tall crystal-headed envoys | 24 (rich) | lettuce, tomato | Stacks of 6 layers. |
| Morrow, ancient shell-backed collectors | 22 (rich) | onion, tomato, pie | Full price only for a perfect order. Slow. |
| Skrit, small insect miners | 13 | pickle, onion | 3 layers, very impatient. |

- Today's purses run from 11 to 20.
- **Letting down a wealthy one** (wrong order, or they give up waiting) costs double reputation.
- **Days 1 to 3** keep the familiar five. Newcomers arrive from day 4, announced in the forecast.
- **Rotation:** the five change on days 4, 7 and 10, then every 3 days in endless mode.
  - At each change two species leave and two arrive. Arrivals favour species not yet seen this season. The two leaving are drawn at random, never the station's own species.
  - The evening report says who arrives tomorrow and who leaves.
  - Crowds follow the line-up: only crowds of species in port can happen. The newcomers get crowds of their own, such as "Vant embassy reception".
- **Easy going:** a switch on the new-game screen, off by default and fixed for the game. Its line: "Customers change less often and wait longer. Best scores are kept separately." It brings:
  - line-up changes on days 4 and 8 only, then every 4 days in endless mode
  - normal reputation hits from wealthy customers, not double
  - a queue that waits 25% longer
  - rent 20% lower
  - the replicator at 1.5 times the price instead of double
  - its own best score per station
  - the same end-of-season titles, with "Easy going" shown under the title
- **Regulars:** a Vant and a Morrow regular, each with a wish and a favour.
- **Games in progress** carry on unchanged.

## Built on 18 December 2026

A longer shift with a lunch rush, a fairer start, the "Who you feed" overview with price limits, and off-menu requests. Then the station loadout with its forecast line. See DESIGN.md.

## Ideas from 18 December 2026

JW likes all of these. Claude recommended the loadout first, then the daily forecast, with events as a quick win.

### Making room

- **A second room:** a storeroom or back kitchen you swipe to, with slow stations like the oven or a smoker. Leaving the counter could feel chaotic, which could also be the fun of it.

### Taking no screen space

- **Daily forecast:** a notice board before each day, such as "Cargo freighter docks at noon: 12 Haulers". You stock up and plan your menu for it.
- **Staff:** hire a clumsy robot for one station, such as fries. It is slower than you and drops things now and then, but it frees your attention. A new way to spend money, and a help for slower players.
- **Events:** things that change one day. A meteor shower (twice the customers), a health inspector (one perfect order or a fine), a food critic (a big swing in reputation), a power dip (machines slow down).
- **Supplier and stock:** order deliveries a day ahead at good prices instead of buying on the spot. Too much spoils (except on Frostbite Dock), and too little means the expensive replicator.
- **Group orders:** a table of four orders together and only pays when all four are served.
- **Reviews and rivals:** a competing diner opens on the station and steals customers, unless your reputation or prices win.

### Bigger moves

- **Campaign:** start at Rust Belt, win a season to unlock the next station, and carry some upgrades over.
- **Daily challenge:** the same game for everyone each day, with your best result saved.

## Parked: gravity lever

Picked by JW on 17 December 2026 as next up, and parked on 18 December 2026 for a while longer.

- Now and then the gravity drops out. Burgers and pie slices start floating off their trays until you pull the lever on the belt wall.
- It needs no kitchen slot, so it fits the phone layout, which is full.
- **Still to decide:** how strict it is when you're too late. Claude suggests a forgiving version: you lose time, but the food is saved if you react.
- Like every station, it can be switched off at the start of a game. Test it with the simulated players (`test/bot.js`) before shipping.

## Liked by JW, for later

- **Milkshake mixer:** pick two flavours, then stop the mixer at the right thickness.
- **Bun toaster:** buns pop up golden, then go cold, or burn if you leave them in.

Both are counter stations. The loadout is in, so they can join the daily choice without needing more counter space.

## Suggested by Claude, not decided

- **Breaker box:** every machine draws power, and too many at once trip the fuse.
- **Food replicator upgrades:** cheaper, faster, or able to copy a whole burger.
- **Replicated food slightly off:** for dry humour, and a small taste penalty with picky species.
- **Stations that unlock after a good season:** this was in the first draft. All three stations are open from the start for now. See also the campaign idea above.

## Things to keep in mind

- **The wall behind the belt:** the second belt and the order tickets pass over it. Wall stations have to fit between or above them, or replace the second belt. Phones have the least room.
- **Saved games:** saves are kept per browser and per web address. On some phones the installed app may start with a save of its own.
- **Testing on phones:** the installable app is tested in a desktop browser set to phone size, not yet on a real phone.
