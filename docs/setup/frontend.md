# Frontend setup

The frontend uses React, Vite, and TypeScript.

From the repository root:

```text
npm install
npm run dev --workspace frontend
```

Vite serves the frontend at `http://localhost:5173`. Build it with `npm run build --workspace frontend`.

The application entry point is `frontend/src/main.tsx`. Keep reusable UI in `components/`, page-level behavior in `pages/`, and API calls in `services/`.
