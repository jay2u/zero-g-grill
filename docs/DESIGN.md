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

- The order of the layers matters.
- Tastes shift from day to day.
- Named regulars have a wish and give a favour.
- There are streaks and combos.

## The kitchen

Each station can be switched on or off at the start of a game. With everything on, the belt runs slower to make up for it.

- **Grill:** you grill patties yourself, and from day 3 customers ask for rare, medium or well done. Doneness grows with the heat of both sides together, once each side has had some, so the longer a patty lies, the more done it gets. You have to flip it once, and it burns when one side gets too hot. The read-out turns red just before that. (Until 18 December 2026 the least-cooked side decided, so flipping early capped the doneness and well done was nearly impossible.)
- **Fries:** deep fry, fill a container, scoop into cartons and add sauces.
- **Drinks**
- **Plate washer:** it sits in the counter row, not on the wall, because the order tickets pass over the wall.
- **Dessert oven:** two ovens, 25 seconds per pie, three slices each. A finished pie burns if you leave it in. There is one flavour per station: apple, frostberry and gold-dust.
- **Order screen:** a kitchen upgrade for 35 cr. It shows the faces and extras of the next two customers, but not their burger layers. Customers pick their extras in the queue, two at most.
- **Food replicator:** JW's idea, instead of an emergency drone. Tap an empty bin or fryer basket and it makes four more at double price, in 4.5 seconds, one batch at a time.

## Stations

You pick a station when you start a new game, and it stays for the whole game. All three are open from the start. Best scores are kept per station. Old saves carry on at Rust Belt.

| Station | Quirk | New species | Ingredient | Combo | Regular |
|---|---|---|---|---|---|
| Rust Belt | none, the original diner | five species | | | |
| Frostbite Dock | Stock never spoils and hot combos count double. Queues are 15% less patient. The grill heats at 72% of normal speed, so the window for rare patties is long enough for a person, and the belt gives 12% more time when you grill yourself. | Flurf, two metres of white fur, replaces Quill | frost cap, 2 cr | "Slow thaw": frost cap right on the patty | Old Morten. Wish: frost cap right on a patty. Favour: tips go up by 30%. |
| Casino Nova | People pay 15% more and tip double. Rent is 2.5 times as high and mistakes cost 50% more reputation. End-of-season titles need 1.5 times the money. | Drift, a floating jellyfish in a top hat, replaces Hauler | moon truffle, 4 cr | "High roller": moon truffle touching cheese | Madame Umbra. Wish: five layers or more, all different, for at least 16 cr. Favour: people pay a little more. |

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

Results from the simulated players with the full kitchen. Median cash after ten days, in credits:

| Station | Slow | Average | Quick |
|---|---|---|---|
| Rust Belt | 486 | 1190 | 2684 |
| Frostbite Dock | 691 | 1298 | 2570 |
| Casino Nova | 662 | 1848 | 4991 |

That's with the 160-second shift of 18 December 2026. Burgers sold per day: about 9 for a slow player, 11 for an average one and 14 to 16 for a quick one. Between 94% and 100% of orders were perfect. The end-of-season titles need 30% more money than before (and 1.8 times that at Casino Nova), so they're about as hard to get as with the shorter shift. Run `test/bot.js` again after any change to timing or prices.

## The installable app

The site on Cloudflare Pages has a web app manifest, icons and a service worker. It bundles the fonts and Three.js, so it works offline. On every start it looks for a new version, and it falls back to the stored copy after three seconds or when offline.

Right after a deploy, the site can briefly answer requests for new files with the old page. The service worker refuses such files and tries again on the next visit.
