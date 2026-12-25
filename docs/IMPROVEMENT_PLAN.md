# Zero-G Grill — gameplay and experience improvement plan

Implementation brief, 25 December 2026. Based on the 1.19.0 code at commit `86aa4c4` and a fresh simulated-player run.

> **Status, 25 December 2026.** Phase 1 is split in two rounds. Round one is built: closing (1B) and the clan (1F), with JW's changes. The queue is still served after eight unless the player sends it home, because sending it home by rule cost a third of the takings. The clan stays strict from the first mistake, with a warning on the tickets and no softer first lesson. See `DESIGN.md`. Round two is built too: order results (1C, 1D) and the night report (1E). The first day also got its own pace, which wasn't in the plan. The next-ticket preview (2A) is built. The prep position (2B) is built as a kitchen tile, bought as gear, because a 360×640 phone has no free wall. The ore freighter (3A) is built; it brings its own Haulers, and a perfect crew earns 20 cr. Phase 4 is built too, on JW's word to build it all, with Claude's choices: the daily challenge (4D), two kinds of grill plates (4A), a career beside the free game (4C) and doing the place up, with season pennants (4B). All of it is in `DESIGN.md`. `test/close.js` was taken, so the closing test is `test/shut.js`.

This is a **sequence of separate releases**, not one large rewrite. Implement Phase 1 first and stop for JW's review. Later phases have their own design and balance gates.

## 1. Product direction

Zero-G Grill already has enough ingredients, species and machines. The next improvements should make its existing systems produce:

- a shift with a clear beginning, rush and ending;
- useful preparation instead of involuntary waiting;
- immediate, specific feedback that helps the player improve;
- memorable customer/event peaks like The Big Mess and Lady Mei Vex;
- meaningful long-term choices without weakening the generous skill rewards.

Do not turn this into a generic restaurant-management expansion. Preserve the moving belt, ordered layers, optional multi-stage machines, menu design, three daily station sockets, dry humour and both visual looks.

### Non-negotiable project rules

Read `CLAUDE.md`, `docs/DESIGN.md` and the project README before editing. In particular:

- A person must be able to play on a phone. Run the simulated players after timing or price changes.
- Every kitchen station remains switchable on the new-game screen; new stations must follow the same rule.
- Keep the compact code style and the one-file build (`sh build.sh`).
- Old saves must continue to load. Check with `node test/mig.js` and any older-save fixtures in the relevant tests.
- Gameplay changes need both old skool and modern treatment where visible.
- Check reduced motion, keyboard input and touch input as appropriate.
- When a wish-list item is actually built, move its text from `docs/WISHLIST.md` to `docs/DESIGN.md`; do not claim the whole plan is built when only one piece lands.
- When play or appearance changes, update `docs/playcard.js`, rebuild `index.html` and the play card with `sh build.sh && node docs/playcard.js`, and inspect all its pages.
- Do not bump the version, commit, tag, push or deploy until JW approves a release. Follow `CHANGELOG.md` conventions at that point.
- Do not add analytics, accounts, a server dependency or paid/external assets.
- Do not touch unrelated or untracked user work. At planning time `music/` is untracked and must be left alone.

## 2. Baseline and why this plan exists

The shift is nominally 160 seconds (`DUR` in `2-sim.js`). New guests stop arriving at that point, but the day ends only once all people and trays have cleared (`2-sim.js:492`). Tray admission is separately throttled by `freeLane()` (`2-sim.js:264`). This can leave customers waiting while the cook has no newly released ticket to work on.

A local simulated-player run using grill, fries, drinks and plates, ten seeds per profile, produced:

| Profile | Bot-reported idle | Full-queue losses per day | Mean total day length |
|---|---:|---:|---:|
| Flustered | 13% | 8.2 | 411 s |
| Slow | 21% | 9.0 | 321 s |
| Average | 25% | 7.9 | 271 s |
| Average + menu/gear choices | 21% | 8.8 | 256 s |
| Quick | 27% | 6.6 | 234 s |

These are **diagnostic bot metrics, not measured human behaviour**. They are sufficient to justify an experiment, not sufficient to dictate final balance.

