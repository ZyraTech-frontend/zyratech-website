---
inclusion: always
---
# Zyra Tech Hub — rules for Kiro

Follow `AGENTS.md` in the repository root and `docs/platform/guides/workflow.md`.

- **Production branches are frozen until DIDY says so:** frontend `production` and `main`, backend `main`. Never
  commit, push, merge, rebase or open a PR into them without DIDY's message naming the branch and release.
- Work from `dev` on a branch `<type>/<area>-<short-description>`; PR into `dev`.
- Commit messages: `type(area): subject` + Why / What changed / Refs / Tested / Deploys / Risk (`.gitmessage`).
- Run the checks in `AGENTS.md` §3 before pushing; never commit `.env`, `prod-settings.txt`, logs or `dist/`.
- After a push, report the push note from `workflow.md` §4.
