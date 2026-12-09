'use client'
// 04 · NOYAU — la page passe au noir par une dissolution calculée dans le shader, le noyau apparaît,
// les modules choisis au chapitre 03 sont en orbite. Survol d'un module : sa fiche technique en mono.
// La caméra tourne au scroll. Niveau « static » (mouvement réduit) ou sans WebGL : section sombre classique.
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { useOS } from '@/store/os'
import { MODULES, moduleById } from '@/data/modules'
import { onProgress, progress } from '@/engine/progress'
import { prefersReducedMotion } from '@/engine/quality'
import { darknessOf } from './darkness'

const CoreScene = dynamic(() => import('./CoreScene'), { ssr: false })

export interface CoreProps {
  label: ReactNode
  title: ReactNode
  spec: { k: string; v: string }[]
  integrations: string[]
}

const COUNT = { high: 60000, mid: 30000, low: 12000, static: 0 } as const
const MOBILE_COUNT = 8000

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || ('gpu' in navigator))
  } catch {
    return false
  }
}

export function Core({ label, title, spec, integrations }: CoreProps) {
  const quality = useOS((s) => s.quality)
  const stored = useOS((s) => s.modules)
  const [mode, setMode] = useState<'ssr' | 'static' | 'desk' | 'mobile'>('ssr')
  const [active, setActive] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLElement | null)[]>([])
  const [running, setRunning] = useState(false)
  useEffect(() => {
    const el = stage.current
    if (!el) return
    // Le rendu 3D s'arrête quand la section est loin de l'écran.
    const io = new IntersectionObserver(([e]) => setRunning(!!e?.isIntersecting), { rootMargin: '200px' })
    io.observe(el)
    return () => io.disconnect()
  }, [mode])

  useEffect(() => {
    if (prefersReducedMotion() || !hasWebGL()) setMode('static')
    else setMode(window.matchMedia('(min-width: 861px)').matches ? 'desk' : 'mobile')
  }, [])

  const modules = (mode === 'ssr' ? MODULES.slice(0, 4).map((m) => m.id) : stored).map((id) => moduleById(id))
  const list = modules.length ? modules : [moduleById('contacts')]
  const cur = list[Math.min(active, list.length - 1)]!

  // Couleur du texte et fond : suivent l'obscurité de la scène (variable --q).
  useEffect(() => {
    if (mode !== 'desk' && mode !== 'mobile') return
    const st = stage.current
    if (!st) return
    const set = () => st.style.setProperty('--q', String(mode === 'mobile' ? 1 : darknessOf(progress['noyau'] ?? 0)))
    set()
    const off = onProgress((id) => id === 'noyau' && set())
    return off
  }, [mode])

  // Fait tourner la fiche active toute seule tant que personne ne survole.
  const hovering = useRef(false)
  useEffect(() => {
    if (mode !== 'desk' && mode !== 'mobile') return
    const t = setInterval(() => { if (!hovering.current) setActive((a) => (a + 1) % Math.max(1, list.length)) }, 3200)
    return () => clearInterval(t)
  }, [mode, list.length])

  useEffect(() => {
    const el = stage.current?.querySelector('.core-sheet')
    if (el && !prefersReducedMotion()) gsap.fromTo(el, { y: 6 }, { y: 0, duration: 0.3, ease: 'power2.out' })
  }, [active])

  const copy = (
    <div className="core-copy">
      {label}
      <h2 id="t-core" className="core-title">{title}</h2>
      <dl className="spec">
        {spec.map((s) => (
          <div key={s.k}><dt className="mono-caps">{s.k}</dt><dd>{s.v}</dd></div>
        ))}
      </dl>
      <div className="integrations">
        <p className="mono-caps">Se branche à vos outils</p>
        <ul>{integrations.map((i) => <li key={i} className="mono-caps">{i}</li>)}</ul>
      </div>
    </div>
  )

  if (mode === 'ssr' || mode === 'static') {
    return <div className="chap chap-core core-static">{copy}</div>
  }

  return (
    <div className={`core-track is-${mode}`}>
      <div ref={stage} className="core-stage">
        <div className="core-gl" aria-hidden="true">
          <CoreScene
            count={mode === 'mobile' ? MOBILE_COUNT : COUNT[quality]}
            modules={list.map((m) => ({ id: m.id, name: m.name }))}
            labels={labels}
            offset={mode === 'desk' ? 0.19 : 0}
            active={active}
            dark={mode === 'mobile'}
            running={running}
          />
          <div className="core-labels">
            {list.map((m, i) => (
              <button
                key={m.id}
                type="button"
                ref={(el) => { labels.current[i] = el }}
                className={`core-label mono-caps${i === active ? ' is-on' : ''}`}
                onPointerEnter={() => { hovering.current = true; setActive(i) }}
                onPointerLeave={() => { hovering.current = false }}
                onFocus={() => { hovering.current = true; setActive(i) }}
                onBlur={() => { hovering.current = false }}
                tabIndex={-1}
                data-cursor="gl"
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>
        {copy}
        <aside className="core-sheet mono" aria-live="polite">
          <p className="mono-caps"><span>{cur.code}</span><span>EN ORBITE</span></p>
          <b>{cur.name}</b>
          <ul>{cur.spec.map((s) => <li key={s}>{s}</li>)}</ul>
          <label className="core-pick mono-caps">
            <span className="sr-only">Fiche du module</span>
            <select value={Math.min(active, list.length - 1)} onChange={(e) => { hovering.current = true; setActive(Number(e.target.value)) }}>
              {list.map((m, i) => <option key={m.id} value={i}>{m.name}</option>)}
            </select>
          </label>
        </aside>
      </div>
    </div>
  )
}