Average skill currently reaches maximum reputation despite full-queue losses because that loss category records disappointment but does not itself reduce reputation. Do not “fix” this by adding another punishment. First decide whether reputation should describe food/service quality while a separate report describes demand capture.

## 3. Release sequence at a glance

| Phase | Working title | Player-visible purpose | Main risk |
|---|---|---|---|
| 1 | **Clear Shift** | Better closing, understandable order outcomes, useful night report, fairer clan lesson | Accidentally changing economy while changing feedback/closing |
| 2 | **Mise en Place** | Turn idle periods into forecasting and preparation | Preview/staging can trivialize tickets or crowd the phone UI |
| 3 | **Docking Events** | One telegraphed, story-rich event that changes preparation during a shift | Extra demand becomes noise or unfair punishment |
| 4 | **Another Season** | Long-term purpose through sidegrades, visible renovation and replayable challenges | Progression becomes grind or invalidates current free play |

Only Phase 1 is ready for direct implementation. Phases 2–4 include explicit review gates because their interaction and economy details still need validation.

---

# Phase 1 — Clear Shift

Implement this phase as one reviewable branch/change set, but land it in small internal commits only if JW has authorized commits. Do not include Phase 2 preparation or new events in the same release.

### Phase 1 acceptance summary

- Closing is clearly announced and cannot create an endless queue tail.
- No active order is silently deleted or auto-served at closing.
- Every imperfect served order can explain its principal concrete fault(s).
- Every perfect order can explain its bonuses.
- The night report shows which burgers actually sold and how accurately they were made.
- A new player receives a clear clan-priority lesson before the game can punish a priority violation.
- Easy going cannot turn a clan bow into additional unrelated belt failures.
- Old saves, all station combinations, both looks and phone controls still pass.

## 1A. Instrument the closing tail before changing it

Add temporary or permanently useful development diagnostics without changing rules:

- On the first simulation step where `D.t` crosses `DUR` (not an exact floating-point equality check), capture:
  - queue length;
  - live/flying tray count;
  - people by state (`look`, `in`, `ask`, `wait`, `bag`);
  - oldest live tray age;
  - whether The Big Mess or Mei is active;
  - whether a hooded visit is pending.
- Record final `D.t`, plus the time from `DUR` until `endDay()` as `D.closeTail`.
- Expose these through the `#test` hook or the same internal bot return path. No production telemetry or network calls.

Run the baseline again and separate tail caused by active tickets from tail caused by unreleased queue members. This determines which closing fix is actually doing the work.

## 1B. Implement “last orders” and a neutral door close

Initial tunables, to be checked with bots:

```js
const LAST_ORDERS = 20; // seconds before DUR; tune if tests show a better value
```

### Rules

1. At `DUR - LAST_ORDERS`, announce **“Last orders. The door closes at eight.”** once. Do not pause play or show a blocking dialog.
2. Continue admitting ordinary trays throughout the last-orders window, then stop admission at `DUR`. Existing live trays continue normally. Do not alter their speed, score timestamps or patience rules.
3. Keep the visual arrival schedule understandable: after `DUR`, nobody new spawns; returning customers scheduled by `D.later` are cancelled rather than appearing after the door has closed.
4. At `DUR`, dismiss ordinary queue members whose orders have **not been released to a tray** with a neutral **“Closed”** outcome:
   - no sale;
   - no reputation loss;
   - no clan punishment, gossip penalty or shame;
   - count separately as `D.closed`, not mixed into “Waited too long” or “Queue too long”.
5. Active trays and their waiting/bag states finish normally. Never destroy active food, auto-complete it or mark it imperfect merely because closing time arrived.
6. Resolve `D.ask`: an off-menu offer that was never accepted closes without penalty. Offers can be accepted while ordinary admission is still open, but no new offer should appear after `DUR`.
7. Story cases must be explicit:
   - Mei keeps her existing rules if she is already present; do not silently erase an active rite.
   - A pending hooded reward visit may be cancelled without penalty at door close if it has not arrived; alternatively admit it before last orders if its scheduled time permits. Choose one rule and test it. Recommended: cancel pending, admit already present.
   - A regular already queueing can be counted as closed without favour progress; no negative favour consequence currently exists and none should be added.
