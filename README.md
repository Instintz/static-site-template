# Static Site Template

A baseline for secure static websites: built with [Astro](https://astro.build), stored on GitHub, and served by Cloudflare Workers static assets.

## Requirements

- Node.js 26 (the version in `.node-version`; any Node manager that reads that file works)
- npm (comes with Node)

## Commands

| Command | What it does |
|---|---|
| `npm ci` | Install the exact dependency versions from `package-lock.json` |
| `npm run dev` | Start the development server with live reload |
| `npm run check` | Type check the project |
| `npm run build` | Build the site into `dist/` |
| `npm run preview` | Serve `dist/` locally the way Cloudflare does, including security headers (run `npm run build` first) |

## How a change reaches production

1. Create a branch and make the change.
2. Open a pull request. GitHub Actions runs the checks, and Cloudflare posts a preview URL.
3. Merge into `main`. Cloudflare builds the site and deploys it.

Direct pushes to `main` are blocked.

## Security practices

- **No third-party origins.** Scripts, styles, fonts and images are all served from the site itself.
- **Content Security Policy.** Astro adds a policy to each page with a hash for every script and style it emits (`astro.config.mjs`). The remaining security headers are in `public/_headers`.
- **No server code.** The Cloudflare Worker serves static files only (`wrangler.jsonc` has no `main` entry).
- **No deployment secrets.** Cloudflare pulls from GitHub through its GitHub App, so no Cloudflare API token exists.
- **Dependencies.** Exact versions are pinned, install scripts are disabled, and versions younger than 7 days are not installed (`.npmrc`). Dependabot proposes updates weekly.
- **CI.** The workflow has read-only permissions, uses no secrets, and pins actions to commit hashes.

### Scan results

| Scanner | Date | Result |
|---|---|---|
| [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory/analyze?host=static-site-template.payencuestas1720.workers.dev) | 2026-12-07 | A+ (score 145, 12 of 12 tests passed) |
| [securityheaders.com](https://securityheaders.com/?q=https%3A%2F%2Fstatic-site-template.payencuestas1720.workers.dev%2F&followRedirects=on&hide=on) | 2026-12-07 | A+ |

To report a vulnerability, see [SECURITY.md](SECURITY.md).

## Project layout

```
src/pages/      One file per page
src/layouts/    Shared page structure
src/styles/     Global styles
public/         Files copied as-is (favicon, robots.txt, _headers)
docs/           Lessons learned while building this template
```
