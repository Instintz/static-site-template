# Lessons learned

One entry per mistake or surprise: what happened, why, and what we changed.

## 2026-12-04: The release-age cooldown delayed a security fix

- **What happened:** Right after the first install, `npm audit` reported a high-severity advisory in `ws` (GHSA-37g9-w4hg-h9qr), pulled in by `wrangler` 4.169.0 through `miniflare`. The fix is in `wrangler` 4.171.0, published one day earlier, which our 7-day `min-release-age` refuses to install.
- **Why:** A cooldown protects against freshly published malicious versions, but it delays fresh fixes in the same way.
- **Impact:** Low. The advisory is a denial of service against the local development server. `wrangler` is a development tool and nothing from it ships in the built site (`npm audit --omit=dev` is clean).
- **What we changed:** Nothing yet. The cooldown stays in force; `wrangler` gets updated once 4.171.0 is 7 days old (2026-12-10). Until then the audit step in CI fails. Open question for the template: should CI block on development-only advisories?

## 2026-12-04: Non-interactive shells used the wrong Node version

- **What happened:** fnm was installed with Node 26 as default, but shells that do not load the PowerShell profile still ran the system Node (22.17.1), which is older than Astro's minimum (22.23.4).
- **Why:** fnm switches versions through the shell profile. Tools that start a shell without the profile never run it.
- **What we changed:** Added `.node-version` and `engine-strict=true` so a wrong Node version fails loudly at install time, and documented the fnm activation line in `CLAUDE.md`.

## 2026-12-04: Scaffolding surprises on Windows

- **What happened:** `npm create astro@latest -- <args>` failed in PowerShell with "Unknown cli flags". The Astro generator also refuses a folder that already contains files such as `.npmrc`.
- **Why:** PowerShell's `npm` wrapper drops the `--` separator, so npm tried to read the generator's flags itself.
- **What we changed:** Use `npm.cmd` with a quoted `'--'`, and scaffold into an empty temporary folder, then move the files.
