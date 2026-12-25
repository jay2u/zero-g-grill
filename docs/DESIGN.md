# Design notes

How Zero-G Grill works and why, for anyone adding to it. Ideas that aren't built yet are in [WISHLIST.md](WISHLIST.md).

## Starting points

- Inspired by the burger job in Space Quest IV, and a sibling to JW's game Sour Hour.
- A full management sim. Customers order, you build the order on a conveyor belt with drag and drop, and a layer snaps on when you drop it close enough. You buy kitchen upgrades and design your own menu. A season lasts ten days, then the game carries on without end.
- A shift is open for 160 seconds (115 until 18 December 2026). It has a shape: a quiet opening, a lunch rush, a lull and a smaller dinner rush. Day 1 has no rush, because that's where you learn the game. It keeps pace with the cook instead (since 25 December 2026): when nobody is queueing, there is something to sell and the last burger is at most two steps from done, the next guest comes in a second later, so the walk to the counter happens while you finish. The first time an ingredient runs out it says to tap the empty bin, and “Stock for about” adds six spare buns, the one thing the replicator won’t make. The simulated quick player's belt is empty for 10 to 15 seconds of the first day, down from about 30; a slow or flustered player nearly always has somebody waiting, so theirs is unchanged.
- A new game starts with 120 cr and four burgers: three with a patty (The Regular, from the bottom: lettuce, patty, House sauce, cheese, onion, in JW’s order; Cheese Rocket, a cheap one for Zibs: patty, cheese, Red Shift; Red Giant: patty, tomato, Red Shift) and Garden Variety for those who skip meat. That keeps the grill busy. The menu holds four, so a new burger means taking one off first. Every species at every station has something from day 1. Onion is on sale from day 1.
- **Music:** three tunes composed for the game, each with a chip band (old skool) and a lounge trio (modern), and one recording: JW’s own song “Sunday in the Marina”, arranged for two SID chips (`tunes/`), which plays the same in both looks. It is cached for offline play and is not covered by the MIT License.
- A run-down diner on a space station, with dry humour and no narrator.
- **JW is a sucker for new machines that need multi-stage assembly of condiments to produce an end result.** When suggesting or designing a new station, start there: several steps that build something up, like the fries (fry, scoop, carton, sauce) and the milkshake mixer (scoop, mix, stop, serve).
- Two looks: **old skool**, an isometric pixel look drawn with Canvas 2D, and **modern**, a glossy food-commercial look drawn with Three.js.
- **The timing must be playable for a person, on a phone too.** Any new timing gets checked with the simulated players.

## Depth

- When a species is bored of a burger, the editor names the one change that would win them back.
- The order of the layers matters.
- Tastes shift from day to day.
- Named regulars have a wish and give a favour.
- There are streaks and combos.

## The kitchen

The new-game screen shows The Big Mess drifting apart, asks only for a venue and offers Start: all six stations exist, with grill, fries and drinks plugged in. Under Advanced, which unfolds in place, each station can be switched on or off at the start of a game. That decides which stations exist. A changed setup is carried to the next new game and summed up on the screen, with Back to basic. The counter holds three of them a day, and the belt runs slower for each one on it.

### The sockets

The counter has three sockets. Each morning you plug stations into them at the top of the Menu tab; the rest wait on a shelf below. Drag a station onto a socket (dropping it on a full one swaps them), drag it out to unplug it, or tap: a tap unplugs, or takes the first free socket. Which socket a station is in makes no difference to the day. You may open with a socket free. A game starts with the grill, fries and drinks, and keeps yesterday's three.

New devices go on the same shelf and compete for the same three sockets. Leaving a station out costs something:

| Left out | What happens |
|---|---|
| Fries, drinks, oven | Nobody orders them, so you miss those sales. |
| Plate washer | Disposable plates, 1 cr for each order served. |
| Grill | Ready-made patties. Burgers with a patty pay 25% less. |

The same card carries the **forecast**: on days when one species dominates, it says which, and what they're like. It comes from the day's crowd mix, so it's right about who to expect, though the exact visitors still vary.

A station switched off at the start of the game costs nothing: fries, drinks and pies aren't ordered, patties arrive cooked and plates clean themselves. The sockets always show, filled or not. Games saved before the sockets get them on loading, with their first three stations plugged in.

In the code, `S.has` is what exists in the game, and `S.grill` and friends are what's plugged in today, and `S.sock` remembers which socket each sits in. `LOAD=1 node test/bot.js` compares all ten picks.

