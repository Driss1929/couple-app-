# Idriss & Imane — Private Relationship Adventure

A private, mobile-first couple's web application built exclusively for **Idriss** and **Imane**. Features progressive chapter unlocking across **20 chapters** and **520 unique PG-safe questions** (in English, French, and Moroccan Darija), PostgreSQL Row-Level Security (RLS), deterministic compatibility scoring, daily questions, time-sealed secret letters, surprise challenges, a shared memory wall, bucket list, random date idea generator, and collectible achievements.

## Accounts & Privacy

- **Exclusive Accounts**: `idriss` (initial password `idriss`) and `imane` (initial password `imane`). Public registration is disabled.
- **Security & Privacy**:
  - Passwords hashed with Node `crypto.scryptSync` and random 16-byte salts.
  - Persistent `HttpOnly` cookie sessions stored as SHA-256 hashes in PostgreSQL (`sessions`).
  - PostgreSQL **Row-Level Security (`FORCE ROW LEVEL SECURITY`)** on `user_answers`, `predictions`, `daily_answers`, and `secret_letters` keyed off transaction-local `app.current_user_id`.
  - Partner responses remain sealed on the server and database until both partners finish the current chapter (or both answer the daily question, or a secret letter's unlock date arrives).
  - Direct URLs to locked chapters (`/chapter/N` or `#/chapter/N`) are blocked both in the UI router and on `/api/chapters/:chapterNumber`.

## Architecture

- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons, Recharts, Canvas Confetti.
- **Backend**: Express (`server.ts`) serving both Vite dev middleware (`NODE_ENV !== 'production'`) and `/api/*` endpoints, plus SSE live event updates (`/api/events/stream`).
- **Database**: Cloud SQL PostgreSQL managed with Drizzle ORM (`src/db/schema.ts`, `src/db/index.ts`, `src/db/rls.sql`, `src/db/seed.ts`).

## Environment Variables

Configured automatically in AI Studio / Cloud Run (see `.env.example` for template):
- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` (runtime database pool)
- `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` (schema migrations via `drizzle-kit`)
- `APP_URL`, `PORT` (default `3000`)

## Development & Verification

```bash
# Run unit tests (pure state machine, scoring, redaction, crypto, 520-question bank checks)
npx --yes tsx --test src/lib/journeyLogic.test.ts

# Start dev server (port 3000)
npm run dev

# Build for production
npm run build
npm start
```
