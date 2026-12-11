# Crust Me

Baker’s percentage lab for bread lineages. Built as a **PWA** for iPhone and iPad, hosted at [crust.hogh.dev](https://crust.hogh.dev).

**Bread → Formula → Bake**

- Create a main bread (e.g. Skagenslapper)
- Edit formulas in baker’s percentages with live grams ↔ % and true hydration
- Fork experiments with a hypothesis; promote keepers
- Bake in flour-friendly mode, then grade and note what to try next
- Upload crust and crumb photos per recipe
- Compare formulas side by side
- Install to Home Screen (standalone PWA)

Recipes, bakes, and photos are stored in **Postgres on Coolify**, so every device shares the same library. A shared password protects the app.

## Develop

```bash
npm install
env -u DATABASE_URL npm run dev
```

- Vite: http://127.0.0.1:5173 (proxies `/api` to the API)
- API: http://127.0.0.1:3000

Without `AUTH_PASSWORD` / `SESSION_SECRET`, local auth is open (simulated baker). Data uses PGlite in `.pglite/`.

With login locally:

```bash
AUTH_PASSWORD=secret SESSION_SECRET=dev-secret-min-32-chars npm run dev
```

## Build

```bash
npm run build
npm start
```

## Deploy (Coolify)

1. Postgres resource in the **Crust Me** project (already: `crust-me-db`).
2. App build pack: **Dockerfile**, port **3000**.
3. Environment:

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Coolify Postgres URI |
| `AUTH_PASSWORD` | yes | Shared baker password |
| `SESSION_SECRET` | yes | Long random string |
| `AUTH_DISPLAY_NAME` | no | Shown in the top bar |

4. Deploy. Startup runs `scripts/migrate.mjs`, then serves the SPA + API.
