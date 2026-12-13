## What
<!-- One or two plain sentences. -->

## Why
<!-- The problem or request. -->

## Requirements and decisions
Screens (W## / A##): · Decisions (D-###): · Carry-forward (C-###): · Questions (Q-###):

## How to test (on staging)
Branch:
```
<exact commands>
```
Steps (dev.zyratechhub.com / admin-staging.zyratechhub.com / staging-api):

## Local checks (before pushing)
<!-- Frontend: eslint · vitest · build. Backend: typecheck · build · npm audit. Paste the counts. -->

## Screenshots
<!-- Before / after for UI changes, phone and 1280 wide. Sample data only. -->

## Privacy check
Personal data touched? What, why, who can see it, how long it is kept.

## Checklist
- [ ] Targets `dev` (never `production` or `main` without DIDY's written OK)
- [ ] Commit messages follow `docs/platform/guides/workflow.md` §3
- [ ] Five states on any screen that shows data (`guides/five-states.md`)
- [ ] Server checks permissions; UI hides or disables with a reason
- [ ] Tests added or updated; docs and `STATUS.md` updated
- [ ] No secrets, `.env`, `prod-settings.txt`, real personal data, logs or build output