8. `endDay()` should still wait for genuinely active work, bags and required story ceremonies, but never for cancelled ordinary queue members or cancelled future spawns.
9. Do not add a hard cutoff that force-serves or deletes live trays. “Bounded” here means bounded by existing active work rather than by an arbitrary food-destroying timer.

### Evening presentation

Show a separate line such as:

> Door closed: 3 guests still waiting. No reputation lost.

Keep this distinct from actionable service failures. If instrumentation shows that the new rule removes an excessive number of late-shift sales, tune arrival/tray admission timing as a separate, documented balance decision. Do not hide a large economy change inside the UI work.

### Tests — new `test/close.js`

Cover at least:

- Last orders fires once at the threshold.
- Ordinary trays can still be admitted during the last-orders window, but not after `DUR`.
- No fresh spawn or delayed return occurs after `DUR`.
- Queued ordinary guests become `Closed` with no reputation change.
- A live ordinary order can still be assembled and settled after `DUR`.
- An active Big Mess is not discarded.
- Clan queue closure does not create a bow, shame or negative gossip; an already active imperfect clan order still follows normal rules.
- An active Mei rite is not erased; a pending/not-present hood visit follows the chosen cancellation rule.
- `endDay()` still runs normal rent/decrement/spoilage logic exactly once.
- An empty kitchen at closing goes directly to the night report.

Add `close` to `test/all.js`. Update `test/why.js` if any reason taxonomy changes.

## 1C. Add structured order audits without changing the score formula

The current score uses edit distance and extra-item penalties in `serve()` (`2-sim.js:417` onward). Keep that formula unchanged in this phase. Add a parallel, human-readable **audit**, not a second scoring algorithm.

Create an internal helper along the lines of:

```js
function auditOrder(t) { /* structured facts used by UI and tests */ }
```

It should return data, not prose only, for example:

```js
{
  faults: [
    { kind:'layer', at:2, expected:'cheese', got:'onion' },
    { kind:'doneness', at:0, expected:2, got:3 },
    { kind:'ice', expected:true, got:false }
  ],
  missingTop: false,
  clanPriority: false
}
```

### Audit requirements

- Compare corresponding burger layers and report the first mismatch plus any other concise mismatch count; avoid flooding the UI with one message per layer.
- Distinguish missing, extra and wrong layers where the existing `lay`/`ord` arrays allow it. Do not pretend the Levenshtein score itself identifies a unique cause.
- Report incorrect patty doneness separately from the ingredient mismatch. A same-ingredient order can currently compare equal while its doneness is wrong.
- Missing top bun should be distinguishable from a wrong layer.
- Fries: missing scoops, missing sauce, wrong sauce and excess sauce.
- Drink: missing/wrong drink, missing ice, unwanted ice, incomplete multi-drink round.
- Shake: wrong flavour combination and/or wrong thick/smooth state.
- Pie: missing.
- Priority: if `t.snub` was set, explain **which earlier clan order was supposed to finish first** if that identity is still available.
- Missing tray/fell-off-belt remains a separate explanation. Do not describe it as merely “wrong ingredients” when the ticket is incomplete because time ran out.

Use the existing `acc`, `off`, `dist`, `frOk`, `drOk`, `shOk` and related rules only where they match the fact being reported. Tests must ensure the audit does not mutate the tray or change `acc`, pay, tips, reputation, gossip or streaks.

## 1D. Show concise per-order results

Attach the computed result/audit to the tray and then to the customer's bag/result state. Settlement money must still arrive only when the current `settle()` path runs; the result UI must not settle money itself.

Use a small, non-interactive shared HTML overlay in `1.html` (recommended) rather than duplicating a new text layout in both canvas renderers. It must not replace the existing `#say` channel, because instructional and story messages already compete there.

### Success example

> **Perfect — 34 cr + 18 tip**  
> Fast +14 · Streak ×2.25

### Failure example

> **No payment**  
> Layer 3: expected cheese, got onion · Requested medium, served well done

Show only the first one or two faults, with “+2 more” if necessary. Keep all details available in the bag/result object for tests and potentially a later expandable report.

