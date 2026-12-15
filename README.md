# TransylvaniaTrain

TransylvaniaTrain is a university train-reservation web application developed by a team of four second-year students. Users will be able to reserve seats and access reservation QR codes, while administrators will manage trains, view occupied seats, and validate customer QR reservations.

## Technology

- Frontend: React, Vite, and TypeScript
- Backend: Node.js, Express, and TypeScript
- Database: PostgreSQL accessed through Prisma
- Hosting target: a headless Arch Linux laptop running the backend and database together

## Repository layout

| Directory   | Purpose                                               |
| ----------- | ----------------------------------------------------- |
| `frontend/` | React web application and user interface              |
| `backend/`  | Express API, services, and Prisma schema              |
| `docs/`     | Architecture, setup, workflow, and team documentation |
| `.github/`  | Repository collaboration and Copilot guidance         |

## Quick start

1. Install Node.js 20 or newer and npm.
2. Clone the repository and run `npm install` from the repository root.
3. Copy `backend/.env.example` to `backend/.env`, then set `DATABASE_URL` and
   a random `AUTH_TOKEN_SECRET` of at least 32 characters.
4. Start both applications with `npm run dev`.
5. Open the frontend at `http://localhost:5173`.
6. Check the backend at `http://localhost:3000/health`.

Detailed instructions are in `docs/setup/`.

## Common commands

```text
npm run dev
npm run build
npm run typecheck
npm run lint
npm run format:check
npm run db:generate
npm run db:validate
```

## Project status

The backend now implements authentication, user and passenger management,
train and seat management, departures, seat reservations, QR generation, and
administrator QR validation. Route handlers remain responsible for HTTP input
and response handling, while business rules and Prisma access live in service
modules under `backend/src/services/`.
