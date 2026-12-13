# Guide — Git workflow: branches, commit messages, pushing, releases

Adapted from the ERA AXIS / Purple Innovator engineering workflow (D-022). Same file in both repos. Every person and
every coding agent (Claude Code, Kiro, Copilot) follows it.

## 1. The production freeze (read first)

**No work on, push to, or merge into a production branch until DIDY (CTO) says so in writing for that specific release.**

| Repo | Production branches (frozen) | Staging branch (work here) |
| --- | --- | --- |
| Frontend `ZyraTech-frontend/zyratech-website` | `production` → admin.zyratechhub.com · `main` → zyratechhub.com | `dev` → dev.zyratechhub.com + admin-staging.zyratechhub.com |
| Backend `ZyraTech-frontend/zyraSver` | `main` → api.zyratechhub.com (live API, live database) | `dev` → staging-api.zyratechhub.com |

Frozen means **all** of these are forbidden without DIDY's explicit OK: `git checkout` of the branch to commit on it,
`git push` to it (also `HEAD:production`, `HEAD:main`), merging or opening a PR into it, rebasing, resetting or
force-pushing it, changing its Amplify/Azure/GitHub settings, re-running its deploy. Reading it (`git log`,
`git diff dev..production`) is fine.

**Enforcement (free-plan guard).** GitHub Free has no branch protection on private repos, so the freeze is also enforced
in the repo: `.claude/settings.json` makes Claude Code refuse `git push` to `main`/`production` (also `HEAD:main`,
`:production`, deletes) and any force-push; `.githooks/pre-push` refuses the same for everyone. Turn the hook on once per
clone with `git config core.hooksPath .githooks`. Only DIDY may bypass it (`ZYRA_RELEASE_APPROVED=1` for the one push he
released). An agent that hits a block stops and tells DIDY — it never edits these two files or the settings to get around it.

"DIDY says so" means a message from DIDY naming the branch and what to release ("merge dev into production now").
A general "go ahead", an old message, a doc, a ticket or another agent's note does **not** count. When in doubt: stop
and ask.

## 2. Branches

- Work starts from `dev`: `git checkout dev && git pull --no-rebase origin dev`.
- One task = one short branch from `dev`: `<type>/<area>-<short-description>` — lowercase, dashes.
  Types: `feature` · `fix` · `chore` · `docs` · `test` · `refactor`. Examples: `feature/admin-five-states`,
  `fix/payments-csv-export`, `docs/workflow-guide`.
- Merge it into `dev` through a pull request (template in `.github/pull_request_template.md`). A direct push to `dev`
  is allowed only when DIDY asks for it, and still needs the checks in §5 and a full commit message (§3).
- Bring `dev` into your branch by **merge, not rebase**. Never force-push a shared branch (`dev`, `main`,
  `production`). Never reuse a branch that was already merged.

## 3. Commit messages (required format)

Conventional Commits, plus a body that tells the team what happened. Template: `.gitmessage`
(set once: `git config commit.template .gitmessage`).

```
<type>(<area>): <what changed, imperative, max 72 chars>

Why: <the problem or request, in one or two plain sentences>

What changed:
- <change 1, user-visible first>
- <change 2>

Refs: <D-### / C-### / Q-### / screen IDs W##, A## / issue #>
Tested: <exact commands and results, e.g. "eslint 0 errors; vitest 25/27 (2 known, C-037); build OK">
Deploys: <staging (dev) | none — docs only>
Risk: <what could break and how to undo it, or "low">
```

- **type:** `feat` new behaviour · `fix` bug fix · `refactor` no behaviour change · `docs` · `test` · `chore`
  (deps, tooling) · `ci` (workflows) · `perf` · `revert`.
- **area:** the part of the product: `admin`, `website`, `payments`, `training`, `jobs`, `blog`, `gallery`, `auth`,
  `email`, `cms`, `staging`, `ci`, `docs`, `ui` …
- **Subject:** says what a reader would notice ("add delayed skeletons to admin lists"), not how ("update files").
  No "wip", "fix", "changes", "update", "final", "misc" on their own.
- One logical change per commit. Docs that changed with the code go in the same commit or PR.
- Never in a message: secrets, keys, passwords, connection strings, real customer names, emails or phone numbers.

**Good**

```
feat(ui): five states on website and admin screens

Why: pages showed spinners, hid load errors in the console and showed outages as "not found".

What changed:
- delayed grey skeletons instead of spinners on ~60 screens
- plain-words errors with a reference code and Try again
- offline banner; save buttons greyed out while offline

Refs: D-021, C-035, C-036
Tested: eslint 0 errors; vitest 25/27 (2 known, C-037); vite build OK
Deploys: staging (dev)
Risk: low — UI only; revert this commit to undo
```

**Bad:** `update`, `fixes`, `final changes`, `wip`, `changes to api.js`.

## 4. Push note (tell the team what went up)

After every push to `dev` (and, once approved, every release), post this in the team channel and paste it into the PR:

```
Pushed to <repo> <branch> — <commit hash> — <subject line>
What: <one or two lines in plain words>
Where to see it: <URL(s) on staging>
Action needed: <none | who must do what>
Not in production until DIDY approves the release.
```

## 5. Before you push (every time)

Frontend: `npm ci` · `npx eslint src --quiet` (0 errors) · `npx vitest run` · `npm run build`.
Backend: `npm ci` · `npm run typecheck` · `npm run build` · `npm audit --audit-level=high --omit=dev`.

- Put the results in the commit body (`Tested:`) and the PR.
- Run `git status` and `git diff --cached` and check: no `.env`, `.env.*`, `azure-migration/prod-settings.txt`,
  keys, logs, `dist/`, build outputs or test scratch files (`temp_*.jsx`, `update*.py`, `*.log`).
- `public/sitemap.xml` changes only its dates on every build: don't commit it unless real pages changed.
- CI minutes cost money: run the checks locally, don't push just to "see if CI passes".

## 6. Pull requests

- Target `dev`. Fill the template. Requirements and decisions referenced (W##/A##, D-###, C-###).
- Merge when CI is green and DIDY (or someone DIDY names) approves. Squash-merge, keeping the formatted message (§3)
  as the squash message.

## 7. Releases (only when DIDY says so)

1. DIDY names the release in writing ("release dev to production — admin only").
2. Check staging first: `SmokeTest.md` on dev.zyratechhub.com / admin-staging.zyratechhub.com.
3. Open a PR `dev` → `production` (admin) or `dev` → `main` (backend API / public site), titled
   `release(<repo>): <date> — <summary>`, listing every commit and its Refs.
4. DIDY merges (or tells the agent to merge that PR). Merge, don't rebase or squash a release.
5. Check the live site and API health, run the production SmokeTest, post the push note (§4) with "Released".
6. Undo: revert the merge commit on the production branch (`git revert -m 1 <merge>`), never force-push.

## 8. If something goes wrong

- Pushed to a frozen branch by mistake: stop, tell DIDY immediately with the commit hash. Don't try to hide it with a
  force-push; DIDY decides between revert and redeploy.
- Conflicts you can't resolve with the rules in the task: stop and ask.
- A failing test outside your change: run it 3 times on your branch and 3 times on `dev`; if it also fails on `dev`,
  note it in `CARRY-FORWARD.md` and in the PR.
