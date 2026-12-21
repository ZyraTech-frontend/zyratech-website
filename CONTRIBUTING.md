# Contributing to Zyra Tech Hub — frontend

Thanks for helping build Zyra Tech Hub. This guide is the same in both repositories: the frontend
(`ZyraTech-frontend/zyratech-website` — public website + admin dashboard) and the backend (`ZyraTech-frontend/zyraSver` —
the API). Coding agents follow `AGENTS.md`; people follow this file. Both point to the same rules.

## Who can do what
| Action | Who |
| --- | --- |
| Branch from `dev`, open PRs into `dev` | all developers and agents |
| Merge into `dev` | DIDY, or someone DIDY names |
| **Anything on `production` / `main`** | **only DIDY, or on DIDY's written instruction for that release** |
| Workflows, `amplify.yml`, migrations, payments/security code, `DECISIONS.md` | changes reviewed by DIDY (CODEOWNERS) |

## Before you start
1. Read `docs/platform/STATUS.md`, then the docs for your task (`03-screens`, `04-functional-requirements`,
   `05-data-contract`, `06-auth-access`, `07-architecture`) and `docs/platform/guides/workflow.md`.
2. Unclear or contradictory requirement → don't guess; ask in the PR or issue and leave a `TODO(Q-###)`.
3. Set the commit template once: `git config commit.template .gitmessage`.

## Working
- `git checkout dev && git pull --no-rebase origin dev`, then `git checkout -b <type>/<area>-<short-description>`.
- Small commits in the required format (`workflow.md` §3). Merge `dev` into your branch at least daily.
- Every screen that shows data has the five states (`guides/five-states.md`).
- New library? Propose it first (why, size, maintenance, licence). Never add one silently.
- Docs change with the code, in the same PR. Future work → a row in `CARRY-FORWARD.md`.

## Before you push
- Run the checks in `AGENTS.md` §3 and put the results in the commit body and the PR.
- `git diff --cached`: no secrets, `.env`, `prod-settings.txt`, real personal data, logs or build output.

## Pull requests
- Target `dev`; fill the template; after merging, post the push note (`workflow.md` §4).
- Releases to production happen only when DIDY says so (`workflow.md` §7).

## Conduct
Be clear, kind and direct. Disagree with reasons. Credit others' work.
