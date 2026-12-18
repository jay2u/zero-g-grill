# Wish list

Ideas for Zero-G Grill that are picked, liked or only suggested. Everything that is built is in [DESIGN.md](DESIGN.md).

## Now building: station loadout

Picked by JW on 18 December 2026. It comes first because it solves the lack of room on the counter.

- The counter has a fixed number of slots. Before each day you choose which stations to put in.
- Every station so far becomes a choice, and so will the mixer and the toaster later.
- You plan around the day ("Gloops are coming, bring the fryer"). This pairs well with the daily forecast below.

Decided by JW on 18 December 2026:

- You pick 3 of the 5 stations each day. The mixer and toaster will widen the choice, not the counter.
- Swapping between days is free.
- It comes with a simple daily forecast: one headline, such as "Gloops docking at lunch", that always comes true.
- Leaving out a station must cost something. Without fries, drinks or the oven you lose those sales. Without a plate washer you use disposable plates at 1 cr each. Without a grill you use ready-made patties, and those burgers sell for less.
- The on/off switches at the start of a game decide which stations exist in that game, and the daily pick chooses 3 from those.

## Built on 18 December 2026

A longer shift with a lunch rush, a fairer start, the "Who you feed" overview with price limits, and off-menu requests. See DESIGN.md.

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

Both are counter stations. With everything switched on, phones already show 19 kitchen slots in three rows of up to seven. They can be added once the station loadout is in.

## Suggested by Claude, not decided

- **Breaker box:** every machine draws power, and too many at once trip the fuse.
- **Food replicator upgrades:** cheaper, faster, or able to copy a whole burger.
- **Replicated food slightly off:** for dry humour, and a small taste penalty with picky species.
- **Stations that unlock after a good season:** this was in the first draft. All three stations are open from the start for now. See also the campaign idea above.

## Things to keep in mind

- **The wall behind the belt:** the second belt and the order tickets pass over it. Wall stations have to fit between or above them, or replace the second belt. Phones have the least room.
- **Saved games:** saves are kept per browser and per web address. On some phones the installed app may start with a save of its own.
- **Testing on phones:** the installable app is tested in a desktop browser set to phone size, not yet on a real phone.