### Presentation rules

- Use positive and failure styling, but retain text labels; never rely on colour alone.
- `role="status"`; do not steal focus.
- No forced pause and no extra confirmation tap.
- Duration should be readable on a phone, approximately 3–4 seconds, but do not stack timers that let later messages instantly erase an earlier result. A small two-item queue or replacement policy with priority must be deterministic.
- Reduced motion uses an instantaneous/static presentation.
- Result display must not block ticket reading, drag/drop or the bin row.
- If troubleshooting reveals that pickup-time feedback is too late for a no-payment/abandoned bag, show failure facts at `serve()` and money at `pickup()` consistently. Do not award cash twice.

### Tests — new `test/result.js`

Use synthetic trays for exact cases rather than hoping random customers generate them:

- Exact perfect order, fast and not fast.
- Wrong layer, missing top, wrong doneness.
- Wrong drink and incorrect ice.
- Wrong shake flavour and thickness.
- Missing fries sauce and missing pie.
- Big Mess reward and streak labels.
- Friend/collar/clan variants if their payment text differs.
- No duplicate money or reputation effects after rendering, repeated UI calls and pickup.
- Reduced motion and narrow phone layout; both looks display the same facts.
- Empty trays do not produce a bogus reward or obscure a real one.

Add `result` to `test/all.js`.

## 1E. Make the night report useful for menu decisions

`D.by` currently counts ordinary menu orders but is not displayed. Replace or augment that raw count with a clear per-burger stats structure initialized in `openDay()` from the current menu:

```js
D.items = S.menu.map(() => ({ ordered:0, served:0, perfect:0 }));
```

Update it exactly once per ordinary menu order/serve. Keep custom orders, Big Mess, Mei and the hooded treat out of ordinary menu rows; show Big Mess separately if desired.

### Required night rows

For each menu burger:

- ordered;
- served;
- perfect rate;
- current listed price;
- ingredient cost from `made(b)`;
- **listed unit margin** (`price - ingredient cost`), explicitly labelled as not actual realized profit.

Do not fabricate exact per-burger profit by dividing tips or extras arbitrarily. The existing total sales/tips/expenses report remains the authoritative financial total. A later phase can add a fully tested revenue allocator if it is needed.

Order rows by most orders first. If fewer than four were ordered, avoid declaring it definitively “bad”; label evidence as a small sample.

### One recommendation, not a wall of advice

Retain the existing largest-walkout-reason tip. Add at most one menu-focused sentence based on available data, for example:

> The Regular: 7 served, 6 perfect. Garden Variety: 2 ordered — consider resting it or making one targeted change.

No AI/text generation, network request or complicated recommendation engine.

### Tests

Extend `test/result.js` or create `test/report.js`:

- Several orders, including custom/Big Mess, are counted in the right rows.
- Served and perfect totals match the order outcomes.
- Deleting/changing a menu item next morning cannot mutate last night's record.
- Empty menu rows and zero orders do not divide by zero or display `NaN`.
- Report item revenue wording clearly distinguishes listed margin from actual net.
- Old saves without `D.items` still reach a valid night screen via normal day initialization.

## 1F. Clan onboarding and Easy-going cascade protection

Keep the clan strict and keep the theatre. Change the way its priority rule is taught and how Easy going handles collateral damage.

### Before the first possible priority violation

Add a persistent, migration-safe flag such as `S.clanLesson`. On the first ordinary clan ticket of a new save:

- Clearly announce that **an earlier clan ticket must finish before any non-clan ticket**.
- Keep the existing red “Clan first” label.
- While an older unfinished clan ticket exists, non-clan tickets receive a visible warning such as **“Finish the clan first”** in the existing ticket-modifier slot or an equally legible shared overlay.
- The warning must be visible before the non-clan order can fly. Do not add a second confirmation tap or introduce an irreversible blocking rule in this phase.
- Deduplicate the spoken/message warning so it does not overwrite useful feedback every frame.

Keep all actual priority and payment rules otherwise unchanged.

### One shortened first lesson

For the first ordinary sister's imperfect order on a save, when not collared:

