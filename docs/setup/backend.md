# Backend setup

The backend uses Node.js, Express, TypeScript, and Prisma.

From the repository root:

```text
npm install
cp backend/.env.example backend/.env
npm run dev --workspace backend
```

On Windows PowerShell, use `Copy-Item backend/.env.example backend/.env` instead.

The API listens on `http://localhost:3000` by default. The health endpoint is `GET /health`.

Generate the Prisma client with `npm run db:generate`, then validate the schema with `npm run db:validate`.

## Development seed data

The repository includes deterministic fake data for local development. It creates trains, seats, departures, passengers, bookings, and reservations in the database configured by `backend/.env`.

Run it from the repository root:

```text
npm run db:seed
```

The seed command is intended for the development database only. It must not be run against production.

Inspect the seeded records with:

```text
cd backend
npx prisma studio
```
