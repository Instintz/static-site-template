# Project rules

Static website: Astro (static output) -> GitHub (public repo) -> Cloudflare Workers static assets. Security is the first priority.

## Security rules

- No third-party origins: no CDN scripts, hosted fonts, analytics or embeds. Adding one needs an explicit decision from the user and a CSP review.
- No secrets in the repository, ever. The repo is public. There is no Cloudflare API token by design; do not create one.
- No Worker code: `wrangler.jsonc` must stay assets-only (no `main`) unless the user decides otherwise.
- No inline event handlers (`onclick=` etc.) and no `is:inline` scripts; they bypass Astro's CSP hashing.
- Changes reach `main` only through pull requests. Never force-push, never bypass the ruleset.
- Keep `.npmrc` protections (`ignore-scripts`, `min-release-age`, `save-exact`). Do not override the release-age cooldown without asking the user.
- GitHub Actions: keep `permissions: contents: read`, pin actions to full commit hashes, never use `pull_request_target`.

## Accepted risks

- Plain `http://` is served without a redirect on the `workers.dev` address. Browsers are not affected: the `.dev` top-level domain is HSTS-preloaded, so they always use HTTPS. Only non-browser clients can use HTTP. Accepted by the user on 2026-12-07; to be closed with a custom domain ("Always Use HTTPS" + HSTS preload, which a non-`.dev` domain will need). Do not add a redirect Worker for it.

## Commands

- `npm run dev`, `npm run check`, `npm run build`, `npm run preview` (wrangler dev on port 8787, needs a build first).
- After changing headers or CSP: build, run `npm run preview`, and check with `curl -I http://127.0.0.1:8787/`.

## Windows shell notes

- Non-interactive shells see the system Node, which is too old for Astro. Activate fnm first:
  `fnm env --shell powershell | Out-String | Invoke-Expression; fnm use default`
- In PowerShell call `npm.cmd` / `npx.cmd`, and quote the separator (`'--'`) when passing arguments through npm.

## Learning loop

Record every mistake or surprise in `docs/lessons.md` (what happened, cause, what changed). If a lesson changes a practice, update this file or the CI workflow too.

Astro documentation: https://docs.astro.build
