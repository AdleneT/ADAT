import type { Metadata, Viewport } from 'next'
import { Inter_Tight, JetBrains_Mono } from 'next/font/google'
import { cssVariables, color } from '@/design/tokens'
import './globals.css'

const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono', display: 'swap' })
// Repli de General Sans pendant son chargement (et si Fontshare est injoignable).
const fallback = Inter_Tight({ subsets: ['latin'], weight: ['500', '600'], variable: '--font-fallback-display', display: 'swap' })

const SITE = 'https://adat-black.vercel.app'

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: 'ADAT · CRM sur mesure premium, en marque blanche',
  description:
    'ADAT est un CRM sur mesure conçu comme un système d’exploitation : votre OS d’entreprise, à votre nom et à votre charte, avec les fonctions de votre métier. Demandez une démo.',
  keywords: ['CRM sur mesure', 'CRM marque blanche', 'CRM premium', 'CRM personnalisé', 'logiciel CRM PME', 'CRM ETI'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    siteName: 'ADAT',
    title: 'ADAT · votre entreprise mérite son propre système',
    description: 'Un CRM sur mesure en marque blanche, conçu comme un système d’exploitation.',
    url: SITE,
    images: [{ url: '/assets/amane-bureau.jpg', width: 2880, height: 1800, alt: 'Un bureau ADAT décliné pour une conciergerie' }],
  },
  twitter: { card: 'summary_large_image' },
  robots: { index: true, follow: true },
}

export const viewport: Viewport = { themeColor: color.paper, width: 'device-width', initialScale: 1 }

const offer = (name: string, price: string, desc: string) => ({
  '@type': 'Offer',
  name,
  price,
  priceCurrency: 'EUR',
  description: desc,
  priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'EUR', unitText: 'MON', valueAddedTaxIncluded: false },
})

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'ADAT', url: SITE, description: 'Éditeur d’ADAT, CRM sur mesure premium en marque blanche.' },
    { '@type': 'WebSite', '@id': `${SITE}/#site`, url: SITE, name: 'ADAT', inLanguage: 'fr-FR', publisher: { '@id': `${SITE}/#org` } },
    {
      '@type': 'SoftwareApplication',
      name: 'ADAT',
      applicationCategory: 'BusinessApplication',
      applicationSubCategory: 'CRM',
      operatingSystem: 'Navigateur web',
      inLanguage: 'fr-FR',
      offers: [
        offer('Signature', '390', 'Abonnement mensuel HT, après une mise en service de 6 900 € HT.'),
        offer('Prestige', '790', 'Abonnement mensuel HT, après une mise en service de 14 900 € HT.'),
        offer('Entreprise', '1490', 'À partir de, abonnement mensuel HT, après une mise en service dès 29 000 € HT.'),
      ],
    },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${mono.variable} ${fallback.variable}`}>
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="" />
        <link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap" />
        <style dangerouslySetInnerHTML={{ __html: cssVariables() }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  )
}
