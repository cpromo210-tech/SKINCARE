# How Skincare works (plain English)

For Nate. Updated whenever the way the app works changes.

Skincare is one web page, `index.html`, that runs on your iPhone as a Home Screen app. It works offline.

- **Where your data lives:** only on your phone, in the browser's storage under names that start with `skinv2`. Nothing is sent anywhere. The Backup screen saves a copy as a file.
- **How it goes live:** when `main` changes on GitHub, GitHub Pages publishes it at https://cpromo210-tech.github.io/SKINCARE/ within about a minute.
- **What each folder does:** `index.html` is the whole app. `tests/` checks it with a robot browser. `docs/` holds the plans (`DIRECTION.md` says where the app is going).

## How the AIs share this repo
- Three tools can work here: Claude Code, Codex and Antigravity (Gemini). Each one reads `AGENTS.md` first.
- `HANDOFF.md` is the baton. Its first line says whether someone is working (`STATUS: IN USE ...`) or not (`STATUS: FREE`). The newest note is on top and always says the exact next step.
- Each tool works on its own branch (`claude/...`, `codex/...`, `gemini/...`). `main` only changes when you say OK.
- Every saved version before a merge gets a tag like `v2026.12.14-short-name`. `v0-original` is where everything started.
