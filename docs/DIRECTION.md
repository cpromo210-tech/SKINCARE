# Where Skincare is going (owner's direction, Dec 10, 2026)

Read this with `CLAUDE.md` and `HANDOFF.md`. Where an older note disagrees, this file wins.

## The goal
A skincare app anyone can use and pay for, not just the owner's routine. The current routine stays as the owner's profile; everyone else builds their own. Competition is not a reason to stop. Win on what rivals' bad reviews keep asking for: honest pricing, routines that follow the user's own cycle, and no fake skin scores.

## The pitch
A night-by-night planner for people on actives (tretinoin, adapalene, AHA, BHA, vitamin C, benzoyl peroxide, microneedling, minoxidil). It builds the week, skips clashes automatically, and says why in one plain line. No competitor checked plans the night this way.

## The interview (first run)
Short, plain, every answer editable later:
1. Skin type and main concerns.
2. Which actives they use, and how often.
3. Products they own. Add by name for now; label scan comes later.
4. AM and PM times, for reminders.
5. Budget, for restock suggestions.

The owner's routine comes out unchanged from his answers.

## Build order
1. Editable products and routine, with clash warnings and the first-run setup (starter prompt 2).
2. Manifest, service worker, photos to IndexedDB, and research on reminders (starter prompt 3).
3. Cycle templates: skin cycling, a tretinoin ramp-up, custom.
4. Photo comparison slider with a framing guide.
5. Ingredient label reading on the device, matched against our own rules table. No paid database needed.
6. Optional encrypted sync, then the App Store and Google Play.

## Rules for selling it
- No medical claims. Never "diagnose", "treat", "cures", "skin score" or "detect acne". Call it a routine planner and journal. Rx items get a "talk to your dermatologist" line. No dosing advice.
- Skin logs and photos are health data. Keep them on the device by default. Never send them to analytics or ads. Get a lawyer review before any sync.
- Never lock existing photos or logs behind a new paywall.
- Pricing idea from the research: free tracker, then Pro at $2.99 a month, $19.99 a year or $39.99 lifetime. Ask the owner before setting prices.

Research: owner's vault, `Projects/Software/App Research/Skincare.md`.
