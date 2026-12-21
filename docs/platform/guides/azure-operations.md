# Guide — Azure operations (API)

Apps: `zyratech-api-v2` (production), `zyratech-api-staging` (staging, same plan; see `guides/staging.md`) · Resource group: `zyratech-rg` · Plan: `zyratechPlan` (B1 Linux, Austria East) · Subscription:
Azure for Students (KTU directory). Use the Azure Portal, or Cloud Shell (`az`).

| Task | How |
| --- | --- |
| Restart | Portal → App Service → **Restart**, or `az webapp restart -g zyratech-rg -n zyratech-api-v2` |
| Live logs | Portal → **Log stream**, or `az webapp log tail -g zyratech-rg -n zyratech-api-v2` |
| Change a setting | Portal → **Environment variables** → edit → Apply (the app restarts). Add new names to `.env.example` too |
| Which image runs | Portal → **Deployment Center**; tag = commit sha |
| Roll back | Re-run an older successful GitHub Actions deploy, or set the image to an older `:<sha>` in Deployment Center |
| GHCR pull token | Deployment Center → registry password = a GitHub token with `read:packages`. Renew it before it expires (C-005) |
| Custom domain / TLS | `api.zyratechhub.com`: Route 53 CNAME + `asuid.api` TXT. Managed certificate renews itself. If you rebind, use `az rest` (the `az webapp config ssl` CLI fails for managed certificates) |
| Scale | Plan → **Scale up**. B1 is enough for now; region quota limits other sizes |
| Cost | Subscription → Cost Management; set a budget alert (C-003) |

Never paste setting values in chat, tickets or docs.
