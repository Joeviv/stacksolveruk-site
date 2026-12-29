import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Paused services only redirect, so they stay out of the sitemap (src/data/paused.ts).
const paused = JSON.parse(readFileSync(new URL('./src/data/paused-services.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: 'https://www.stacksolveruk.com',
  integrations: [
    react(),
    sitemap({
      // Exclude the private internal working document and the pages that only redirect: old section pages
      // (/services/<section>/) and old service addresses (/services/<section>/<service>/). Service pages stay in.
      filter: (page) =>
        !page.includes('/fox4ndstack') &&
        !paused.some((id) => page.includes(`/services/${id}`)) &&
        !/\/services\/[^/]+\/[^/]+\/?$/.test(page) &&
        !/\/services\/(cyber|ai|areas-ai|grc|iso-compliance|risk-resilience|ai-security|local-ai|erp|hr-support)\/?$/.test(page) &&
        !/\/(trust|method|industries)\/?$/.test(page) &&
        !/\/calendar\/category\/(tech|events|sport)\/?$/.test(page),
    })
  ],
  vite: {
    plugins: [
      tailwindcss()
    ]
  }
});
