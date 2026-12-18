# Wish list

Ideas for Zero-G Grill that are picked, liked or only suggested. Everything that is built is in [DESIGN.md](DESIGN.md).

## Next up: gravity lever

Picked by JW on 17 December 2026.

- Now and then the gravity drops out. Burgers and pie slices start floating off their trays until you pull the lever on the belt wall.
- It needs no kitchen slot, so it fits the phone layout, which is full.
- **Still to decide:** how strict it is when you're too late. Claude suggests a forgiving version: you lose time, but the food is saved if you react.
- Like every station, it can be switched off at the start of a game. Test it with the simulated players (`test/bot.js`) before shipping.

## Liked by JW, for later

- **Milkshake mixer:** pick two flavours, then stop the mixer at the right thickness.
- **Bun toaster:** buns pop up golden, then go cold, or burn if you leave them in.

Both are counter stations. With everything switched on, phones already show 19 kitchen slots in three rows of up to seven. Another counter station needs a new layout idea first.

## Suggested by Claude, not decided

- **Breaker box:** every machine draws power, and too many at once trip the fuse.
- **Food replicator upgrades:** cheaper, faster, or able to copy a whole burger.
- **Replicated food slightly off:** for dry humour, and a small taste penalty with picky species.
- **Stations that unlock after a good season:** this was in the first draft. All three stations are open from the start for now.

## Things to keep in mind

- **The wall behind the belt:** the second belt and the order tickets pass over it. Wall stations have to fit between or above them, or replace the second belt. Phones have the least room.
- **Saved games:** saves are kept per browser and per web address. On some phones the installed app may start with a save of its own.
- **Testing on phones:** the installable app is tested in a desktop browser set to phone size, not yet on a real phone.
