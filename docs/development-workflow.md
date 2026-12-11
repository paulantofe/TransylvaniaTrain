# Development workflow

## Local checks

Run these commands from the repository root:

```text
npm run typecheck
npm run lint
npm run build
npm run format:check
npm run db:validate
```

## Branches and pull requests

Use focused branches such as `feature/train-search` or `fix/seat-validation`. Keep pull requests small enough to review, describe how they were tested, and request review from the owner listed in `docs/team-assignments.md`.

Never commit credentials or local environment files. Use `backend/.env.example` as the template for local configuration.
