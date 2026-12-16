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

## Working in the cloud (saves laptop RAM)
Once a repo is on GitHub, these tools can work on it without running on the laptop. Use them only for repos with no personal or patient data.

**Claude Code on the web** (Claude Pro, Max, Ultra or Team plan)
1. Go to https://claude.ai/code and sign in.
2. Connect GitHub when it asks, and approve on GitHub's page.
3. For private repos, install the Claude GitHub App (https://github.com/apps/claude) and pick this repo. Another way: in a terminal run `gh auth login`, then `/web-setup` inside Claude Code.
4. It works on its own branch and pushes it. The "Create PR" button opens a pull request. Merging still needs your OK.

**Codex cloud** (ChatGPT Plus or higher)
1. In ChatGPT on the web or the desktop app, start a chat and choose Work in > Cloud.
2. Pick or make an environment for this repo, and connect GitHub when it asks. Environments live under Settings > Codex Cloud > Environments.
3. When it is done, it can commit or open a pull request. Claude Code reviews it before you merge.

The laptop push block does not reach the cloud. The rule in AGENTS.md (branches and pull requests only) still applies.
