# Design notes

How Zero-G Grill works and why, for anyone adding to it. Ideas that aren't built yet are in [WISHLIST.md](WISHLIST.md).

## Starting points

- Inspired by the burger job in Space Quest IV, and a sibling to JW's game Sour Hour.
- A full management sim. Customers order, you build the order on a conveyor belt with drag and drop, and a layer snaps on when you drop it close enough. You buy kitchen upgrades and design your own menu. A season lasts ten days, then the game carries on without end.
- A shift is open for 160 seconds (115 until 18 December 2026). It has a shape: a quiet opening, a lunch rush, a lull and a smaller dinner rush. Day 1 has no rush, because that's where you learn the game.
- A new game starts with 120 cr and three burgers: The Regular (patty, cheese, onion, lettuce), Garden Variety and Cheese Dream, a cheap one for Zibs. Every species at every station has something from day 1. Onion is on sale from day 1.
- A run-down diner on a space station, with dry humour and no narrator.
- Two looks: **old skool**, an isometric pixel look drawn with Canvas 2D, and **modern**, a glossy food-commercial look drawn with Three.js.
- **The timing must be playable for a person, on a phone too.** Any new timing gets checked with the simulated players.

## Depth

- When a species is bored of a burger, the editor names the one change that would win them back.
- The order of the layers matters.
- Tastes shift from day to day.
- Named regulars have a wish and give a favour.
- There are streaks and combos.

## The kitchen

Each station can be switched on or off at the start of a game. That decides which stations exist. The counter holds three of them a day, and the belt runs slower for each one on it.

### The loadout

With more than three stations in a game, you pick three each morning at the top of the Menu tab. Swapping is free. A game starts with the grill, fries and drinks. Leaving a station out costs something:

| Left out | What happens |
|---|---|
| Fries, drinks, oven | Nobody orders them, so you miss those sales. |
| Plate washer | Disposable plates, 1 cr for each order served. |
| Grill | Ready-made patties. Burgers with a patty pay 25% less. |

The same card carries the **forecast**: on days when one species dominates, it says which, and what they're like. It comes from the day's crowd mix, so it's right about who to expect, though the exact visitors still vary.

A station switched off at the start of the game costs nothing: fries, drinks and pies aren't ordered, patties arrive cooked and plates clean themselves. Games saved before the loadout keep every station all day.

In the code, `S.has` is what exists in the game, and `S.grill` and friends are what's on the counter today. `LOAD=1 node test/bot.js` compares all ten picks.

- **Grill:** you grill patties yourself, and from day 3 customers ask for rare, medium or well done. Doneness grows with the heat of both sides together, once each side has had some, so the longer a patty lies, the more done it gets. You have to flip it once, and it burns when one side gets too hot. The read-out turns red just before that. (Until 18 December 2026 the least-cooked side decided, so flipping early capped the doneness and well done was nearly impossible.)
- **Fries:** deep fry, fill a container, scoop into cartons and add sauces.
- **Drinks**
- **Plate washer:** it sits in the counter row, not on the wall, because the order tickets pass over the wall.
- **Dessert oven:** two ovens, 25 seconds per pie, three slices each. A finished pie burns if you leave it in. There is one flavour per station: apple, frostberry and gold-dust.
- **Order screen:** a kitchen upgrade for 35 cr. It shows the faces and extras of the next two customers, but not their burger layers. Customers pick their extras in the queue, two at most.
- **Food replicator:** JW's idea, instead of an emergency drone. Tap an empty bin or fryer basket and it makes four more at double price, in 4.5 seconds, one batch at a time.

## Stocking

"Stock for about N burgers" and the "Need about" figures aim at what the kitchen served yesterday plus 2 (8 on day one), never more than the forecast. Until 18 December 2026 they aimed at everyone who wanted to buy, which a slow player couldn't serve: about 25 ingredients spoiled every night and the profit went with them. The cost of the change is about one more "sold out" walk-out a day.

## Stations

You pick a station when you start a new game, and it stays for the whole game. All three are open from the start. Best scores are kept per station. Old saves carry on at Rust Belt.

| Station | Quirk | New species | Ingredient | Combo | Regular |
|---|---|---|---|---|---|
| Rust Belt | none, the original diner | five species | | | |
| Frostbite Dock | Stock never spoils and hot combos count double. Queues are 15% less patient. The grill heats at 72% of normal speed, so the window for rare patties is long enough for a person, and the belt gives 12% more time when you grill yourself. | Flurf, two metres of white fur, replaces Quill | frost cap, 2 cr | "Slow thaw": frost cap right on the patty | Old Morten. Wish: frost cap right on a patty. Favour: tips go up by 30%. |
| Casino Nova | People pay 15% more and tip double. Rent is 2.5 times as high and mistakes cost 50% more reputation. End-of-season titles need 1.5 times the money. | Drift, a floating jellyfish in a top hat, replaces Hauler | moon truffle, 4 cr | "High roller": moon truffle touching cheese | Madame Umbra. Wish: five layers or more, all different, for at least 16 cr. Favour: people pay a little more. |

