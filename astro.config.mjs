import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://resymbian.github.io',
  base: '/resymbian-studio',
  build: {
    inlineStylesheets: 'auto'
  }
});
