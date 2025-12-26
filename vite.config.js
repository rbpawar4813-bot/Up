import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        about: resolve('about.html'),
        contact: resolve('contact.html'),
        portfolio: resolve('portfolio.html'),
        services: resolve('services.html'),
        team: resolve('team.html'),
        teamCrm: resolve('team-crm.html'),
        teamDev: resolve('team-dev.html'),
        teamPm: resolve('team-pm.html'),
      },
    },
  },
});
