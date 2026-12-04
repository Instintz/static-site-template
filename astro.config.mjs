// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // Fully pre-rendered site: no server code runs in production.
  output: 'static',

  // Set to the production URL once it is known (Phase 4), e.g.
  // site: 'https://static-site-template.<account-subdomain>.workers.dev',

  security: {
    // Astro adds a Content-Security-Policy <meta> tag to every page, with a
    // hash for each script and style it emits. Anything not hashed and not
    // served from our own origin is blocked by the browser.
    // Directives that a <meta> tag cannot carry (frame-ancestors) are sent
    // as HTTP headers from public/_headers.
    csp: {
      algorithm: 'SHA-384',
      directives: [
        "default-src 'self'",
        "img-src 'self'",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
      ],
    },
  },
});
