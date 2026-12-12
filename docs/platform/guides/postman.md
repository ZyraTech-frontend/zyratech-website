# Guide — Postman

1. Import `zyratech-postman-collection.json` (either repo; both are the same).
2. Import an environment from the backend repo: `zyratech-production.postman_environment.json` or `zyratech-local.postman_environment.json`.
   Fill `adminEmail` and `adminPassword` in **your own** Postman only (it is a secret field, so don't export it with the value).
3. Run `01 Auth → POST /auth/login`. The test script saves `accessToken` and `refreshToken`; every request then uses the bearer token.
4. Folders follow the API areas. Each request's description says who can call it and which handler runs.
5. Path variables (`:id`, `:reference`…) are under **Params → Path Variables**.
6. The collection is generated; don't edit it by hand. When routes change, regenerate it (`09-handover-and-checks.md` §4).
