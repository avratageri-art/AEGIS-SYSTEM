# Repository and Security Audit

Audit date: 2026-07-26

## Executive summary

The repository was audited for public-release risks across its 40 originally tracked files, current Git history, application code, configuration, dependencies, CI, documentation, and generated artifacts.

The most serious confirmed issue was architectural: `GEMINI_API_KEY` was injected by Vite into browser JavaScript. The key value was supplied by a GitHub secret rather than committed directly, but every visitor could recover it from the built asset. Gemini integration now runs server-side, and a regression test rejects reintroduction of browser key injection.

No credential-shaped values or private-key blocks were found in the working tree or the inspected Git patches. This is pattern-based evidence, not a guarantee; repository owners should still run GitHub secret scanning before making the repository public.

## Findings and disposition

| Severity | Finding | Status |
| --- | --- | --- |
| Critical | Gemini secret compiled into the public frontend bundle | Fixed |
| High | Expensive investigation endpoint lacked rate limiting | Fixed |
| High | Public endpoints lacked bounded input validation | Fixed |
| Medium | Raw server errors and provider details could reach callers | Fixed |
| Medium | Missing explicit security headers and payload limit | Fixed |
| Medium | Split frontend/API hosting had no controlled CORS policy | Fixed |
| Medium | Target identifiers were logged to browser/server consoles | Reduced; server target logging removed, browser error logging remains |
| Medium | No authentication or per-user authorization | Open; required before untrusted multi-user deployment |
| Medium | Epieos results included randomized simulated findings | Fixed; only input-derived nodes remain |
| Low | Duplicate root and `src/` UI component trees increase maintenance cost | Open; confirm consumers before removing |
| Low | Several packages appear unused (`d3`, `recharts`, `shadcn`, possibly `autoprefixer`) | Open; remove only after a successful clean dependency/build verification |
| Low | No Docker configuration exists to audit | Not applicable |
| Low | No database, upload flow, authentication system, or persistent logs exist | Not applicable |

## Security improvements

- Server-only lazy initialization of the Gemini client
- Validated target, mode, username, email, phone, and name inputs
- 32 KiB JSON body cap
- General and high-cost-route in-memory rate limits
- Safe JSON error responses with internal-only error detail
- Exact-origin CORS allowlist
- Content Security Policy, conditional HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and resource policy headers
- Disabled Express framework disclosure
- Denied dotfiles from static serving
- Environment documentation and expanded ignore rules
- CI production dependency audit and frontend-secret regression tests

## Dependency audit

The lockfile remains intact and CI uses `npm ci` for reproducibility. Automated `npm audit`, TypeScript, tests, and build checks were added to CI.

Local dependency verification could not run in the audit environment because the Node/npm executable was unavailable. Consequently, dependency removals and lockfile upgrades were intentionally not guessed. CI must pass before merge. Review the apparent unused packages listed above after restoring a Node 20 toolchain.

## Git and repository hygiene

- No real `.env` file is tracked.
- No build output, dependency tree, log, database, certificate, key, backup, IDE, or operating-system artifact is tracked.
- Pattern scans found no committed API-token or private-key value.
- The repository history was inspected for common credential signatures; none matched.
- If a credential is later found in history, rotate it first and use a coordinated history rewrite.

## Readiness scores

- GitHub readiness: **88/100**
- Production readiness: **68/100**

GitHub readiness is held below 100 until CI runs successfully, placeholder organization URLs are updated, and GitHub secret scanning is enabled. Production readiness is lower because anonymous users can invoke paid OSINT operations, rate limiting is process-local, results can be simulated or AI-generated, and there is no authentication, durable audit trail, provider budget control, or production observability.

## Required pre-publication checklist

- [x] Gemini credential removed from frontend builds
- [x] No credential-shaped value found in current files or inspected history
- [x] `.env` files, private keys, databases, logs, caches, and build output ignored
- [x] API inputs bounded and validated
- [x] Safe errors, security headers, controlled CORS, and rate limits added
- [x] CI, tests, contribution guide, security policy, code of conduct, changelog, license, and templates added
- [ ] Run `npm ci && npm run check && npm audit --omit=dev --audit-level=high` in a Node 20 environment
- [ ] Enable GitHub secret scanning, push protection, Dependabot alerts, and private vulnerability reporting
- [ ] Configure the API host's `ALLOWED_ORIGINS`, HTTPS, secret manager, and API budget alerts
- [ ] Add authentication and a shared rate-limit store before untrusted multi-user use
