# Security Policy

## Supported versions

Security fixes are provided for the latest release on `main`.

## Reporting a vulnerability

Do not open a public issue for a suspected vulnerability. Use GitHub's private vulnerability reporting feature under **Security → Advisories → Report a vulnerability**.

Include the affected version, reproduction steps, impact, and any suggested mitigation. Do not include real API keys, personal data, or unauthorized target data. Maintainers should acknowledge a report within seven days and provide status updates as remediation progresses.

## Deployment responsibilities

- Keep `GEMINI_API_KEY` in a server-side secret manager.
- Terminate public traffic with HTTPS.
- Configure exact `ALLOWED_ORIGINS`; do not use a wildcard for public deployments.
- Add authentication and authorization before exposing the service to untrusted multi-user traffic.
- Apply provider budgets and monitoring to limit API cost abuse.
- Rotate any credential that has ever appeared in a public commit, even if it was later removed.
