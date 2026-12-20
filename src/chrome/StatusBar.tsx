'use client'
// Pied de page en barre d'état : nom de l'OS, modules installés, durée de session, raccourcis.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useOS, osName } from '@/store/os'
import { LEGAL_PAGES } from '@/data/legal'

export function StatusBar() {
  const company = useOS((s) => s.company)
  const modules = useOS((s) => s.modules)
  const [ready, setReady] = useState(false)
  const [up, setUp] = useState(0)
  useEffect(() => {
    setReady(true)
    const t0 = performance.now()
    const t = setInterval(() => setUp(Math.floor((performance.now() - t0) / 1000)), 1000)
    return () => clearInterval(t)
  }, [])
  const hh = String(Math.floor(up / 3600)).padStart(2, '0')
  const mm = String(Math.floor((up % 3600) / 60)).padStart(2, '0')
  const ss = String(up % 60).padStart(2, '0')

  return (
    <footer className="statusbar mono-caps" role="contentinfo">
      <span className="statusbar-os"><i className="sig-dot" aria-hidden="true" /> {ready ? osName(company) : 'ADAT OS'}</span>
      <span>{ready ? modules.length : 4} modules</span>
      <span aria-label="Durée de la session">Session {hh}:{mm}:{ss}</span>
      <span className="statusbar-sep" aria-hidden="true" />
      <span>ADAT · CRM sur mesure en marque blanche · hébergé en Europe</span>
      <a href="/app/" data-cursor="link">Version marque blanche</a>
      <a href="#installer" data-cursor="link">Contact</a>
      {LEGAL_PAGES.map((p) => <Link key={p.href} href={p.href} data-cursor="link">{p.label}</Link>)}
      <span className="statusbar-r">⌘K · 1 à 6 · sudo</span>
    </footer>
  )
}
