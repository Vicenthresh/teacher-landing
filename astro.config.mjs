import { defineConfig } from 'astro/config';
import config from './src/data/config.json' with { type: 'json' };

export default defineConfig({
  // Placeholder until the real domain exists: edit src/data/config.json.
  site: config.url,

  build: {
    format: 'directory',
  },

  // Spanish is the default (`/`), English lives under `/en/`.
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
