# Guide — adding or changing an endpoint

1. **Backend:** add the route in `src/modules/<area>/routes.ts`. Put literal paths (`/export/csv`) **before** `/:param` paths.
2. Protect it: `authMiddleware`, then `checkPermission('<key>')` (keys in `02-users-roles.md`) or `superAdminOnly`. A public
   form route gets `formSubmissionRateLimiter`.
3. Return the standard envelope (`05-data-contract.md` §1). Validate the input and send `VALIDATION_ERROR` with field details.
4. Emails are sent from the backend service, never from the frontend (D-008).
5. **Frontend:** add a function to the right `src/services/<area>Service.js`, using `api` from `services/api.js` (never a full
   URL). Pages call the service.
6. Regenerate the API reference and Postman (`09` §4); update the FR row in `04`.
7. After deploy, add a SmokeTest line if the endpoint is critical.
