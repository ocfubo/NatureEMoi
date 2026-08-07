# Mon Voyage Japon

French-language B2B travel-agency platform (MVP V1) for creating and managing bespoke trips to Japan. Single Next.js 15 (App Router) app that serves both the UI and a REST API under `/api/...`, backed by PostgreSQL via Prisma. Sensitive health data (allergies, diet, pet vaccines) is encrypted at rest (AES-256-GCM) and gated behind consent.

Standard setup, scripts, and API endpoints are documented in `README.md` and `package.json`. Do not duplicate them here.

## Cursor Cloud specific instructions

### Services

- PostgreSQL (port 5432) — required datastore.
- Next.js dev server (port 3000) — the app + `/api` REST endpoints. Start with `npm run dev` (Turbopack). Lint: `npm run lint`. Unit test: `npm run test:unit` (pure function, no DB/server needed).

### Environment notes

- PostgreSQL is installed via the system package manager (not Docker) and preserved in the VM snapshot. `docker` is not available here, so ignore `docker compose up` in the README. If the DB is not running, start it with `sudo pg_ctlcluster 16 main start`. Connection role/db/password match `docker-compose.yml`: `voyage` / `voyage` / `voyage_japon` on `localhost:5432`.
- `.env` is gitignored and already created in the snapshot. It needs `DATABASE_URL` (pointing at the local Postgres above) and a valid `ENCRYPTION_KEY`. `ENCRYPTION_KEY` MUST be present — `src/lib/encryption.ts` throws without it, breaking the health/pet (`/api/voyages/:id/sante`) endpoints. A 64-char hex string is ideal (any string is SHA-256-derived to 32 bytes as a fallback).
- After schema changes, use `npx prisma migrate dev`; on a fresh DB use `npx prisma migrate deploy`. `prisma generate` runs automatically via the `postinstall` hook and inside `npm run build`.
- In "manuel" mode the trip name (`nomDossier`) is auto-generated as `<ClientLastName>-MVJ-<Year>`; there is no free-text trip-name field in that form.
