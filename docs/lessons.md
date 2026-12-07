# Lessons learned

One entry per mistake or surprise: what happened, why, and what we changed.

## 2026-12-04: The release-age cooldown delayed a security fix

- **What happened:** Right after the first install, `npm audit` reported a high-severity advisory in `ws` (GHSA-37g9-w4hg-h9qr), pulled in by `wrangler` 4.169.0 through `miniflare`. The fix is in `wrangler` 4.171.0, published one day earlier, which our 7-day `min-release-age` refuses to install.
- **Why:** A cooldown protects against freshly published malicious versions, but it delays fresh fixes in the same way.
- **Impact:** Low. The advisory is a denial of service against the local development server. `wrangler` is a development tool and nothing from it ships in the built site (`npm audit --omit=dev` is clean).
- **What we changed:** Nothing yet. The cooldown stays in force; `wrangler` gets updated once 4.171.0 is 7 days old (2026-12-10). Until then the audit step in CI fails. Open question for the template: should CI block on development-only advisories?

## 2026-12-07: Dependabot proposed an update that cannot install

- **What happened:** Minutes after the first push, Dependabot opened a pull request to move TypeScript from 6.0.3 to 7.0.2. Its CI run failed at `npm ci`.
- **Why:** `@astrojs/check` declares that it works only with TypeScript 5 or 6. Dependabot proposes each package on its own and does not check what other packages require.
- **What we changed:** Closed the pull request and added an `ignore` rule for TypeScript major versions in `.github/dependabot.yml`, with a note to remove it once `@astrojs/check` supports the next major. CI did its job: the broken update could not be merged.

## 2026-12-07: Plain HTTP is served, not redirected to HTTPS

- **What happened:** `http://static-site-template.payencuestas1720.workers.dev/` answers with status 200 and the full page. We expected a redirect to `https://`.
- **Why:** Redirecting HTTP to HTTPS ("Always Use HTTPS") is a setting of a domain managed in Cloudflare. A `workers.dev` address is not our domain, and an assets-only Worker has no code that could redirect.
- **Impact (corrected 2026-12-07):** Smaller than we first wrote. The whole `.dev` top-level domain is on the HSTS preload list built into browsers (confirmed at hstspreload.org and by the Mozilla Observatory scan), so browsers always use HTTPS for our address, even on the first visit. Only non-browser clients such as `curl` or scripts can still fetch the page over plain HTTP.
- **Lesson:** We judged the risk from a `curl` test alone. Check how browsers actually behave (preload list, scanner results) before rating a transport finding.
- **Decision (2026-12-07):** Accepted for the baseline. It will be closed when the site moves to a custom domain, by turning on "Always Use HTTPS" and HSTS preload there. We chose not to add a redirect Worker, to keep the "no Worker code" rule.

## 2026-12-07: Preview addresses answer unknown pages differently

- **What happened:** On the preview addresses an unknown path returns status 404 with a bare "Not found" and none of our security headers. Production returns our own 404 page.
- **Why:** Not confirmed. `wrangler preview` is an open beta, and it appears not to apply `not_found_handling` from `wrangler.jsonc`.
- **Impact:** Previews only. Check again after the Wrangler update.
- **Also learned:** Cloudflare adds `X-Robots-Tag: noindex` to preview addresses by itself, so we do not need our own rule for that. Cloudflare did not comment the preview address on the pull request; it had to be read from the build log.

## 2026-12-07: The first Cloudflare preview build failed

- **What happened:** The first pull request built fine on Cloudflare, but the preview step (`npx wrangler preview`) failed with "Your Wrangler configuration is missing a `previews` block".
- **Why:** `wrangler preview` only runs when `wrangler.jsonc` contains a `previews` block, even an empty one. `preview_urls: true` alone is not enough. We could not test this locally, because the command needs a Cloudflare login.
- **Also learned:** The Cloudflare check on GitHub shows only pass or fail and a link. The build log is visible only in the Cloudflare dashboard.
- **What we changed:** Added `"previews": {}` to `wrangler.jsonc`.

## 2026-12-04: Cloudflare builds with a different npm than we use locally

- **What happened:** While preparing the Cloudflare setup we found that Workers Builds uses npm 10.9.2 by default, while the project was created with npm 12.2.3. npm 10 does not know the `min-release-age` setting in `.npmrc`.
- **Why:** On Cloudflare the npm version is independent of the Node version. Only the `packageManager` field in `package.json` changes it.
- **What we changed:** Added `"packageManager": "npm@12.2.3"` so local, CI and Cloudflare builds use the same npm.

## 2026-12-04: First push failed although SSH login worked

- **What happened:** `ssh -T git@github.com` succeeded, but `git push` failed with `Permission denied (publickey)`.
- **Why:** Git for Windows ships its own SSH client, which cannot talk to the Windows ssh-agent service where the passphrase-protected key is loaded. The terminal test used the Windows client; git used the bundled one.
- **What we changed:** Set `core.sshCommand` to `C:/Windows/System32/OpenSSH/ssh.exe` for this repository. Setting it globally avoids the problem in every repository.

## 2026-12-04: A failing audit hid the other CI results

- **What happened:** In the first CI run the audit step failed (see the cooldown entry below), and the type check and build steps were skipped, so we could not tell whether the project builds on Linux.
- **Why:** Steps run in order and stop at the first failure.
- **What we changed:** Moved the audit step to the end of the workflow.

## 2026-12-04: Non-interactive shells used the wrong Node version

- **What happened:** fnm was installed with Node 26 as default, but shells that do not load the PowerShell profile still ran the system Node (22.17.1), which is older than Astro's minimum (22.23.4).
- **Why:** fnm switches versions through the shell profile. Tools that start a shell without the profile never run it.
- **What we changed:** Added `.node-version` and `engine-strict=true` so a wrong Node version fails loudly at install time, and documented the fnm activation line in `CLAUDE.md`.

## 2026-12-04: Scaffolding surprises on Windows

- **What happened:** `npm create astro@latest -- <args>` failed in PowerShell with "Unknown cli flags". The Astro generator also refuses a folder that already contains files such as `.npmrc`.
- **Why:** PowerShell's `npm` wrapper drops the `--` separator, so npm tried to read the generator's flags itself.
- **What we changed:** Use `npm.cmd` with a quoted `'--'`, and scaffold into an empty temporary folder, then move the files.
