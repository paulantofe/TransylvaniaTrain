# TransylvaniaTrain Copilot Instructions

## Project context

TransylvaniaTrain is a university web application for train reservations. It is developed by a team of four second-year students: two frontend developers and two backend developers.

The project aims to:

- Build a robust train reservation system.
- Provide a user-friendly and appealing web UI.
- Help the team learn modern full-stack web development.
- Produce a polished GitHub project suitable for the team's CVs.

This is an educational project, not a fully professional production system. Follow modern and production-aware practices where practical, while keeping solutions understandable and appropriate for second-year students.

## Functional scope

The application should support:

- Users reserving train seats.
- Users accessing a QR code for their reservation.
- Administrators viewing occupied seats.
- Administrators adding, modifying, and deleting trains.
- Administrators scanning and validating a customer's QR reservation.

## Technology and hosting

- Frontend: React.
- Backend: Node.js.
- Database: PostgreSQL.
- Hosting: the backend server and PostgreSQL database run together on a real headless Arch Linux laptop.
- The repository is a monorepo with `frontend/` and `backend/` applications.
- Use TypeScript for application code and Prisma for backend database access.

## Development guidance

- Keep frontend and backend responsibilities clearly separated.
- Prefer straightforward, maintainable solutions that the whole student team can understand.
- Preserve a clean user experience for both reservation users and administrators.
- Treat the architecture, coding conventions, and validation workflow as evolving project decisions; define them collaboratively during planning sessions.
- Do not assume production-scale infrastructure or requirements unless explicitly requested.
- Keep procedural setup instructions in `docs/`; keep this file focused on stable project-wide guidance.
- Add concise responsibility comments to source files when introducing new scaffold or placeholder modules.
- Before submitting changes, run the relevant workspace type-check, build, formatting, and Prisma validation commands documented in `README.md`.
