# Architecture

TransylvaniaTrain is organized as a single repository containing two applications:

- `frontend/` owns the browser UI and calls the backend API.
- `backend/` owns HTTP routes, application services, validation, and database access.
- PostgreSQL stores persistent data through Prisma.

The backend and PostgreSQL database are intended to run together on the headless Arch Linux host. The frontend may be developed locally and configured to call the hosted backend.

## Planned boundaries

HTTP routes should remain thin. Controllers translate requests and responses, services contain application decisions, and Prisma access should remain behind backend services or repositories. The detailed reservation, user, train, seat, and QR validation model is intentionally deferred until the architecture session.
