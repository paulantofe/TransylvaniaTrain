# Contributing to TransylvaniaTrain

## Workflow

1. Create a focused branch from the default branch.
2. Make a small, understandable change.
3. Run the checks documented in the README.
4. Open a pull request with a clear description and screenshots for UI changes.
5. Request review from the teammate responsible for the affected area.

Do not commit `.env` files, credentials, generated secrets, or local database state.

## Ownership

Initial ownership is documented in `docs/team-assignments.md`. Ownership identifies the first reviewer and coordinator; it does not prevent other teammates from contributing.

## Code style

- Use TypeScript for application code.
- Prefer explicit types and small modules.
- Keep frontend and backend concerns separate.
- Use Prettier for formatting.
- Add comments only when they explain a file's responsibility or non-obvious behavior.
