import { defineConfig } from '@playwright/test'

// Tests de bout en bout du CRM et des démos, servis par Next comme en production (mêmes en-têtes CSP).
// npm test lance le build puis le serveur ; si un serveur tourne déjà sur le port, il est réutilisé.
const PORT = 3123
export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${PORT}`, locale: 'fr-FR', timezoneId: 'Europe/Paris', viewport: { width: 1440, height: 900 }, trace: 'off' },
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/app`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
})
