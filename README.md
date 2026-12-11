# Crust Me

Baker’s percentage lab for bread lineages. Built as a **PWA** for iPhone and iPad, hosted at [crust.hogh.dev](https://crust.hogh.dev).

**Bread → Formula → Bake**

- Create a main bread (e.g. Skagenslapper)
- Edit formulas in baker’s percentages with live grams ↔ % and true hydration
- Fork experiments with a hypothesis; promote keepers
- Bake in flour-friendly mode, then grade and note what to try next
- Compare formulas side by side
- Install to Home Screen (standalone PWA)

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deploy (Coolify)

Static SPA build (`dist/`) with SPA routing. Coolify app: **Crust Me** → `https://crust.hogh.dev`.

Recipes and bake history are saved in the browser on the device (`localStorage` key `crust-me-data-v1`) — nothing is written to a server. Sample Skagenslapper data is seeded on first load.
