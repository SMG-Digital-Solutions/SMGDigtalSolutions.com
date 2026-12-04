// Writes dist/_headers with the site's Content-Security-Policy, after
// `astro build`. It lives here instead of netlify.toml for one reason:
// netlify.toml headers apply to every deploy context the same way, and
// deploy previews need one extra allowance that production must not have.
//
// On deploy previews and branch deploys, Netlify injects its review
// toolbar (the "Netlify Drawer"), an <iframe> from https://app.netlify.com
// pinned to the bottom of the screen. With `frame-src 'none'`, Chrome
// blocks it and draws a gray strip with a broken-page icon in its place,
// on top of everything (including the cookie banner's buttons). So
// previews allow exactly that one origin to be framed; production, where
// Netlify injects nothing, keeps `frame-src 'none'`.
//
// Netlify sets CONTEXT during its builds ("production", "deploy-preview",
// "branch-deploy", "dev"). A local `npm run build` has no CONTEXT and gets
// the production policy.
//
// The other security headers (HSTS, X-Frame-Options, ...) are unchanged
// and still live in ../netlify.toml.

import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const distDir = fileURLToPath(new URL('../dist/', import.meta.url));
if (!existsSync(distDir)) {
  // Fail the build loudly rather than deploy a site with no CSP.
  console.error(`write-headers: ${distDir} not found; run astro build first.`);
  process.exit(1);
}

const context = process.env.CONTEXT ?? 'local';
const allowNetlifyDrawer = context === 'deploy-preview' || context === 'branch-deploy';

// Scoped to the third parties this site actually loads: Google Analytics,
// the Meta Pixel, the Inter font from rsms.me, and the admin app's API
// (lead/chat form submissions). img-src stays permissive (https: + data:)
// because gallery/testimonial images come from the admin's Cloudinary
// account, whose exact URLs live in CMS data, not in this codebase.
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net",
  "style-src 'self' 'unsafe-inline' https://rsms.me",
  "font-src 'self' https://rsms.me data:",
  "img-src 'self' https: data:",
  'connect-src \'self\' https://smgdigitalsolutionsadmin.netlify.app https://www.google-analytics.com https://analytics.google.com https://www.googletagmanager.com',
  allowNetlifyDrawer ? 'frame-src https://app.netlify.com' : "frame-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
].join('; ');

writeFileSync(new URL('_headers', `file://${distDir}`), `/*\n  Content-Security-Policy: ${csp}\n`);
console.log(`write-headers: wrote dist/_headers for context "${context}" (Netlify Drawer ${allowNetlifyDrawer ? 'allowed' : 'blocked'}).`);