## The line-up

Five species are in port at a time, out of a bigger pool, so the screens stay five across.

| Species | Purse | Likes | What it takes | Regular |
|---|---|---|---|---|
| Vant | 24 | lettuce, tomato | Stacks of 6 layers. | Envoy Ilsabet: six layers with lettuce touching tomato. Favour: mistakes cost half the reputation. |
| Morrow | 22 | onion, tomato, pie | Pays in full only for a perfect order. Slow and patient. | Old Grandshell: onion touching tomato, no patty or bacon. Favour: perfect orders earn 1 cr more. |
| Skrit | 13 | pickle, onion | 3 layers, very impatient. | none |

- Vant and Morrow are wealthy: a wrong order or a walk-out from the queue costs double reputation.
- Days 1 to 3 keep the station's own five. The line-up changes on days 4, 7 and 10, then every 3 days. Two leave and two arrive, newcomers not yet seen first. Flurf and Drift never leave their station.
- The evening report says who arrives and who leaves. Only crowds of species in port can happen, and each newcomer has a crowd of its own.
- **Easy going** is a switch on the new-game screen: changes on days 4 and 8 (then every 4), no double reputation hit, a queue that waits 25% longer, rent 20% lower, the replicator at 1.5 times the price, and a best score of its own.
- Games saved before this keep their five species.

## Customers

- **Reputation** mostly decides how many people come in. It only changes what they're willing to pay a little: about 7% between 60% and 100%.
- **Boredom** is kept per species and per burger. A burger counts as its kind plus its set of ingredients, so changing the order of the layers doesn't reset it. Changing an ingredient does. Each sale adds 0.035, up to 0.32, and it wears off by 0.07 a day. The Menu tab shows who is bored of which burger.
- **Walk-outs say why they left:** sold out, bored of the menu, too expensive, nothing they like, or a full queue (four people). The end-of-day report counts each reason.
- **Who you feed:** the Menu tab shows each species with their best burger, or what they like when the menu has nothing for them. In the burger editor, each species shows what a typical customer would pay. The day report lists the species who found nothing.
- **Off-menu requests:** from day 2, a customer who finds nothing they like may ask for a burger of their own, made of what they like and what's in stock, at about 92% of what it's worth to them. A box shows it with Make it and No thanks (Y and N on a keyboard). Nobody answers within 8 seconds, and they leave.
- **Coming back:** when the queue is full, about half of the people come back once, 22 to 36 seconds later.
- **The first visitor on day one** always wants something from the menu, so the first order comes within a few seconds.

What the simulated players taught us: a full queue is the most common reason to walk out, now 6 to 10 people a day. It means more people want to eat than you can serve: raise your prices, make simpler burgers or buy upgrades. Before 18 December, two of the five species found nothing on the starting menu (Units and Zibs), at about 3 people a day.

## Balance

Results from the simulated players, with the grill, fries and drinks on the counter every day. Median cash after ten days, in credits, at Rust Belt / Frostbite Dock / Casino Nova:

| Player | Normal | Easy going |
|---|---|---|
| Beginner | 396 / 457 / 326 | 490 / 556 / 552 |
| Slow | 722 / 721 / 712 | 810 / 840 / 902 |
| Average | 1202 / 1217 / 1585 | 1288 / 1302 / 1702 |
| Quick | 2829 / 2712 / 4755 | 2874 / 2810 / 5142 |

The simulated players don't change their menu for newcomers (except to please a regular, for the quick ones), so a person who does should do better.

That's with the 160-second shift of 18 December 2026. With three stations on the counter, a slow player sells about 9 to 11 burgers a day, an average one 11 to 13 and a quick one 14 to 17. A beginner, slower still and leaving menu and prices alone, loses money on up to a third of late days at Rust Belt and near half at Casino Nova, but still ends ten days ahead. The end-of-season titles need 30% more money than before (and 1.8 times that at Casino Nova), so they're about as hard to get as with the shorter shift. Run `test/bot.js` again after any change to timing or prices.

## The installable app

The site on Cloudflare Pages has a web app manifest, icons and a service worker. It bundles the fonts and Three.js, so it works offline. On every start it looks for a new version, and it falls back to the stored copy after three seconds or when offline.

Right after a deploy, the site can briefly answer requests for new files with the old page. The service worker refuses such files and tries again on the next visit.
