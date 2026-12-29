import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Every page is rebuilt on each publish, so the build time is an honest lastmod (ISO 8601, UTC).
const BUILT_AT = new Date().toISOString();

// Paused services only redirect, so they stay out of the sitemap (src/data/paused.ts).
const paused = JSON.parse(readFileSync(new URL('./src/data/paused-services.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: 'https://www.stacksolveruk.com',
  // One address per page: /about/, never /about (Amplify already redirects the bare form to it).
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap({
      // Exclude the private internal working document and the pages that only redirect: old section pages
      // (/services/<section>/) and old service addresses (/services/<section>/<service>/). Service pages and
      // the six area pages (src/data/areaPages.ts) stay in.
      filter: (page) =>
        !page.includes('/fox4ndstack') &&
        !paused.some((id) => page.includes(`/services/${id}`)) &&
        !/\/services\/[^/]+\/[^/]+\/?$/.test(page) &&
        !/\/services\/(cyber|ai|areas-ai|grc|iso-compliance|risk-resilience|ai-security|local-ai|erp|hr-support)\/?$/.test(page) &&
        !/\/(trust|method|industries)\/?$/.test(page) &&
        !/\/calendar\/category\/(tech|events|sport)\/?$/.test(page),
      serialize: (item) => ({ ...item, lastmod: BUILT_AT }),
    })
  ],
  vite: {
    plugins: [
      tailwindcss()
    ]
  }
});
