# Wish list

Ideas for Zero-G Grill that are picked, liked or only suggested. Everything that is built is in [DESIGN.md](DESIGN.md).

## The Leather Babes and Lady Mei Vex, more to them

JW likes all of these (20 December 2026). Claude recommended gossip, the heel tap and the sweet tooth as a first round, and the Ember Glaze machine in a round of its own. The names are suggestions.

### The clan

- **Three named sisters:** Jade inspects every layer, Suki is impatient and taps her nails, Ren orders the hottest thing you have.
- **Gossip:** what the sisters ate reaches Mei. Good service and she arrives a little warmer; botch it and her tribute goes up.
- **Sisters in pairs:** two sit down together, and both must be served within a few seconds, or neither is pleased.
- **The stare:** other diners next to them on the belt sit up straight and dare not complain.

### Lady Mei Vex

- **Heel tap:** her boot taps faster and faster instead of a patience bar, and when it stops you're in trouble.
- **Secret sweet tooth:** once the clan has gone, she sometimes slips back alone in a hooded cloak for a strawberry shake with extra cream. Nobody mentions it.
- **Gifts with rank:** a crimson apron for the cook, lanterns for the diner, and at the top her own riding crop on the wall.
- **The collar of honour (JW's idea):** at the highest rank Mei gives the cook a leather collar with a lock that only she holds the key to. It makes the cook part of the clan, the biggest honour anyone could wish for.
- **Ember Glaze machine:** for Friends of the Clan. Roast chillies, press them, infuse the oil and brush it on the patty. It can be switched off like every other station, and needs a design of its own.

## Taiwan street food, as new stations

JW asked for this on the list on 19 December 2026. Nothing is designed yet. The ideas below came up in a side conversation and were suggested by Claude.

- **Stinky tofu station:** fry it, split it, stuff it with pickled cabbage, add sauce (chilli at the night market). The multi-stage assembly JW likes.
- **A smell mechanic:** some species queue up for it, while others leave the room until the air scrubbers catch up.
- **Name:** “Void Tofu” or “Airlock Tofu”.
- **More Taiwanese street food** could follow the same pattern. Which dishes is still open.

Like every station it can be switched on or off at the start of a game, and competes for the counter's three places. If the counter gets tight, try the drum first (see DESIGN.md).

## Make your own ice

Picked by JW on 20 December 2026. Today ice is bought in and lives in a bin. Instead, fill a tray with water, slot it into a freezer, and crack out the cubes when they're ready. It's the multi-stage assembly JW likes, and running out means you forgot to plan rather than to buy.

Still to decide: where the freezer goes, since the phone layout is full, and whether it replaces buying ice or tops it up. Claude also suggested chipping shards off a comet ice block, and ice that melts if added too early.

## Species arrive by ship

Parked on 19 December 2026; JW loves the idea but it is a lot of work. Each customer species gets its own ship, which passes or docks when they turn up. It would tie the ships into the game rules and needs a design per species.

## Built on 18 December 2026

A longer shift with a lunch rush, a fairer start, the "Who you feed" overview with price limits, and off-menu requests. Then the station loadout with its forecast line, and three more species with a changing line-up and an easy-going switch, then the milkshake mixer and a warming tray for patties. See DESIGN.md.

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

## Parked: cleaning up the code, with Vite

Parked on 18 December 2026. JW wants code that several people, not just Claude, can work on, so the project can be open sourced, with fewer magic numbers.

Settled in the first round of discussion:

- **Approach:** step by step. Vite first with no change in behaviour, then split into modules, then reformat and name the numbers, with the tests passing after every step.
- **Language:** plain JavaScript with JSDoc types, checked by the TypeScript compiler.
- **Style:** readable names, with Prettier and ESLint. This replaces the compact style that CLAUDE.md asks for, once the work starts.

Still to discuss: the Vite setup and what it builds, the module layout, where the magic numbers go, tests, and what open sourcing needs (contributing guide, automated checks, what's in the git history).

## Parked: gravity lever

Picked by JW on 17 December 2026 as next up, and parked on 18 December 2026 for a while longer.

- Now and then the gravity drops out. Burgers and pie slices start floating off their trays until you pull the lever on the belt wall.
- It needs no kitchen slot, so it fits the phone layout, which is full.
- **Still to decide:** how strict it is when you're too late. Claude suggests a forgiving version: you lose time, but the food is saved if you react.
- Like every station, it can be switched off at the start of a game. Test it with the simulated players (`test/bot.js`) before shipping.

## Liked by JW, for later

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

## Energy meter

JW's idea, 19 December 2026: perhaps a kWh meter. Parked the same day. Ask JW these when picking it up (none answered yet; the first option is the recommendation):

1. **What should the meter do?**
   - *Costs money:* a live meter runs during the shift and the day report gets a "Power" line. Saving energy earns credits.
   - *Just a gadget:* a spinning meter with a daily total and a best-ever low. No effect on money, no balancing.
   - *Hard power limit:* too many machines at once trips the fuse and everything stops for a moment. Tense, but the most work to balance.
2. **How does the player save energy?**
   - *Idle vs working:* no new buttons. Machines draw more while cooking, so not overfilling grills and fryers saves money.
   - *Off switches:* tap to switch a grill slot, fryer or lamp off, and it needs time to heat up again. More skill, more to tap.
   - *Both:* usage-based draw, plus switches on only the grill and fryer.
3. **What shows up on the meter?** Pick any; the first three are recommended.
   - Grills and fryers.
   - Heat lamps (the patty hot plate and warming spots).
   - Pie oven and plate washer.
   - Small machines: drinks, shake mixer, potato slicer, replicator, turning drum.
4. **How hard should the bill bite?**
   - *Rent shift:* lower docking rent by about what a normal day of power costs, so a tidy cook comes out ahead and a wasteful one behind.
   - *Extra cost:* power on top of today's rent, so the game gets harder.
   - *Tiny:* a few credits a day, more flavour than pressure.

To settle after those: where the meter is shown, and how easy going treats it. Whatever it becomes, check the balance with the simulated players.
