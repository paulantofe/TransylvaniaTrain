# PostgreSQL on the Arch Linux host

The backend and PostgreSQL database run together on the headless Arch Linux laptop.

1. Install and enable PostgreSQL using the host's package manager and service manager.
2. Create a database and a dedicated local application user.
3. Set the resulting connection string in `backend/.env` as `DATABASE_URL`.
4. Run Prisma validation and migrations from the backend environment.
5. Restrict network exposure to the interfaces and ports required by the project.

Do not commit the real connection string. The repository contains only a safe example value.
