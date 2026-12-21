import type { NextConfig } from 'next'
import { existsSync, readFileSync } from 'node:fs'

// Le CRM (public/app) et les démos (public/demos) sont des pages statiques générées par scripts/build-crm.mjs
// et scripts/build-demos.mjs. Next ne sert pas index.html tout seul pour un dossier : on réécrit les URL de dossier.

const dev = process.env.NODE_ENV !== 'production'

// Empreintes des scripts en ligne du CRM et des démos, calculées par build-demos.mjs.
const hashFile = '.generated/csp-hashes.json'
const pageHashes: Record<string, string[]> = existsSync(hashFile) ? JSON.parse(readFileSync(hashFile, 'utf8')) : {}

const csp = (directives: Record<string, string>) =>
  Object.entries(directives).map(([k, v]) => `${k} ${v}`).join('; ')

// CRM : aucun script hors des empreintes connues, donc un script injecté ne s'exécute pas.
// Les connexions restent ouvertes en https (Supabase, futur serveur, API « Chiffres en direct » choisie par le client).
const crmCsp = (hashes: string[]) =>
  csp({
    'default-src': "'self'",
    'script-src': ["'self'", ...hashes].join(' '),
    'style-src': "'self' 'unsafe-inline' https://fonts.googleapis.com",
    'font-src': "'self' data: https://fonts.gstatic.com",
    'img-src': "'self' data: blob: https:",
    'media-src': "'self' data: blob:",
    'connect-src': "'self' data: blob: https: wss:",
    'frame-src': "'self' blob: data:",
    'worker-src': "'self' blob:",
    'object-src': "'self' blob:",
    'manifest-src': "'self'",
    'base-uri': "'none'",
    'form-action': "'self'",
    'frame-ancestors': "'self'",
  })

// Site Next.js : Next injecte ses propres scripts en ligne, d'où 'unsafe-inline' (pas de nonce pour garder des pages statiques).
const siteCsp = csp({
  'default-src': "'self'",
  'script-src': `'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
  'style-src': "'self' 'unsafe-inline' https://api.fontshare.com",
  'font-src': "'self' data: https://api.fontshare.com https://cdn.fontshare.com",
  'img-src': "'self' data: blob:",
  'connect-src': `'self'${dev ? ' ws:' : ''}`,
  'frame-src': "'self'",
  'worker-src': "'self' blob:",
  'object-src': "'none'",
  'base-uri': "'self'",
  'form-action': "'self'",
  'frame-ancestors': "'none'",
})

const common = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
]

const noCache = { key: 'Cache-Control', value: 'no-cache, must-revalidate' }

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    const crmAll = [...new Set(Object.values(pageHashes).flat())]
    return [
      { source: '/:path*', headers: [...common, { key: 'Content-Security-Policy', value: siteCsp }] },
      // Service worker du CRM (hors ligne) : jamais en cache, portée racine, peut récupérer les polices.
      {
        source: '/adat-sw.js',
        headers: [
          noCache,
          { key: 'Service-Worker-Allowed', value: '/' },
          { key: 'Content-Security-Policy', value: "default-src 'self'; connect-src 'self' https:" },
        ],
      },
      // Le CRM et les démos remplacent la CSP du site ; toujours revalider pour ne jamais servir une version en cache.
      ...['/app', '/app/:path*', '/demos/:path*'].map(source => ({
        source,
        headers: [
          noCache,
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: crmCsp(crmAll) },
        ],
      })),
    ]
  },
  // Ancienne adresse de la démo avocats (Cahn Wilson renommée CABINET AL ASLI le 10 déc. 2026).
  async redirects() {
    return [
      { source: '/demos/cahn-wilson', destination: '/demos/cabinet-al-asli/', permanent: true },
      { source: '/demos/cahn-wilson/:path*', destination: '/demos/cabinet-al-asli/', permanent: true },
    ]
  },
  async rewrites() {
    return [
      { source: '/app', destination: '/app/index.html' },
      { source: '/demos/:brand', destination: '/demos/:brand/index.html' },
    ]
  },
}

export default config
