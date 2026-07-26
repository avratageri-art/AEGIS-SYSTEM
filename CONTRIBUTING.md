# Contributing

Thank you for improving AEGIS System.

## Development workflow

1. Open an issue for significant behavior or API changes.
2. Create a focused branch from `main`.
3. Run `npm ci` and copy `.env.example` to `.env`.
4. Keep secrets, personal data, and live investigation output out of commits and fixtures.
5. Run `npm run check` before opening a pull request.
6. Describe security, privacy, and compatibility effects in the pull request.

Changes should preserve existing behavior unless an issue documents the reason for changing it. Add a regression test for security-sensitive fixes.

## Commit and review guidance

- Use clear, imperative commit subjects.
- Keep generated output and dependency directories untracked.
- Update documentation and `CHANGELOG.md` for user-visible changes.
- Never weaken validation, authorization, rate limits, or secret handling to make a test pass.

By participating, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
