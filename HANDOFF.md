Whose turn it is: run the turn command in AGENTS.md with `status`.

# HANDOFF (newest entry on top)

Each entry: date, tool, branch, what got done, what is half-done, exact next step, anything broken, commands to verify.

## 2026-12-16 Claude Code, branch claude/expo-rebuild: one folder, one branch, take turns
- Done: Nate wants Claude Code, Codex and Antigravity to take turns in this folder, like Sunrush. `AGENTS.md` now uses one shared turn command in place of the STATUS line and separate branches.
- No app code changed. Older notes below may still mention the STATUS line. Ignore that part.
- Exact next step: the same as in the entry below.

## 2026-12-16 Claude Code, branch claude/expo-rebuild (Expo rebuild, Phase 1 of 5)
- Done: Expo SDK 58 app in `mobile/` (TypeScript, Expo Router, routes in `mobile/src/app/`). Design tokens in `mobile/src/theme/tokens.ts` (Graphite colors; `dim` raised to #87837C to pass contrast). The app's rules moved to pure TypeScript in `mobile/src/lib/routine.ts` (cleanRoutine, migrateDone, schedule, skipWhy, build, dayScore, streak, clashes, addToOrder, starterProducts, daysLeft). Storage layer `storage.web.ts` (same `skinv2_*` localStorage keys) and `storage.ts` (AsyncStorage on phones). Placeholder home screen only. Web export uses `experiments.baseUrl: /SKINCARE` and `web.output: static`.
- This branch was cut from `editable-routine` (unshipped) plus latest `main`, because the rebuild needs the editable-routine features.
- Half-done: nothing inside Phase 1. Phases 2 to 5: components, screens at parity, import validation and photos, then swap the live link.
- Exact next step: Nate OKs Phase 2 (components: Button, Segmented, Pill, Card, Notice, Sheet, ListRow, TabBar with springs and 44px targets).
- Broken: nothing known. `npm audit` shows 3 moderate notices in Expo's build tools (minimatch); the suggested fix downgrades Expo, so leave it.
- Verify: `cd mobile && npm install && npm test && npm run typecheck && npm run export:web`. The old app still tests with `npm test` at the root.

## 2026-12-14 Claude Code, branch setup/multi-agent
- Done: shared setup so Claude Code, Codex and Gemini can each continue this app: AGENTS.md (rules for all three), CLAUDE.md and GEMINI.md pointers, this lock line, docs/HOW-IT-WORKS.md, docs/DECISIONS.md, docs/briefs/, wider .gitignore and .env.example (names only). The old CLAUDE.md app notes now live in AGENTS.md Part 1, unchanged.
- Half-done: the local pre-push hook that blocks pushes to `main` comes in the next setup step.
- Exact next step: Nate reviews this branch. Merge to `main` only on his OK, then tag it.
- Broken: nothing known.
- Verify: `npm install && npm test`

---

# Earlier notes (before the shared setup)

Read `CLAUDE.md` first.

### How it ships
- `index.html` on `main` is the live app. GitHub Pages serves it at https://cpromo210-tech.github.io/SKINCARE/ about a minute after a push.
- `.github/workflows/test.yml` runs the tests on every push and pull request.
- The last ship was the Graphite redesign on Nov 28, 2026 (commit "Redesign skincare app in graphite interface"). The older look is in git history.

### What it does today
Six tabs on the floating bar:
- **Week.** Today's AM or PM checklist; AM shows before 2pm. Steps come from a weekly schedule: retinoid nights, rest nights, and microneedling (stamp) and mask days. Progress sits inside the checklist card, with notices (like "no retinoid tonight, you stamped") under it.
- **Streak.** Days in a row with the routine done, and history.
- **Skin.** Log how your skin looks each day, then see the trend.
- **Shelf.** Every product in the routine, with slot (AM or PM), order and shelf life. A three-way switch sets owned, restock or wishlist, with where to buy.
- **Photos.** Progress photos by date.
- **Guide.** Why each step is there, and rules like "never tretinoin the same night you stamp".
- **Backup** (inside the app): save or restore a JSON file (`{app:'skincare',...}`). Saves fail loudly when storage is full.

### Data
- `S.done[date] = {am:[stepIndexes], pm:[...]}`.
- `S.skin[date] = 1..5`.
- `S.prod`: product states.
- `S.mask`: mask and stamp choices.
- `S.photos`: dated photos (JPEG data URLs).
- `skinv2_routine`: `{v:1, products:[{id,n,b,kind,days:{am,pm},life,lead,why,buy,rx,area,tag,start,sw,notes}], order:{am,pm}, legacy}`. Built by the first-run interview or loaded from a routine file. `nightType(day)`, `buildAM(day)` and `buildPM(day)` turn it into each day's steps, and `skipWhy()` skips clashing steps with a one-line reason. `clashes()` lists warnings for the Shelf schedule check.
- `skinv2_profile`: interview answers (skin type, concerns, AM and PM times, budget).

### Known gaps and risks
- The routine is hard-coded for one person. A new user cannot build their own routine, add products, or change the schedule. This is the biggest blocker to other people using it.
- No account and no sync. Clearing Safari data erases history. Backup is manual.
- Photos sit in localStorage, which caps at about 5 MB.
- No reminders or notifications. A web app on iOS can only push notifications once it is added to the Home Screen.
- No ingredient checker and no conflict warnings between products the user adds.

### Next steps
See `docs/PROMPTS.md` for the three starter prompts, and the vault note `Projects/Software/App Research/Skincare.md` for the market research, gap list and phased build plan.
