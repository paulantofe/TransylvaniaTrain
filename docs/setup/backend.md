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
