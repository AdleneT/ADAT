import type { NextConfig } from 'next'

// Le CRM (public/app) et les démos (public/demos) sont des pages statiques servies telles quelles.
// Next ne sert pas index.html tout seul pour un dossier : on réécrit les URL de dossier.
const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Toujours revalider le CRM et les démos : sinon le navigateur peut garder une ancienne version en cache.
  async headers() {
    return ['/app', '/app/:path*', '/demos/:path*'].map(source => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'no-cache, must-revalidate' }],
    }))
  },
  async rewrites() {
    return [
      { source: '/app', destination: '/app/index.html' },
      { source: '/demos/:brand', destination: '/demos/:brand/index.html' },
    ]
  },
}

export default config
