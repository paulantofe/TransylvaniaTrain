# GitHub CLI and Copilot usage

Install the GitHub CLI (`gh`) from the official GitHub documentation, then authenticate:

```text
gh auth login
gh auth status
```

Useful repository commands include:

```text
gh repo view
gh pr create
gh pr list
gh issue list
```

Use Copilot to explain unfamiliar code, propose tests, and review focused changes. Always verify generated code, especially database queries, authentication, reservation rules, and QR validation. Do not paste credentials or private keys into prompts.

The repository's stable project guidance is in `.github/copilot-instructions.md`; procedural setup instructions belong in `docs/`.
