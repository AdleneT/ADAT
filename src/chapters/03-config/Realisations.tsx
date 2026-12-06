'use client'
// Réalisations : un ruban qui défile sur les côtés (glisser, flèches, clavier, balayage sur mobile),
// une capture PNG par CRM livré à la charte de son client. Marques fictives.
import { useEffect, useRef, useState } from 'react'
import { REALISATIONS } from '@/data/realisations'
import { click } from '@/engine/audio'

const pad2 = (n: number) => String(n).padStart(2, '0')

export function Realisations() {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)

  const cards = () => Array.from(track.current?.querySelectorAll<HTMLElement>('.rl-card') ?? [])
  const go = (i: number) => {
    const el = track.current
    const c = cards()[Math.max(0, Math.min(c0(), i))]
    if (!el || !c) return
    click()
    el.scrollTo({ left: c.offsetLeft - el.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: 'smooth' })
  }
  const c0 = () => REALISATIONS.length - 1

  useEffect(() => {
    const el = track.current
    if (!el) return
    const onScroll = () => {
      const cs = cards()
      const pad = parseFloat(getComputedStyle(el).paddingLeft)
      let best = 0
      let d = Infinity
      cs.forEach((c, i) => {
        const dist = Math.abs(c.offsetLeft - el.offsetLeft - pad - el.scrollLeft)
        if (dist < d) { d = dist; best = i }
      })
      setIndex(best)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  // Glisser à la souris (le toucher utilise le défilement natif).
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !track.current) return
    drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false }
    track.current.classList.add('is-drag')
  }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || !track.current) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4) d.moved = true
    track.current.scrollLeft = d.left - dx
  }
  const onUp = () => {
    const el = track.current
    if (!drag.current || !el) return
    const moved = drag.current.moved
    drag.current = null
    el.classList.remove('is-drag')
    if (moved) go(index)
  }

  return (
    <div className="rl">
      <div className="rl-head">
        <div>
          <p className="mono-caps rl-k">Réalisations · marques fictives</p>
          <h3 className="rl-title">Chaque CRM à la charte de son client.</h3>
        </div>
        <div className="rl-ctrl">
          <span className="mono-caps rl-count" aria-live="polite">{pad2(index + 1)}/{pad2(REALISATIONS.length)}</span>
          <button type="button" className="rl-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Réalisation précédente" data-cursor="link">←</button>
          <button type="button" className="rl-btn" onClick={() => go(index + 1)} disabled={index === REALISATIONS.length - 1} aria-label="Réalisation suivante" data-cursor="link">→</button>
        </div>
      </div>
      <div
        ref={track}
        className="rl-track"
        tabIndex={0}
        role="region"
        aria-label="Exemples de CRM sur mesure"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
        data-cursor="drag"
      >
        {REALISATIONS.map((r, i) => (
          <figure key={r.id} className="rl-card" aria-label={`${r.brand}, ${r.sector}`}>
            <div className="rl-shot">
              <div className="rl-bar mono-caps" aria-hidden="true"><i /><i /><i /><span>{r.brand} · CRM</span></div>
              <img
                src={`/realisations/${r.id}.png`}
                width={1280}
                height={800}
                alt={`CRM ${r.brand} : bureau aux couleurs de la marque, ${r.line.toLowerCase()}`}
                loading={i < 2 ? 'eager' : 'lazy'}
                decoding="async"
                draggable={false}
              />
            </div>
            <figcaption className="rl-cap">
              <div>
                <b>{r.brand}</b>
                <span>{r.sector} · {r.line}</span>
              </div>
              <div className="rl-meta">
                <span className="rl-sw" role="img" aria-label={`Couleurs : ${r.palette.join(', ')}`}>
                  {r.palette.map((c) => <i key={c} style={{ background: c }} />)}
                </span>
                <span className="mono-caps">{r.type}</span>
                <a className="mono-caps rl-demo" href={`/demos/${r.id}/`} target="_blank" rel="noopener" onClick={(e) => drag.current?.moved && e.preventDefault()} data-cursor="link">Ouvrir la démo ↗</a>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
