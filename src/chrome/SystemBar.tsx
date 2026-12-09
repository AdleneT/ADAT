'use client'
import { useEffect, useState } from 'react'
import { useOS, osName } from '@/store/os'
import { CHAPTERS, pad2 } from '@/data/chapters'
import { scrollToChapter } from '@/engine/scroll'
import { click } from '@/engine/audio'

function Clock() {
  const [t, setT] = useState('--:--:--')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    const up = () => setT(f.format(new Date()))
    up()
    const id = window.setInterval(up, 1000)
    return () => window.clearInterval(id)
  }, [])
  return <time suppressHydrationWarning>{t}</time>
}

export function SystemBar({ onSpotlight }: { onSpotlight: () => void }) {
  const company = useOS((s) => s.company)
  const chapter = useOS((s) => s.chapter)
  const sound = useOS((s) => s.sound)
  const toggleSound = useOS((s) => s.toggleSound)
  const c = CHAPTERS[chapter] ?? CHAPTERS[0]!

  return (
    <header className="sysbar" role="banner">
      <div className="sysbar-l">
        <span className="sig-dot" aria-hidden="true" />
        <strong className="mono-caps">{osName(company)}</strong>
      </div>
      <div className="sysbar-c mono-caps" aria-live="polite">
        <span>{pad2(c.n)}/06</span>
        <span className="sep" aria-hidden="true" />
        <span>{c.name}</span>
      </div>
      <div className="sysbar-r mono-caps">
        <button type="button" className="sysbtn hide-sm" onClick={onSpotlight} aria-label="Ouvrir la recherche (Commande K)" data-cursor="link">
          ⌘K
        </button>
        <button
          type="button"
          className="sysbtn"
          aria-pressed={sound}
          onClick={() => {
            toggleSound()
            window.setTimeout(() => click(), 0)
          }}
          data-cursor="link"
        >
          Son {sound ? 'on' : 'off'}
        </button>
        <span className="hide-sm"><Clock /></span>
        <button
          type="button"
          className="sysbtn sysbtn-demo"
          onClick={() => {
            click()
            scrollToChapter('installer')
          }}
          data-cursor="link"
        >
          Démo
        </button>
      </div>
    </header>
  )
}
