# Design notes

How Zero-G Grill works and why, for anyone adding to it. Ideas that aren't built yet are in [WISHLIST.md](WISHLIST.md).

## Starting points

- Inspired by the burger job in Space Quest IV, and a sibling to JW's game Sour Hour.
- A full management sim. Customers order, you build the order on a conveyor belt with drag and drop, and a layer snaps on when you drop it close enough. You buy kitchen upgrades and design your own menu. A season lasts ten days, then the game carries on without end.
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
- **The first visitor on day one** always wants something from the menu, so the first order comes within a few seconds.

What the simulated players taught us: a full queue is the most common reason to walk out, at 2 to 5 people a day. A high reputation makes it worse, because more people come in.

## Balance

Results from the simulated players with the full kitchen. Median cash after ten days, in credits:

| Station | Slow | Average | Quick |
|---|---|---|---|
| Rust Belt | 360 | 806 | 1640 |
| Frostbite Dock | 398 | 731 | 1397 |
| Casino Nova | 276 | 1010 | 2835 |

Between 85% and 99% of orders were perfect. The numbers come from before the dessert oven and order screen were added. Run `test/bot.js` again after any change to timing or prices.

## The installable app

The site on Cloudflare Pages has a web app manifest, icons and a service worker. It bundles the fonts and Three.js, so it works offline. On every start it looks for a new version, and it falls back to the stored copy after three seconds or when offline.

Right after a deploy, the site can briefly answer requests for new files with the old page. The service worker refuses such files and tries again on the next visit.
