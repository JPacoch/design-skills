# Security policy

## Execution model

`design-skills` is a set of Markdown skills and optional Node.js 22+ helper scripts (`audit-color.mjs` and `audit-typography.mjs`):

- Helper scripts use only Node.js built-in modules (`node:fs`, `node:path`) and have zero third-party npm dependencies.
- Scripts run locally and read-only. They make no network requests, collect no telemetry and do not modify files.
- Repository validation (`scripts/validate-skills.mjs`) invokes `node --check` and the bundled helper scripts via `execFileSync` with fixed argument arrays (no shell interpolation).

## Reporting a vulnerability

If you find a security issue, unsafe command pattern or prompt-injection risk in any skill or script, report it privately via [GitHub Security Advisories](https://github.com/JPacoch/design-skills/security/advisories/new) or open an issue if it is low risk.
