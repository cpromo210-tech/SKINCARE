# Starter prompts for Claude Code: Skincare

Paste these one at a time into Claude Code on your laptop. Each one ends with you approving. Nothing ships until you say "ship".

Live link: https://cpromo210-tech.github.io/SKINCARE/

## 1. Get set up (no changes)
```
Clone cpromo210-tech/SKINCARE into ~/repos/SKINCARE (or git pull if it is already there). Read CLAUDE.md and HANDOFF.md all the way through. Run npm install and npm test and show me the result. Open index.html at 390x844 and screenshot all six tabs, and check the live link https://cpromo210-tech.github.io/SKINCARE/ matches main. Tell me in five lines what state the app is in and anything that looks broken. Do not change any files.
```

## 2. Let anyone build their own routine
```
Work on a branch. Today the routine is hard-coded to my products in CATALOG. Make it editable without breaking my data: 1) My current routine stays the default, and all skinv2 data keeps working. 2) A user can add a product (name, brand, AM or PM, which nights, order, shelf life), edit it, reorder it and remove it. 3) Simple safety rules warn about clashes, like a retinoid and an exfoliant on the same night, or a retinoid on a stamp night. Warnings only, no medical claims. 4) A short first-run setup for a new user with an empty routine. Add tests for each, run npm test, show me 390px screenshots, and do not ship until I say ship.
```

## 3. Make it app-like and remind me
```
Read the vault note Projects/Software/App Research/Skincare.md first. Work on a branch. 1) Add a web app manifest, a Home Screen icon and splash, and a service worker so it opens offline. 2) Move progress photos from localStorage to IndexedDB with a migration that keeps every photo. 3) Research, then tell me before building: can a Home Screen web app on iOS send a daily AM and PM reminder without a server, and what is the cheapest way if it needs one? Report the options with real prices from the providers' own sites. Build steps 1 and 2 with tests and screenshots. Do not ship until I say ship.
```