- **Grill:** you grill patties yourself, and from day 3 customers ask for rare, medium or well done. Doneness grows with the heat of both sides together, once each side has had some, so the longer a patty lies, the more done it gets. You have to flip it once, and it burns when one side gets too hot. The read-out turns red just before that. (Until 18 December 2026 the least-cooked side decided, so flipping early capped the doneness and well done was nearly impossible.)
- **Fries:** deep fry, fill a container, scoop into cartons and add sauces: mayo, ketchup or pickle mayo (which took peanut's place).
- **The drum, a technique to reuse (noted by JW):** where the counter is tight, one bin can hold two things on the two faces of a drum that rolls over: by a lever on desktop, where the whole barrel turns over on its axle (tune `DRUM` in `2-sim.js`), and by itself on a phone from what the ticket needs, with a quick flip. First used for top and middle buns; see `face`, `roll` and `autoRoll` in `2-sim.js`. Reach for it before shrinking bins or dropping an item.
- **The Big Mess** (JW's signature burger): from the bottom: patty, cheese, House sauce, lettuce; a middle bun; patty, House sauce, onion, pickle; a middle bun; patty, tomato, Red Shift. Thirteen layers, a blend of the two famous chain burgers, picked by JW. Pickle is on sale from day 1 so it can be made from the start. A ticket with more than nine layers shows seven at a time, climbing with the burger, under a “+ more” line. It has its own fifth menu slot with a locked recipe: you set the price (75 cr, 40 to 110) or take it off. About one customer in ten asks for it from day 1, whatever they like, fewer above 75 cr. A perfect one pays 30 cr on top of price and tip, plus 4 cr for each order in the perfect streak up to 90, and a fast one earns the speed bonus eight times over (112 cr). The next order can follow it down the belt, queuing behind, so a quick player isn't left waiting. Its tray travels half as fast and its customer waits half as long again. Middle buns are ordinary bun stock and live on the other side of the top bun drum: a lever on the bin rolls it over (key T), and it rolls back once a middle bun is on the burger. On a phone (a touch screen under 600 px wide, or 500 px tall) there is no lever: the drum follows the leading burger, and a bun dropped on any burger turns into the kind it is waiting for. JW's idea. With simulated players it adds about 40% to an average season's takings and about 11% to a quick one's; a flustered player does slightly worse with it on.
- **Burger sauces:** three, all on sale from day 1. Red Shift (the old “sauce”, 1 cr) is Juicy right on the patty. House sauce (2 cr, pale orange with relish) makes a Special stack touching lettuce. Mustard (1 cr) makes a Deli bite touching pickle, and is the sauce Units and Skrits like. All three make a soggy bun. Picked by JW.
- **Drinks**
- **Plate washer:** it sits in the counter row, not on the wall, because the order tickets pass over the wall.
- **Warming tray:** part of the grill, with room for two patties. Drag a cooked patty onto it. There it keeps cooking very slowly (a tenth of a heat point a second, so medium takes about a minute to reach well done), from rare to medium to well done, and never burns. From the tray it counts the same as from the grill. It was added because a finished patty had nowhere to wait, which made well done an exercise in pure timing.
- **Fries sauces:** mayo, ketchup and pickle mayo are stock, bought as bottles of 12 squeezes at 4 cr. The sauce sinks in a see-through bottle and the name turns red at three squeezes. The stock screen counts spare bottles, says what is left in the open one and gives the day’s need in squeezes. Spares show as a small bottle on the counter, with a number if there is more than one, and the next takes over by itself. When the last is empty it goes to the replicator for a new one, at the usual markup. Sauce keeps overnight. “Stock for about” buys enough for the fries it expects. Every game starts with one bottle of each. Picked by JW on 20 December 2026.
- **Ice:** you carry it in a scoop. It counts the moment you drop it on the cup, while the scoop tips, four cubes tumble in, drops splash up in the drink’s colour and the order label hops clear. Reduced motion just shows the cubes. Picked by JW on 20 December 2026.
- **Milkshake mixer:** two scoops, then tap the mixer to start and again to stop. From 2 seconds it is thick, from 8.75 smooth, and at 26 it is soup. One shake at a time, and you can mix ahead. Flavours are vanilla, chocolate, starberry and one per station (rust fudge, glacier mint, gold ripple). A shake sells for 8 cr, takes a cup and two scoops of ice cream, and a customer wants a drink or a shake, never both. Some species love shakes (Morrow, Zib, Gloop), others rarely order one (Unit, Skrit), and each leans to a flavour. Picked by JW on 18 December 2026.
- **Dessert oven:** two ovens, 25 seconds per pie, three slices each. A finished pie burns if you leave it in. There is one flavour per station: apple, frostberry and gold-dust.
- **Order screen:** a kitchen upgrade for 35 cr. It shows the next guest's burger layer by layer, how they want the patty, and the extras of the next two. It has a frame of its own, no plate and no buns, and says “Next, not on belt”, so nobody mistakes it for a ticket. If something has run out it says so while there is time to replicate it. Until 25 December 2026 it showed faces and extras only.
- **One order, made up once.** `compose()` decides a guest's burger while they queue (leaving a layer out, doubling one, Ren's double), out of dice of their own, whether you own the screen or not. The belt gets that same order. Two exceptions: a second helping the bins can't spare is dropped, and a sold-out burger is swapped for another as before. `test/next.js` checks that what is shown is what comes.
- **Food replicator:** JW's idea, instead of an emergency drone. Tap an empty bin or fryer basket and it makes four more at double price, in 4.5 seconds, one batch at a time.
- **On the House (easter egg, JW's idea; kept off the play card on purpose):** knock three times on the replicator cabinet in the room during a shift. It boots like a C64 (`LOAD"PARTY",8,1`) and offers a treat for everyone inside: Blue Nova 3 cr a head, milkshake 5, slider 6, birthday cake 9 (one guest gets a crown and tips 20 cr extra), or Surprise me 2 (a treat, golden sliders with double tips, or rubber ducks or party hats). Once a day, and the shift stands still meanwhile. It gives +1 reputation a guest up to +8 (half for ducks and hats), wins back what angry leavers cost, refills patience, brings extra customers for 30 s and, unless it was ducks or hats, adds 25% to tips until closing. With simulated players it is no money printer, but used daily it takes reputation to nearly 100.
- **The replicator cabinet:** always moving, and it shows its state: cyan breathing and a burger hologram when idle, filling up while it replicates a refill, dim amber once the day's party is spent. The hint at the easter egg: under a mouse, and by itself every 50 s while unused, it hops and knocks three times. The party is a 12 s show in three acts (lights down and mirror ball; the cabinet bursts open and fires the treats; copper bars, stars and a sine scroller that greets the species and regulars present) with its own six-voice chip tune when music is on. A tap, Space or Escape skips it; rewards are the same. Reduced-motion settings hold the movement still.

## Stocking

"Stock for about N burgers" and the "Need about" figures aim at what the kitchen served yesterday plus 2 (8 on day one), never more than the forecast. Until 18 December 2026 they aimed at everyone who wanted to buy, which a slow player couldn't serve: about 25 ingredients spoiled every night and the profit went with them. The cost of the change is about one more "sold out" walk-out a day.

## Stations

You pick a station when you start a new game, and it stays for the whole game. All three are open from the start. Best scores are kept per station. Old saves carry on at Rust Belt.

| Station | Quirk | New species | Ingredient | Combo | Regular |
|---|---|---|---|---|---|
| Rust Belt | none, the original diner | five species | | | |
| Frostbite Dock | Stock never spoils and hot combos count double. Queues are 15% less patient. The grill heats at 72% of normal speed, so the window for rare patties is long enough for a person, and the belt gives 12% more time when you grill yourself. | Flurf, two metres of white fur, replaces Quill | frost cap, 2 cr | "Slow thaw": frost cap right on the patty | Old Morten. Wish: frost cap right on a patty. Favour: tips go up by 30%. |
| Casino Nova | People pay 15% more and tip double. Rent is 1.5 times as high and mistakes cost 50% more reputation. End-of-season titles need twice the money. | Drift, a floating jellyfish in a top hat, replaces Hauler | moon truffle, 4 cr | "High roller": moon truffle touching cheese | Madame Umbra. Wish: five layers or more, all different, for at least 16 cr. Favour: people pay a little more. |

## The line-up

Five species are in port at a time, out of a bigger pool, so the screens stay five across. The clan is a sixth on top: in port from day 1 and never rotated away (on a phone it wraps to a second row).

| Species | Purse | Likes | What it takes | Regular |
|---|---|---|---|---|
| Vant | 24 | lettuce, tomato | Stacks of 6 layers. | Envoy Ilsabet: six layers with lettuce touching tomato. Favour: mistakes cost half the reputation. |
| Morrow | 22 | onion, tomato, pie | Pays in full only for a perfect order. Slow and patient. | Old Grandshell: onion touching tomato, no patty or bacon. Favour: perfect orders earn 1 cr more. |
| Skrit | 13 | pickle, onion | 3 layers, very impatient. | none |
| Maw | 21 | patty, bacon, cheese | 6 layers, nearly always fries. | Gorbo: two patties and two cheese. Favour: The Big Mess pays 10 cr more. |
| Lull | 12 | tomato, lettuce | 3 layers, by far the most patient. Likes shakes. | Aunt Hush: three layers, no patty or bacon. Favour: drinks and shakes earn 1 cr more. |
| Echo | 18 | House sauce, pickle, cheese | 4 layers. | The Twins: the same thing twice in a row. Favour: House sauce and Mustard are free. |
| Sniff | 26 | truffle, lettuce, mustard | 4 layers, impatient and picky. | M. Verdigris: four different layers with mustard. Favour: reputation from perfect orders grows a quarter faster. |
| Babe | 24 | Red Shift, patty, onion | Perfect or nothing from day 1: any flaw pays nothing and means the bow. Tips double. | Lady Mei Vex, who is not a regular but a visit. |

- Vant, Morrow and Sniff are wealthy: a wrong order or a walk-out from the queue costs double reputation.
- Days 1 to 3 keep the station's own five. The line-up changes on days 4, 7 and 10, then every 3 days. Two leave and two arrive, newcomers not yet seen first. Flurf and Drift never leave their station.
- The evening report says who arrives and who leaves. Only crowds of species in port can happen, and each newcomer has a crowd of its own.
- **Easy going** is a switch under Advanced on the new-game screen: changes on days 4 and 8 (then every 4), no double reputation hit, a queue that waits 25% longer, rent 20% lower, the replicator at 1.5 times the price, and a best score of its own.
- Games saved before this keep their five species.

## After each order, and after the day

Built on 25 December 2026, round two of `IMPROVEMENT_PLAN.md`.

- **The result card** sits over the diner for 3.6 seconds, the same in both looks. A perfect order shows pay, tip and what earned them (fast, streak, Big Mess, Brisk, Jade, Suki) when the bag is paid for. A flawed one shows what it paid and up to two faults, then “+2 more”, the moment it leaves the belt.
- `audit()` lists the faults as plain facts and `FAULT` puts them into words. `serve()` still does the scoring and never looks at them: a season plays out to the same credit as before. `test/result.js` tries 4000 random orders to check that a fault is named exactly when points were lost.
- A second result waits until the first has been up for 1.8 seconds. If a third comes, it takes the waiting one's place.
- The card never covers the buttons, the order screen or the tickets. When there is no room for the message too, on a short phone, the message steps aside; then the card shows one fault instead of two, then drops the face.
- The hooded visitor gets no card. She was never there.
- **The night report** has a row for each burger: how many ordered it, how many were perfect, and its price minus its ingredients. That is not profit: tips, extras and rent are left out. Requests, Mei's rite and her treat don't count; the Big Mess gets a row of its own on days it was ordered. One tip follows: when a burger went wrong mostly because of its fries, drink, shake or pie, or because the clan had to go first, it says so instead of blaming the layers.
- Under it comes one line of advice at most, and none below four orders: a burger that goes wrong more often than not, then one that leaves 2 cr or less, then one nobody ordered, then praise for the one that earns best.

## The ore freighter

The first docking event, built on 25 December 2026 (3A in `IMPROVEMENT_PLAN.md`).

- From day 3, on days Mei isn't due, there is a 60% chance that a freighter docks over lunch with four Haulers. The ship brings its own crew, so it can happen at every venue and whoever is in port. The simulated players saw 2.5 of them a season, and 22 of 24 seasons had at least one.
- The Menu tab says so in the morning: about what time, what they like and which of your burgers suits them best. The forecast and “Stock for about” count them in.
- The ship (the tow tug) comes into view 12 seconds ahead, with a message. Ordinary guests stop coming then, one for each Hauler, so the crew replaces them and there is a quiet moment to put patties on. With reduced motion the ship is simply there.
- The four walk in 1.6 seconds apart, and wait outside while the queue is full; whoever still can't get in after 75 seconds goes without blame. Easy going: three of them, 6 seconds apart.
- Normal pay and tips. When the whole crew eats perfectly the captain adds 20 cr. The night report says how many were perfect.
- **Measured** (24 seasons a player): nobody is overwhelmed; late orders and lost guests stay the same as on other days. A flustered player earns about 20 cr less on a freighter day, average and quick players from nothing to about 15% less. The average player nearly always gets the captain's tip, the flustered one never did.
- `eventOf()` rolls its own dice, so the other guests don't change with it. `test/freight.js` checks all this.

## The prep board

Kitchen gear for 45 cr, built on 25 December 2026 (2B in `IMPROVEMENT_PLAN.md`).

- One spot off the belt to start the next burger: up to six layers, no buns, no Big Mess, nothing for the side dishes. Tap it and it slides onto the first empty bun whose ticket begins exactly like that, doneness included. When nobody wants it a tap peels a layer, and you can also drag it to a tray.
- Layers come out of stock when you put them down, and peeling refunds nothing. The ticket's clock isn't touched. What is on the board still counts as in stock when guests choose.
- It is a tile among the kitchen tiles, because on a small phone the tickets ride across the whole wall. The rows are counted without it, so it never costs a row: bins, wall and belt keep their size with every pick of three stations.
- Keys: Shift and a number puts a layer on it, U taps it.
- **Measured** (ten seasons a player, both with the order screen): idle time drops from 24% to 19% for quick players and from 26% to 22% for average ones. Quick earns about 11% more, average about 3%, flustered nothing. `PREP=1 node test/bot.js` repeats it, `test/prep.js` checks the rules and the layout.

## The challenge of the day

Built on 25 December 2026 (4D in `IMPROVEMENT_PLAN.md`).

- One date, one seed. The date decides the name, venue, two pieces of gear, guests, fashion and events, so everybody plays the same three days. It starts on what is day 4 of a normal game, with 250 cr. What the till holds after the third day is the score. Try as often as you like: the best score and the number of tries are kept per date, on this device only, and the end screen has a line to copy and share.
- Every guest now brings their own dice (`diceOf()`), in every game, so who walks in and what they fancy no longer depends on what the cook did before. When a regular drops by is seeded too.
- **Three games side by side:** your own, the challenge and the career each have a save (`zero-g-grill-1`, `…-daily`, `…-career`), and `…-slot` says which was open. Going to another never touches the one you leave.
- An unfinished try from yesterday can be finished; after that comes today's.
- **Measured:** flustered ends around 290 cr, average 1,080, quick 2,540. `test/daily.js` checks it.

## The career

Built on 25 December 2026 (4C in `IMPROVEMENT_PLAN.md`), beside the free game, which is unchanged: every venue and station is still open from the start.

- Rust Belt, Frostbite Dock, Casino Nova, in that order. Each has a goal for its ten days: 1000, 1500 and 2000 cr, counting cash and whatever was put into the place. Easy going has a quarter of that; a career started from an easy-going game is easy going.
- Reach the goal and **one** thing comes along to the next venue: a regular's favour, the notebook of layer combinations you discovered, the grill plates, or 100 cr of savings. Nothing of Mei's travels. Miss it and you play that season again with all you had brought.
- **Measured:** after ten days the average simulated player has about 3,100, 3,290 and 4,090 cr at the three venues, a slow one 1,630, 2,060 and 1,930. So average passes with room to spare, slow gets stuck at the third stop now and then, and flustered (310 to 570) needs easy going (330 to 700).

## Grill plates

The first appliance with two ways to go (4A in `IMPROVEMENT_PLAN.md`), in the Kitchen tab for 45 cr. One kind at a time, and switching costs the full price again. Smart burners and the plain plates stay as they were.

- **Searing plates** cook 40% faster and burn 40% faster, and smart burners can't keep up. **Stone plates** cook 15% slower, take about twice as long to burn, and the warming tray stops cooking.
- **Measured** (ten seasons a player): neither suits everybody. Searing earns the quick player about 11% more, and costs the average ones 2 to 13%. Stone cuts the flustered player's burnt patties from 1.6 to 0.6 a day and changes nobody's income for the better. `CAL=sear node test/bot.js` repeats it.

## Doing the place up

Built on 25 December 2026 (4B in `IMPROVEMENT_PLAN.md`). For looks only, in both looks.

- Lanterns over the windows (40 cr), a jukebox (90) and a golden counter (180), in that order. What you spend counts in full towards the season's result, and what you did stays when you start again.
- Every finished season hangs a pennant over the neon sign, the last nine of them: grey, bronze, silver, gold or turquoise for its title, with a red mark for a career goal. The Kitchen tab lists the last five. Challenges don't count.

`test/career.js` checks these three.

## Closing time

Built on 25 December 2026, round one of `IMPROVEMENT_PLAN.md`.

- Twenty seconds before eight comes “Last orders”. At eight the door shuts: nobody new, nobody coming back, no new off-menu requests. An open request lapses without blame, and a hooded visit that hasn’t started is off.
- Whoever is in the queue is still served. A sign over the diner counts them down, with a button (B on a keyboard) to **send them home**: no sale, no reputation lost, no gossip. Orders on the belt are finished as usual. The report lists them as “Sent home at closing”.
- The clan does not leave, and neither does Mei, hooded or not.
- **Why it is a choice:** the last three or four in the queue are about a third of an average day’s sales. Sending them home by rule took an average season from about 3090 to 1913 cr and a flustered one from 394 to 108. Serving them leaves the takings as they were. Pressing the button every night costs an average player about a quarter, a flustered one two thirds. `HOME1=1 node test/bot.js` shows it.

In the code: `shut`, `sendHome` and `toGo` in `2-sim.js`, `shutUI` in `4-ui.js`.

## The Leather Babes of Hang-Ging and Lady Mei Vex

JW's idea, designed with JW on 20 December 2026. A clan of adult women in black leather, tight corsets, stiletto boots, opera gloves and buckled chokers: pulp-cover glamour, not explicit. They are our own characters; the nod is to Space Quest IV.

- **The clan** is in port from day 1 and stays; its crowd night waits until day 4. They are strict from day 1: a flawed order pays nothing (until Friend of the Clan, whose banner pays half for a flaw) and costs a little reputation; a perfect one tips double. Nobody's very first customer is a sister. A game saved before this, that hasn't met the clan yet, still gets them at its next change of line-up.
- **Lady Mei Vex** docks the day after the clan first turns up (day 3 at the earliest), then every other day, so a new game sees her on days 3, 5, 7 and 9 and can earn the collar within the season. She comes 45 seconds into the shift, whether or not the clan is still in port.
- **The entrance** lasts 8.5 s and the shift stands still: her crimson junk docks, the lights drop to crimson, the queue steps aside, two of the clan bow and a close-up shows her. A tap, Space, Enter or Escape cuts it short. Reduced motion holds the lights and the ship still.
- **The rite** is exact. From the bottom: patty, Red Shift, onion, cheese, lettuce. Each success adds a rule: the patty rare, then fries with pickle mayo, then Blue Nova with ice. She only asks for what is plugged in that day. She waits at the head of the queue, and her tray travels at half speed.
- **The three sisters:** every clan member is Jade, Suki or Ren, told apart by hair and a name tag, and no two of the same sister at once while another is free. Jade (long hair and pins) inspects the order for 1.8 s before paying and tips 1.4×. Suki (ponytail) has 0.7× the patience from day 4 and tips 1.6× when served quickly. Ren (bob) always wants one layer twice, and pays for it.
- **Gossip:** each sister's meal since Mei's last visit counts +1 if perfect, -1 if not or if she walked out. Two or more up and Mei waits 25% longer and pays 30% more; below zero, 25% and 30% less. The Kitchen tab says what she is hearing, and she says it as she arrives.
- **Her heel:** once she has arrived, her boot taps with a click and a spark, from every 1.4 s down to every 0.2 s as her time runs out. After she has ordered, her patience bar shows how far her tray has left before it runs off the belt.
- **The sweet tooth:** after every other rite done well (the first, third and so on), she comes back 20 s later in a hooded cloak, once the clan has gone, for a treat and nothing else: a Starberry and Vanilla shake if the mixer is on the counter, otherwise a slice of pie, three Blue Novas with ice (she pays for all three), or fries with eight squeezes of pickle mayo (eight for luck), in that order of what is plugged in. Served well: her price plus 40 cr and “You saw nothing.” A miss costs nothing.
- **The collar of honour** (JW's idea): the rite that makes you Friend of the Clan (or the next one done well, for a save already there) ends with a 10 s ceremony. She comes round the counter and locks a tall leather collar on the cook, and wears the key from then on. A tap skips it. The cook keeps the collar, long neck and all, in both looks.
- **Their bags:** the clan, Mei included, take away in crimson bags of their own, printed in gold with the JW mark, a plum blossom (*mei*) and 杭京 for Hang-Ging. Same shape as everyone's, a size up so the print reads. The hooded Mei gets a plain one.
- **Strict from day one:** a failed or walked-out clan order means no pay, the usual reputation loss and punishment: the wronged sister or Mei steps up to the counter, says her piece and lowers a sign onto the cook, “I failed the clan”. The 2.4 s preamble holds the diner still (a tap or Space skips to the bow); then the cook bows over the counter for 4 s (the kitchen won't take input, the belt keeps moving) and wears the sign. The sign stays, over as many days as it takes, until three perfect clan orders or one perfect rite. The clan comes first from day 1: finishing anyone else's order while a clan order that was placed earlier is still open is disobedience, and that clan order then counts as failed and triggers the ceremony. Tickets that have to wait say “After the clan” for as long as it lasts (since 25 December 2026). With easy going the whole diner holds still during the bow, so one mistake never causes the next. Friend of the Clan pays half for a flaw but still owes the bow.
- **Under the collar:** the sisters and Mei pay double, price and tips, and her tribute doubles. The banner's half pay for a flaw ends. The strictness from day 1 stays as it is: failed or walked-out clan orders and serving others first still mean the bow and the sign.
- **On her entrance** she appears only once her ship has docked, and every sister in the room, with the two who attend her, kneels.
- **The ladder:** Worm, Tolerable, Acceptable, Worthy, Friend of the Clan. Success draws off one glove, pays a tribute (60 to 150 cr) and lifts you a rung. Failure is “Disappointing.”: no pay, a little reputation lost, and you keep your rung. The Kitchen tab shows where you stand and what she will ask.
- **The top perk:** her crimson banner hangs in the diner, and the clan pays half for a flawed order.

In the code: `S.mei` holds the next day, your rung, the counts and the gossip (`g`), and `S.perk.collar` the collar; see `vexCome`, `vexStep`, `vexJudge`, `heelStep`, `hoodCome` and `honorStep` in `2-sim.js`, `babeArt`, `vexArt` and `hoodArt` in `3-retro.js`, and `clan3` in `5-modern.js`.

## Customers

- **Reputation** mostly decides how many people come in. It only changes what they're willing to pay a little: about 7% between 60% and 100%.
- **Boredom** is kept per species and per burger. A burger counts as its kind plus its set of ingredients, so changing the order of the layers doesn't reset it. Changing an ingredient does. Each sale adds 0.035, up to 0.32, and it wears off by 0.07 a day. The Menu tab shows who is bored of which burger.
- **Walk-outs say why they left:** sold out, bored of the menu, too expensive, nothing they like, or a full queue (four people). The end-of-day report counts each reason.
- **Who you feed:** the Menu tab shows each species with their best burger, or what they like when the menu has nothing for them. In the burger editor, each species shows what a typical customer would pay. The day report lists the species who found nothing.
- **Off-menu requests:** from day 2, a customer who finds nothing they like may ask for a burger of their own, made of what they like and what's in stock, at about 92% of what it's worth to them. A box shows it with Make it and No thanks (Y and N on a keyboard). Nobody answers within 8 seconds, and they leave.
- **Waiting in line** costs half the patience: anyone behind the front can't be served yet. The one at the front loses it at full speed only while still walking up (since 1.18.0).
- **Coming back:** when the queue is full, about half of the people come back once, 22 to 36 seconds later.
- **Choosing a burger:** a customer only buys one that's worth its price to them, but doesn't always take the best deal. Each such burger gets a chance by the square of (what they'd save + 3). The stock forecast uses the same odds. Regulars still take the best one that meets their wish.
- **The first visitor on day one** always wants something from the menu, so the first order comes within a few seconds.

What the simulated players taught us: a full queue is the most common reason to walk out, now 6 to 10 people a day. It means more people want to eat than you can serve: raise your prices, make simpler burgers or buy upgrades. Before 18 December, two of the five species found nothing on the starting menu (Units and Zibs), at about 3 people a day.

## Balance

The yardstick is a person juggling three stations. The "flustered" simulated player reacts late, does one thing at a time and gets one in eight ingredients wrong. Before 18 December 2026 that player ran out of money at every station: down to the bail-out floor within ten days, losing money on 81 to 100% of late days and left with too little to restock. These numbers changed together:

| Rule | Before | Now |
|---|---|---|
| Rent on day d | 8 + 3d | 5 + 1.5d |
| Rent at Casino Nova | 2.5 times | 1.5 times |
| Starting menu prices | 13, 11, 10 | 16, 14, 13 |
| Patty, bacon, truffle | 3, 3, 4 cr | 2, 2, 3 cr |
| A queue's patience | | 40% longer |
| Belt travel time | | 35% longer |
| Bail-out tops the till up to | 25 cr | 90 cr (25 in endless) |
| Reputation lost: walk-out, half-paid order, unpaid order | 1.5, 2, 4 | 0.7, 1, 2 |
| Casino Nova and a wealthy customer | multiplied | the larger of the two |
| Lowest reputation in the ten days | 0 | 25 (0 in endless) |

Results from the simulated players over 20 seasons each, with the grill, fries and drinks on the counter every day, including the rewards for skill below. Average cash after ten days, in credits, at Rust Belt / Frostbite Dock / Casino Nova:

| Player | Normal | Easy going |
|---|---|---|
| Flustered | 483 / 501 / 704 | 568 / 628 / 853 |
| Beginner | 983 / 964 / 1475 | 1064 / 1072 / 1628 |
| Slow | 1235 / 1236 / 1733 | 1291 / 1288 / 1847 |
| Average | 2074 / 1980 / 3113 | 2098 / 1963 / 3198 |
| Quick | 6424 / 6045 / 9780 | 6504 / 5726 / 9510 |

The flustered player loses money on 9 to 16% of days 5 to 10 (3 to 13% with easy going) and never ended a season with less than the starting 120 cr. The end-of-season titles need 1.85 times their original thresholds, and twice that at Casino Nova.

The simulated players don't change their menu for newcomers (except to please a regular, for the quick ones), so a person who does should do better. Run `test/bot.js` again after any change to timing or prices.

## Rewarding skill

Added on 18 December 2026, after the game was made gentler: fast and accurate players should earn clearly more, about three times what an average one does.

| Reward | Rule |
|---|---|
| Fast service | A perfect burger finished within 2.5 s of appearing per item on its ticket earns 14 cr extra. |
| Brisk belt | It runs at its old speed (Slow and Steady give 35% more time), and every sale pays 50% more. The tray has to stay on Brisk from start to finish. |
| Streaks | Tips keep rising up to 15 perfect orders in a row (6 before). |
| Top title | "Legend of the Outer Rim", above "Galactic institution". |

## The installable app

The site on Cloudflare Pages has a web app manifest, icons and a service worker. It bundles the fonts and Three.js, so it works offline. On every start it looks for a new version, and it falls back to the stored copy after three seconds or when offline.

Right after a deploy, the site can briefly answer requests for new files with the old page. The service worker refuses such files and tries again on the next visit.

## Space traffic

Ships drift past behind the diner, in both looks. It is scenery only: nothing in the rules knows about them, and reduced motion switches them off. Two ships are part of the story and hold station: Mei's junk and the ore freighter. `3b-ships.js` holds the pixel art, the wireframes and the schedule; `5-modern.js` models each ship after its sprite.

- **Everywhere:** noodle freighter, soft-serve van, pizza-disc courier, rusty tow tug, and three wireframes of our own that roll as they fly (Boomslang, Bushmaster, Habu), a nod to 1984.
- **Per venue:** milk tanker and pickle jar hauler (Rust Belt), ice-block tug and snowplough skiff (Frostbite Dock), gold party yacht and lucky dice cab (Casino Nova).
- **Rare:** a star whale, about every six or seven minutes.
- **Depth:** three lanes (far: small, dim and slow; middle: small; near: full size), flying both ways at irregular intervals.

## Grills and heat lamps (modern look)

- **Grill:** a glowing element snaking under cast iron bars, in a stainless body with a backsplash. It breathes, burns hotter with a patty on it, lights its surroundings, spits grease, flares on a flip and shimmers. Cooked patties carry seared bar marks.
- **Warming tray:** a heat lamp station: a ridged tray under a chrome hood with an amber lamp, brighter and steaming when a patty rests there.
- Reduced motion keeps the glow and drops the movement. Scenery only: the rules are unchanged.


## Takeaway bags

- Every order leaves in a brown kraft bag with the JW logo. It is packed on the counter in front of the customer: the order drops in, the top rolls shut and the stamp thumps on, in one second.
- **Pay at pickup:** money, tips, hearts and the coin sound arrive when the customer lifts the bag. The score itself is settled when the tray leaves the belt.
- **Size** follows the order: burger alone, with one extra, with two, or The Big Mess. Fries poke out of the top, a drink or shake stands beside it and pie peeks out.
- **Mistakes** get a crumpled, leaning bag with a grease spot. When nobody pays at all, it is left on the counter and fades. A tray with nothing on it gets no bag.
- A customer holds their wait spot until they have the bag. Plates still come back for washing.
- **Order console (modern look):** a white kiosk on the counter in place of the till. It shows a picture and price for each thing ordered and the total, takes payment by contactless, card or coins (picked at random, acted out by the hardware), then spits out a receipt that drops to the floor. It follows the bag being packed, else the oldest tray on the belt, else shows the JW logo.
- **Takings board (modern look):** a lit board on the back wall, between the neon sign and the grill, with the day's takings, split into sales and tips, plus customers served and the current streak. The total counts up and flashes when money comes in. A bar along the bottom fills towards break-even (ingredients plus rent) and turns green beyond it.
