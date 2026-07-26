# Changelog

All notable changes will be documented here. This project follows Keep a Changelog and semantic versioning.

## [Unreleased]

### Security

- Moved Gemini API calls and credentials out of the browser bundle.
- Added API input validation, payload limits, rate limiting, security headers, controlled CORS, and safe error responses.
- Added regression tests that prevent frontend secret injection.

### Added

- CI verification and production dependency audit.
- Public repository documentation, community standards, issue templates, and pull request template.
- Health endpoint and fully documented environment configuration.

### Changed

- Made the clean script cross-platform.
- Updated GitHub Pages deployment to use reproducible installs and no build-time Gemini secret.