- preserve the ordinary payment, reputation, streak and gossip consequences;
- replace the full cinematic/bow with a short, non-blocking explanation and `S.shame = 1`;
- mark the lesson consumed so subsequent failures use the full existing ceremony;
- Mei is never eligible for this shortened lesson.

This gives one recoverable mistake without making a flawed clan order profitable.

If JW prefers no mechanical mercy at all, the fallback is to keep full punishment but retain the improved warning and Easy-going protection; **do not silently decide this after implementation has begun**. The recommended default above is the one to prototype first.

### Easy going during the bow

While `S.easy && D.bow > 0`, freeze the customer/belt simulation in the same spirit as other full-show interruptions:

- no tray movement;
- no customer patience loss;
- no new arrivals;
- no grill/fryer/oven/mixer progression or burning;
- continue only the bow timer, permitted reduced/static drawing and message timer needed for presentation.

Normal mode retains the current moving-belt bow. Pointer input remains unavailable for the bow as now. On resume, no accumulated `dt` burst may advance the simulation.

### Tests — new `test/clan.js` or extension of existing clan tests

Cover:

- First clan ticket teaches the rule before a non-clan can violate it.
- Warning disappears after the earlier clan order resolves.
- First ordinary sister fault uses one shortened lesson; second uses the full ceremony.
- Mei and collared run never get shortened mercy.
- No duplicate punishment from the same tray.
- Easy-going bow freezes belt, patience and all appliance clocks for exactly its duration; normal mode is unchanged.
- Old saves missing `S.clanLesson` behave safely (existing games should not receive a misleading “first ever” tutorial repeatedly; recommended default for a begun pre-feature save is `true` only if `S.mei` or clan progress already exists, otherwise allow the lesson once).

## 1G. Phase 1 verification and balance gate

Run targeted tests first, then:

```sh
npm test
node test/bot.js
LOAD=1 node test/bot.js
ST=1 node test/bot.js
ST=2 node test/bot.js
node test/play2.js
node test/touch.js
node test/mig.js
```

`LOAD=1` covers the exactly-three-of-six loadouts. If runtime is excessive, run at least those loadouts interactively after first confirming `npm test`; do not drop it from the final balance check.

Record before/after, separately for each profile and venue:

- total day length and `closeTail`;
- active versus queued people at door close;
- burgers served and perfect percentage;
- full-queue, closed, wrong-order and belt-loss counts;
- final cash distribution and reputation;
- frequency/duration of clan punishments.

### Phase 1 review thresholds

These are review signals, not excuses to endlessly tune constants:

- No test failure or browser page error.
- Closing tail is substantially lower than baseline and contains no unreleased queue drain.
- No active ticket is unfairly deleted by closing.
- Average and quick players still earn clearly more than flustered players; no new bankruptcy spiral appears.
- If average/quick cash changes materially, include that in JW's review rather than compensating with hidden tip or price changes.
- A reader can identify why an imperfect test order failed from the result card alone.
- Touch layout at 390×844 and narrow 360×640 keeps tickets, result text and ingredient controls usable.

After JW approves:

1. Move relevant wish-list bullets into `docs/DESIGN.md` with measured results.
2. Update play-card text/screenshots and inspect the PDF pages.
3. Run the full checks once more.
4. Add player-language changelog, bump **minor** version, commit/tag only with JW's release approval.
5. Ask separately before deploying to Cloudflare Pages or pushing to GitHub.

---

# Phase 2 — Mise en Place

Do not start until Phase 1 has been played and its closing/economy effects accepted.

## 2A. Upgrade the order screen into a clearly labelled next-ticket preview

Current behaviour deliberately shows faces and extras, not burger layers, to avoid confusion with live tickets. Preserve that clarity while making anticipation useful:

- Label it **“NEXT · NOT ON BELT”**.
- Show the next customer's finalized burger stack plus extras when the order screen is installed.
- Previewing must not reserve stock or start a tray timer.
- If stock or a loadout condition makes the order impossible, show that fact instead of inventing a different recipe.

### Required simulation refactor

