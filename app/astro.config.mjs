// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// Upgraded from Astro 5 to Astro 7 (Dec 2026) to clear security advisories.
// What changed in this file, and why:
// - Tailwind (v3) now runs through PostCSS (postcss.config.cjs, which already
//   existed) instead of the @astrojs/tailwind integration, which only
//   supports Astro 3-5. global.css already has the @tailwind directives,
//   which is what `applyBaseStyles: false` relied on, so output is the same.
// - @critters-rs/astro (critical-CSS inlining) removed: it only supports
//   Astro 4-5. `inlineStylesheets: 'auto'` below still inlines small
//   stylesheets into the page.
// - vite-plugin-compression2 removed: it wrote .gz/.br copies of each file,
//   but Netlify compresses responses itself and doesn't serve those copies.
// - Vite build overrides (`minify: 'esbuild'`, rollup `manualChunks`)
//   removed: Astro 7 uses Vite 8, which has its own default minifier and
//   chunking; the old options no longer apply the same way.
export default defineConfig({
  // Powers Astro.site, used for the canonical <link> in Layout.astro — a
  // static build has no request context to infer the real origin from
  // otherwise.
  site: 'https://smgdigitalsolutions.com',
  // Gallery screenshots uploaded in the admin live on Cloudinary. Allowing
  // that host lets <Image> download them at build time and serve resized
  // WebP copies from this site (used on the Websites page's Recent work).
  image: {
    domains: ['res.cloudinary.com'],
  },
  // Astro 7 changed the default to 'jsx', which drops whitespace between
  // inline elements (e.g. "<b>a</b> <i>b</i>" renders as "ab"). Keep the
  // Astro 5 behavior so no text on the site runs together.
  compressHTML: true,
  integrations: [
    react(),
    sitemap({
      // /subscribe/[slug] pages are personal "link in bio" share links
      // (see src/pages/subscribe/[slug].astro) — real, live pages, but not
      // content meant to be discovered via search/sitemap.
      filter: (page) => !page.includes('/subscribe/'),
    }),
  ],
  vite: {
    ssr: {
      noExternal: ['framer-motion'],
    },
  },
  build: {
    format: 'directory',
    inlineStylesheets: 'auto',
  },
  output: 'static',
});
