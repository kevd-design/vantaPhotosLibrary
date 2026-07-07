# Vanta Image Library

The single source of truth for photography across every Vanta design system. Categories and
images live in Postgres; every downstream design system pulls the same manifest over HTTP, so
updating a photo or category here updates it everywhere.

- **Public API** — `GET /api/manifest` — read-only JSON feed for consumers (other design systems,
  build scripts, etc). Supports `?tier=A`, `?tier=B`, and `?category=<slug>` filters.
- **Admin UI** — `/admin` — password-gated dashboard to browse, filter, flag, add, edit and delete
  categories/images.

## Stack

- Next.js 16 (App Router, Turbopack)
- Postgres via Prisma ORM
- Password-gated admin (signed cookie session, `proxy.ts`)

## Local development

Requires Docker (for a local Postgres) and Node 20+.

```bash
cp .env.example .env        # then edit ADMIN_PASSWORD / SESSION_SECRET if you like
docker compose up -d        # starts Postgres on localhost:55432
npm install
npm run db:migrate          # creates tables
npm run db:seed             # loads the 152-image / 25-category VantaC manifest
npm run dev
```

Visit `http://localhost:3000` (or whatever port Next.js prints, if 3000 is taken) for the landing
page, `/admin` for the editing UI, and `/api/manifest` for the raw feed.

Generate a real `SESSION_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Deploying to Vercel

1. **Create a Neon Postgres database** — https://neon.tech (or use the Vercel Postgres/Neon
   integration directly from the Vercel dashboard: Project → Storage → Create Database → Neon).
   Copy the connection string (use the "pooled" connection string Neon provides for serverless).

2. **Push this repo to GitHub** and import it in Vercel as a new project.

3. **Set environment variables** in the Vercel project (Settings → Environment Variables):
   - `DATABASE_URL` — the Neon connection string
   - `ADMIN_PASSWORD` — a real password for the admin UI
   - `SESSION_SECRET` — a random 32+ byte hex string (generate as above)

4. **Run migrations against Neon** once, from your machine (or a one-off Vercel deploy hook):

   ```bash
   DATABASE_URL="<neon-connection-string>" npm run db:deploy
   DATABASE_URL="<neon-connection-string>" npm run db:seed   # first deploy only
   ```

5. Deploy. Vercel builds with `next build`; Prisma Client is generated automatically via the
   `postinstall` step that `prisma` adds to `node_modules/.bin`.

After that, any other project can fetch `https://<your-app>.vercel.app/api/manifest` as its image
source of truth.

## Data model

- **Category** — a service area (e.g. "Fences · Wood & privacy"). Has a `name` and a derived
  `slug` used in file paths.
- **Image** — one photo record ("slot") within a category: search term, tier (`A` verified Pexels
  / `B` to-source placeholder), Pexels ID + credit, and an optional flag (won't display / wrong
  subject / bad photo / duplicate) left by whoever reviews the library.

Renaming a category re-derives its slug — since consumers key off the slug in file paths, avoid
renaming categories after other design systems have started relying on a specific path.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run db:migrate` | Create/apply a new Prisma migration (dev) |
| `npm run db:deploy` | Apply existing migrations (prod) |
| `npm run db:seed` | Load the initial 152-image manifest |
| `npm run db:studio` | Open Prisma Studio to browse the DB |
