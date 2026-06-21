# Movie Search

A cinematic, dark-themed movie search web app powered by the OMDb API. Search any movie or series and browse detailed info including ratings, cast, plot, and box office data.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/movie-search run dev` — run the frontend (port 24186)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS, TanStack Query
- API: Express 5 (proxies OMDb API server-side)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas (used by server)
- `artifacts/movie-search/src/` — React frontend
  - `pages/home.tsx` — main search page
  - `components/movie-card.tsx` — movie result card
  - `components/movie-dialog.tsx` — movie detail modal
- `artifacts/api-server/src/routes/movies.ts` — OMDb proxy routes

## Architecture decisions

- The OMDb API key is kept server-side in the Express proxy (`OMDB_API_KEY` env var), never exposed to the browser.
- Uses a `"demo"` fallback key so the app works out of the box; replace it with your real key for full access.
- No database — this app is a pure API proxy + frontend.
- OpenAPI-first: the spec in `lib/api-spec/openapi.yaml` gates both server Zod validation and frontend React Query hooks via codegen.

## Product

- Search bar: search by title, filter by type (movie/series/episode)
- Responsive movie grid: poster, title, year, type badge
- Movie detail modal: full plot, cast, director, IMDb rating, runtime, awards, box office
- Mobile-first, dark cinematic theme

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- After changing `lib/api-spec/openapi.yaml`, always re-run codegen: `pnpm --filter @workspace/api-spec run codegen`
- The API server takes ~8–20s to build before it starts accepting requests (esbuild + node start).
- Set `OMDB_API_KEY` env var to your real OMDb API key (get one free at https://www.omdbapi.com/apikey.aspx). The `"demo"` fallback has very limited quota.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
