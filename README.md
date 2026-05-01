# In Touch — Test Task

Kanban board built with Next.js 16 (App Router), Prisma 6, and SQLite.

## Quick start (Docker)

```bash
git clone <repo-url>
cd in-touch
cp example.env .env
nano .env
docker compose up -d
```

Open [http://localhost:3000](http://localhost:3000).

### `.env` variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLite path relative to `prisma/`, e.g. `file:./dev.db` |
| `JWT_SECRET` | Cookie signing secret |
| `NEXT_PUBLIC_APP_URL` | Base URL of the app |
| `SEED_USERNAME` | Username created on first run (default: `user`) |
| `SEED_PASSWORD` | Password created on first run (default: `user`) |

On first start the app automatically seeds one user and three columns (**Backlog**, **В процессе**, **Сделано**) with three cards each.

## Local dev (without Docker)

```bash
cp example.env .env
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

## Useful commands

| Command | Description |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:push` | Apply schema to DB (no migrations) |
| `npm run db:seed` | Seed user, columns, and cards |
| `npm run db:studio` | Prisma Studio at http://localhost:5555 |

**Reset DB locally:**

```bash
rm prisma/dev.db && npm run db:push && npm run db:seed
```

**Reset DB in Docker:**

```bash
docker compose down -v && docker compose up -d
```

## Stack

- **Next.js** — App Router, Server Components, Server Actions
- **Prisma ORM** + **SQLite**
- **JWT** in HttpOnly cookie (`jose`), middleware-based auth
- **Drag-and-drop** via `@hello-pangea/dnd`
- **Tailwind CSS v4**
- **Zod** for Server Action input validation

See [NOTES.md](./NOTES.md) for architecture and implementation details.
