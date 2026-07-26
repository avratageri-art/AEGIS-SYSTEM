# AEGIS System

AEGIS System is a browser-based OSINT workspace that turns public-source investigation results into an interactive relationship graph. It combines a React/Vite interface, an Express API, direct public-profile checks, and server-side Google Gemini analysis.

> Use AEGIS only for lawful, authorized research. Results can be incomplete or incorrect and must be independently verified.

## Features

- Four investigation views: relationship mapping, email/phone intelligence, username discovery, and search-query research
- Interactive force-directed graph with entity details and source links
- Markdown and PDF report export
- Server-side Gemini integration with Google Search grounding
- Request validation, rate limiting, security headers, and configurable cross-origin access
- Responsive cyber-themed interface

## Architecture

```text
Browser (React + Vite)
        |
        | HTTPS /api
        v
Express API
  |-- input validation and rate limits
  |-- public profile probes
  `-- Gemini API (server-only key)
        |
        v
Normalized OSINT graph -> browser visualization/export
```

The Gemini key is never compiled into the frontend. The browser sends investigation requests to `POST /api/investigate`, and only the server communicates with Google.

## Tech stack

- React 19, TypeScript, Vite, Tailwind CSS
- Express 4 and Node.js 20+
- Google Gen AI SDK
- react-force-graph-2d and jsPDF

## Quick start

Prerequisites: Node.js 20+ and a Gemini API key.

```bash
git clone https://github.com/avratageri-art/AEGIS-SYSTEM.git
cd AEGIS-SYSTEM
npm ci
cp .env.example .env
```

Set `GEMINI_API_KEY` in `.env`, then run:

```bash
npm run dev
```

Open `http://localhost:3000`. The Express development server mounts Vite middleware, so a separate frontend process is unnecessary.

## Configuration

| Variable | Required | Purpose |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Server-only Google Gemini credential |
| `NODE_ENV` | No | `development` or `production` |
| `PORT` | No | Express port; defaults to `3000` |
| `TRUST_PROXY` | No | Set `true` behind one trusted reverse proxy |
| `ALLOWED_ORIGINS` | For split hosting | Comma-separated browser origins allowed by CORS |
| `INTERNAL_API_URL` | No | Internal API URL; defaults to loopback and `PORT` |
| `VITE_API_BASE_URL` | For split hosting | Public API origin used by the browser |
| `VITE_BASE_PATH` | No | Frontend asset base path |
| `DISABLE_HMR` | No | Development-only Vite HMR switch |

Never use a `VITE_` prefix for secrets: Vite variables are public browser configuration.

## Commands

```bash
npm run dev       # development server
npm run lint      # TypeScript validation
npm test          # security regression tests
npm run build     # production frontend bundle
npm run check     # lint, test, and build
npm start         # production Express server
```

## Production deployment

Build the frontend and start the API:

```bash
npm ci
npm run check
NODE_ENV=production npm start
```

Deploy behind HTTPS, store `GEMINI_API_KEY` in the platform secret manager, and set `TRUST_PROXY=true` only when the application is behind exactly one trusted proxy.

For split hosting (for example, GitHub Pages plus a hosted API), set:

- `VITE_API_BASE_URL` during the frontend build
- `ALLOWED_ORIGINS` on the API to the exact frontend origin
- `GEMINI_API_KEY` only on the API host

The included Pages workflow builds the static frontend without a Gemini secret. A separately deployed API is still required.

## API

### `GET /api/health`

Returns `{ "status": "ok" }`.

### `POST /api/investigate`

```json
{
  "target": "example.com",
  "mode": "maltego",
  "details": {
    "name": "Optional name",
    "email": "optional@example.com",
    "phone": "+10000000000"
  }
}
```

Valid modes are `maltego`, `epieos`, `maigret`, and `googledorking`.

### `GET /api/maigret/:username`

Checks the supported public profile URLs for a validated username.

### `GET /api/epieos?email=&phone=&name=`

Returns input-derived email, phone, or identity nodes. It does not claim that an account, carrier, or location is verified without a configured data provider.

All API routes are rate-limited. Errors return a safe `{ "error": "..." }` response.

## Repository structure

```text
.github/           GitHub Actions and community templates
server/            Server-only Gemini integration
src/               React application
src/components/    Feature and UI components
src/services/      Browser API client
tests/             Security regression tests
server.ts          Express entry point
```

## Security and privacy

Do not submit targets you are not authorized to investigate. Search terms and target identifiers are sent to configured third-party services. Do not use this project to make high-impact decisions about people. Report vulnerabilities according to [SECURITY.md](SECURITY.md).

## Screenshots

Add reviewed screenshots to `docs/images/` before the first tagged release. Avoid screenshots containing personal data, live targets, or credentials.

## Roadmap

- Add documented email/phone intelligence providers
- Add authentication and persistent, auditable investigation records for multi-user deployments
- Add provider-level timeouts, concurrency limits, and structured telemetry
- Expand automated API and accessibility tests

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE). This permissive license supports reuse and contribution while retaining the copyright and warranty disclaimer.
