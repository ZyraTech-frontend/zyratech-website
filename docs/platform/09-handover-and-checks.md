# 09 — Handover and checks

## 1. Run locally

**Backend** (`ServersideZyraTech`)
```bash
cp .env.example .env          # fill in values from the team vault, never commit
npm ci
npx prisma generate
npm run prisma:migrate:dev    # local/dev database only
npm run db:seed               # first admin from SEED_ADMIN_* (optional)
npm run dev                   # http://localhost:5000/api, health at /health
```
Or `docker-compose up` (see `docker-compose.yml`). The image listens on 8080.

**Frontend** (`ZyraTech-website`)
```bash
npm ci
echo "VITE_API_BASE_URL=http://localhost:5000/api" > .env.local
npm run dev                   # http://localhost:5173, admin at /admin/login
npm run lint && npm run build # before every PR
```

## 2. Who owns what

| Thing | Where | Access held by |
| --- | --- | --- |
| Backend repo + Actions secrets | GitHub `ZyraTech-frontend/zyraSver` | CTO |
| Frontend repo | GitHub `ZyraTech-website` | CTO |
| API hosting | Azure student subscription, resource group `zyratech-rg` | CTO |
| Website hosting, DNS, SES | AWS (Amplify, Route 53, SES) | CTO |
| Database + storage | Supabase project (us-east-2) | CTO |
| Payments | Paystack dashboard; keys entered in Admin → Settings | CTO / CAO |

Secrets live only in Azure Configuration, the GitHub secrets, Supabase/Paystack/AWS consoles and the team vault. Never in git, docs or chat.

## 3. Definition of done (any change)

- [ ] Typecheck/lint and build pass; CI green
- [ ] Branch from `dev`, PR into `dev`; commit message in the `guides/workflow.md` §3 format; push note posted
- [ ] Nothing committed, pushed or merged to `production` / `main` without DIDY's written go (D-022)
- [ ] Endpoint added/changed → access rule set (`checkPermission` / `superAdminOnly`), frontend service updated, docs regenerated (§4)
- [ ] Schema changed → migration committed, data contract regenerated
- [ ] User-visible change → the FR row in `04` updated; new screen → added to `03` with the next W##/A## ID
- [ ] Screen shows data → all **five states** work (loading, empty, error, populated, offline) — `guides/five-states.md`
- [ ] Decision made → D-### row; open issue → Q-### or C-### row
- [ ] SmokeTest run after deploy; `STATUS.md` updated

## 4. Regenerate the generated parts

From `ZyraTech-website/docs/platform/tools`, with both repos side by side in the same parent folder:

```bash
python extract_routes.py ../../../../ServersideZyraTech backend_eps.json
python gen_docs.py backend_eps.json ../../../../ServersideZyraTech          # API-REFERENCE.md + 05 §4–§5
python build_postman.py backend_eps.json ../../../zyratech-postman-collection.json ../../../zyratech-postman-collection.json
cp ../../../zyratech-postman-collection.json ../../../../ServersideZyraTech/  # keep both repos the same
```
Then copy the whole `docs/platform` folder to `ServersideZyraTech/docs/platform` (D-013). Check the diff, then commit in both repos. `03-screens.md` is kept by hand: add a row per new route in `src/App.jsx`.
`backend_eps.json` is a working file and does not need to be committed.

## 5. Staging

See `guides/staging.md`: how staging is built, the safety rules, how to refresh it with production data, and free-plan limits.

## 6. Azure operations (short)

See `guides/azure-operations.md`: restart, logs, change a setting, roll back an image, renew the GHCR pull token, certificate.