At present some ticket changes (`no X`, doubled layer, Ren's duplicated layer) and doneness are decided in `order()`. Move that composition into a deterministic helper/cached customer ticket used by both preview and actual admission:

- Generate each random choice once from the customer's existing random stream.
- Admission consumes the same cached request; it must not reroll it.
- Revalidate stock at admission using the existing fallback rules.
- Keep the Big Mess, custom requests, regular wishes, clan modifications and Mei rites exact.
- No new random calls from unrelated planning/UI code may consume `D.r` and change the whole day's customer sequence.

### Interaction tests

- Preview equals the actual released order on mouse and touch.
- A no/double modification does not reroll when the ticket reaches the belt.
- A sold-out preview follows the same fallback as current admission and clearly signals what happened.
- Screen switching/reinstalling gear does not duplicate stock deduction.
- The screen remains an optional 35 cr upgrade with an updated description.
- Next-ticket UI never looks like an interactable live tray.

Only continue to 2B if this preview visibly creates useful preparation without making the phone display confusing.

## 2B. Prototype one prep position — design gate first

A prep position is a significant interaction change, not a small UI addition. Before writing simulation code, JW should review a phone wireframe showing:

- where the prep burger sits in old skool and modern;
- how a bin drop targets prep instead of a live tray;
- how it transfers to a matching tray;
- how mistakes are peeled/discarded;
- how the first burger's existing onboarding hold interacts with it.

Recommended initial rules for the prototype:

- Exactly one prep burger; no separate fries/drink/pie/shake staging.
- Bottom bun and ordinary layers only. No top bun, middle bun or Big Mess.
- Stock is consumed when placed; discard gives no refund.
- Patties retain their existing doneness state.
- A live tray accepts the prep burger only if every staged layer is an exact prefix of its remaining ticket and all required doneness values match.
- Transfer is atomic, with no second stock charge; the tray's original `t0` and bonus timing remain unchanged.
- No second belt or additional station socket is required.
- Prep is allowed only with a free, visible screen position and must not shrink bins below existing touch sizes.

Balance questions to answer with bots and real play:

- Can players mass-produce a universally optimal base and erase menu variety?
- Does pre-stacking make fast bonuses too automatic?
- Does it reduce queue pressure enough to compensate for the clearer closing?
- Is issuing the transfer gesture slower or more error-prone than assembling normally on a phone?

If the prep slot cannot be made readable on a 360×640 phone, ship the next-ticket preview **without** a prep slot. Do not force the feature.

---

# Phase 3 — Docking Events

Build one complete event first, not an event framework full of half-finished modifiers.

## 3A. First event: “Ore freighter, last seating”

Use existing Haulers, the existing “Ore freighter in dock” crowd fiction and an existing suitable ship. No new species or station.

### Player experience

1. Morning Menu tab announces the event, approximate arrival time and useful preparation: a compact Hauler group will want meaty food.
2. Before the group, a freighter visibly approaches in old skool and modern. Reduced-motion users receive the static scene/message without moving traffic.
3. A small scheduled group arrives close together during the lunch segment, replacing selected ordinary arrivals rather than being silently added on top of an already saturated queue.
4. The night report states how many of the group were served perfectly. Normal sale/tip rules remain the main reward.

### Implementation constraints

- Select and schedule the event independently of `D.r`, using a named seed derivation so UI or event changes do not scramble every unrelated customer result.
- Reuse `spawn()` with an explicit forced-kind/scheduling path; do not copy and paste customer logic.
- Do not exceed the existing queue system's ability to function. The event replaces a chosen number of ordinary spawn opportunities and has a fallback when the queue is full.
- Forecast and stocking include these known guests.
- Easy going uses a smaller spread or fewer simultaneous guests, not a hidden immunity.
- Event presentation never blocks input beyond the existing story ceremonies.
- Ambient ships remain scenery; only the one explicitly marked event ship knows about gameplay. Preserve the `3b-ships.js` separation where practical.

### Acceptance tests

- Same seed produces same event time/group, regardless of which Menu tab was opened.
- Group kind and timing are correct; no duplicate spawns on redraw or reload of morning.
- The group replaces rather than adds the intended ordinary arrivals.
- Forecast count includes the group.
- Queue-full fallback and closing rules work without obscure extra reputation loss.
- Both looks, reduced motion, phone and no-order-screen play all present the warning.
- Bots demonstrate useful warning/preparation and no unavoidable collapse.

After this event is judged fun, consider clan pairs, a critic and a power dip as separate events. Do not add a random-disaster deck.

---

# Phase 4 — Another Season

This is a roadmap, not permission to build all progression systems at once.

## 4A. Sidegrade appliance paths

Keep current basic gear as accessible improvements. Prototype **one** appliance with two mutually exclusive calibrations before generalizing:

- high throughput / less forgiving;
- slower / more reliable.

Avoid making smart burners or another upgrade simply delete the whole core appliance challenge for skilled normal mode. Preserve the existing easy path. Do not inflate all prices merely because quick players earn thousands.

Run sidegrade comparisons with matched bots; a sidegrade that every profile chooses is not a meaningful choice.

## 4B. Visible renovation and rewards

Prefer spending goals that change the diner rather than pure currency sinks:

- staged diner renovation;
- clan gifts/decorations;
- appliance finishes;
- framed season results and recipe/regular collection.

Rewards need old skool and modern treatment, reduced-motion support and no effect on collision/touch geometry unless explicitly designed as gameplay.

## 4C. Optional career, preserving free play

Do not remove the current ability to start at any venue with all three stations available.

Prototype an optional career wrapper:

- win a season to unlock the next career stop;
- carry one meaningful chosen reward: a discovered recipe, favour or appliance calibration;
- clearly label career versus unrestricted new game;
- no daily login grind, server account or irreversible loss of an existing save.

The exact carry-over ceiling needs a balance pass before implementation.

## 4D. Seeded daily challenge

A cheaper replayability experiment to consider before a career:

- fixed starting save and named seed for the day;
- same venue, loadout availability and starting menu for every attempt;
- local best score and shareable text result;
- multiple retries allowed;
- no central leaderboard or anti-cheat claims without a server.

Audit existing sources of nondeterminism first, including uses of `Math.random()` such as regular timing. A daily challenge needs all gameplay-affecting randomness seeded; visual randomness may remain separate.

---

# Explicitly deferred

Until the first three phases are validated, do not prioritize:

- additional ingredients/species solely to increase count;
- stinky tofu, Ember Glaze, ice-making, bun toaster or another full station;
- staff automation that removes the tactile core;
- gravity failure, breaker trips or other punishment modifiers;
- extra particle/model polish as a substitute for pacing improvements;
- a broad nerf to fast-service, streak or Big Mess rewards to solve late-run wealth.

These remain valid later ideas; they are simply not the best answer to the current problems.

# Definition of done for every implemented phase

- Rules are centralized in `2-sim.js`; presentation does not secretly alter simulation state.
- Fixed 60 Hz stepping remains deterministic under the same inputs and seeds.
- No external service, new dependency or save-version break unless explicitly approved.
- Old saves load and all existing migration tests pass.
- Mouse, touch and relevant keyboard paths are tested.
- 390×844 and 360×640 phone layouts are inspected; the wish-list note that real phones have not been tested remains honest.
- Both looks and reduced motion are visually reviewed where applicable.
- Simulated-player results are recorded and compared against the appropriate baseline, not just quoted selectively.
- `docs/DESIGN.md`, `docs/WISHLIST.md`, this plan's status and the play card accurately reflect what actually shipped.
- The release/version/commit/tag/deploy rules in `CLAUDE.md` are followed.

# Suggested handoff prompt for the implementing model

> Work in `/root/zero-g-grill`. Read `CLAUDE.md`, `docs/DESIGN.md`, `docs/IMPROVEMENT_PLAN.md`, the relevant source and tests before editing. Do not spawn subagents. Implement **Phase 1 — Clear Shift only**, in the order 1A through 1F. Preserve scoring except for the explicitly specified clan onboarding and Easy-going bow behaviour. Prototype/test each part, compare bots against the plan's baseline, and stop after Phase 1 with measured results for JW rather than starting Phase 2. Do not touch unrelated untracked `music/`; do not commit, tag, push or deploy without approval.
