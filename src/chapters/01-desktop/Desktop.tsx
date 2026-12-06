'use client'
// 01 · DESKTOP — un vrai bureau : 4 fenêtres déplaçables avec inertie, redimensionnables, focus et z-index,
// un dock, le titre monumental derrière en parallaxe. Au scroll, la caméra plonge dans la fenêtre Pipeline.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { useOS, osName } from '@/store/os'
import { sectorById, formatKpi, type Sector } from '@/data/sectors'
import { moduleById } from '@/data/modules'
import { onProgress, pointer, progress } from '@/engine/progress'
import { click, whoosh } from '@/engine/audio'
import { prefersReducedMotion } from '@/engine/quality'
import { Phone } from './Phone'

gsap.registerPlugin(Draggable, InertiaPlugin)

type WinId = 'pipeline' | 'agenda' | 'messages' | 'kpi'
interface Layout { l: number; t: number; w: number; h: number }

// Disposition de départ, en fraction de la scène.
const LAYOUT: Record<WinId, Layout> = {
  pipeline: { l: 0.38, t: 0.24, w: 0.44, h: 0.44 },
  agenda: { l: 0.76, t: 0.12, w: 0.2, h: 0.34 },
  messages: { l: 0.58, t: 0.6, w: 0.28, h: 0.28 },
  kpi: { l: 0.29, t: 0.68, w: 0.27, h: 0.2 },
}
const ORDER: WinId[] = ['kpi', 'messages', 'agenda', 'pipeline']
const TITLES: Record<WinId, string> = { pipeline: 'Pipeline', agenda: 'Agenda', messages: 'Messages', kpi: 'Indicateurs' }
const MIN = { w: 240, h: 160 }

const eur = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} €`
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export function PipelineBody({ s }: { s: Sector }) {
  return (
    <div className="dw-cols">
      {s.stages.map((st, i) => {
        const deals = s.deals.filter((d) => d.stage === i)
        return (
          <div key={st} className="dw-col">
            <p className="dw-col-h mono-caps">{st} <span>{eur(deals.reduce((a, d) => a + d.amount, 0))}</span></p>
            {deals.map((d) => (
              <article key={d.title} className={`dw-card${i === 3 ? ' is-won' : ''}`}>
                <b>{d.title}</b>
                <small>{d.client}</small>
                <span className="mono">{eur(d.amount)}</span>
              </article>
            ))}
          </div>
        )
      })}
    </div>
  )
}

export function AgendaBody({ s }: { s: Sector }) {
  const d = new Date()
  const day = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(d)
  return (
    <div className="dw-agenda">
      <p className="mono-caps">{day}</p>
      <ul>
        {s.agenda.map((a, i) => (
          <li key={a.time} className={i === 1 ? 'is-now' : ''}>
            <time className="mono">{a.time}</time>
            <span>{a.title}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function MessagesBody({ s }: { s: Sector }) {
  const msgs = s.deals.slice(0, 3).map((d, i) => ({
    ch: i === 1 ? 'E-mail' : 'WhatsApp',
    from: d.client,
    text: i === 0 ? `Bonjour, le devis pour « ${d.title} » nous convient. On signe comment ?` : i === 1 ? `Re : ${d.title}, pouvez-vous ajouter une option ?` : 'Merci, à demain pour le rendez-vous.',
    t: ['09:41', '08:12', 'hier'][i],
  }))
  return (
    <ul className="dw-msgs">
      {msgs.map((m) => (
        <li key={m.from}>
          <span className="mono-caps">{m.ch} · {m.t}</span>
          <b>{m.from}</b>
          <p>{m.text}</p>
        </li>
      ))}
    </ul>
  )
}

export function KpiBody({ s }: { s: Sector }) {
  const bars = [42, 55, 48, 63, 71, 66, 82]
  return (
    <div className="dw-kpi">
      {s.kpis.map((k) => (
        <div key={k.label}>
          <small className="mono-caps">{k.label}</small>
          <b>{formatKpi(k)}</b>
        </div>
      ))}
      <div className="dw-bars" aria-hidden="true">
        {bars.map((b, i) => <i key={i} style={{ height: `${b}%` }} className={i === bars.length - 1 ? 'is-last' : ''} />)}
      </div>
    </div>
  )
}

export function Desktop({ label, title, lead }: { label?: ReactNode; title: ReactNode; lead: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const dock = useRef<HTMLElement>(null)
  const wins = useRef<Partial<Record<WinId, HTMLElement>>>({})
  const [open, setOpen] = useState<Record<WinId, boolean>>({ pipeline: true, agenda: true, messages: true, kpi: true })
  const [focus, setFocus] = useState<WinId>('pipeline')
  const zs = useRef<Record<WinId, number>>({ kpi: 1, messages: 2, agenda: 3, pipeline: 4 })
  const [, force] = useState(0)
  const sectorId = useOS((s) => s.sector)
  const company = useOS((s) => s.company)
  const modules = useOS((s) => s.modules)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const s = sectorById(ready ? sectorId : 'generic')

  const bringToFront = (id: WinId) => {
    const top = Math.max(...Object.values(zs.current))
    if (zs.current[id] !== top) {
      zs.current[id] = top + 1
      force((n) => n + 1)
    }
    setFocus(id)
  }

  // Disposition, glisser avec inertie, redimensionnement.
  useLayoutEffect(() => {
    const st = stage.current
    if (!st) return
    const desk = window.matchMedia('(min-width: 861px)').matches
    if (!desk) return
    const reduced = prefersReducedMotion()
    const place = () => {
      const W = st.clientWidth
      const H = st.clientHeight
      ORDER.forEach((id) => {
        const el = wins.current[id]
        const L = LAYOUT[id]
        if (!el) return
        gsap.set(el, { left: L.l * W, top: L.t * H, width: Math.max(MIN.w, L.w * W), height: Math.max(MIN.h, L.h * H), x: 0, y: 0 })
      })
    }
    place()
    const drags = ORDER.flatMap((id) => {
      const el = wins.current[id]
      if (!el) return []
      const handle = el.querySelector<HTMLElement>('.dw-tb')
      const grip = el.querySelector<HTMLElement>('.dw-grip')
      const d = Draggable.create(el, {
        type: 'x,y',
        trigger: handle,
        bounds: st,
        inertia: !reduced,
        edgeResistance: 0.85,
        zIndexBoost: false,
        onPress: () => {
          bringToFront(id)
          click(0.6)
        },
        onDragStart: () => el.classList.add('is-dragging'),
        onRelease: () => el.classList.remove('is-dragging'),
      })[0]!
      let start = { w: 0, h: 0 }
      const r = grip
        ? Draggable.create(document.createElement('div'), {
            trigger: grip,
            type: 'x,y',
            onPress() {
              start = { w: el.offsetWidth, h: el.offsetHeight }
              bringToFront(id)
            },
            onDrag() {
              const maxW = st.clientWidth - (el.offsetLeft + (gsap.getProperty(el, 'x') as number))
              const maxH = st.clientHeight - (el.offsetTop + (gsap.getProperty(el, 'y') as number))
              gsap.set(el, { width: clamp(start.w + this.x, MIN.w, maxW), height: clamp(start.h + this.y, MIN.h, maxH) })
            },
          })[0]!
        : null
      return r ? [d, r] : [d]
    })
    const onResize = () => {
      place()
      drags.forEach((d) => d.update())
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      drags.forEach((d) => d.kill())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Parallaxe du titre au pointeur + plongée dans la fenêtre Pipeline au scroll.
  useEffect(() => {
    const st = stage.current
    const tt = titleRef.current
    if (!st || !tt) return
    const desk = window.matchMedia('(min-width: 861px)').matches
    if (!desk || prefersReducedMotion()) return
    let snap: { x: number; y: number; w: number; h: number; left: number; top: number } | null = null
    let diving = false
    const others: WinId[] = ['agenda', 'messages', 'kpi']

    // Rien à calculer quand la scène est hors de l'écran.
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting })
    io.observe(st)
    const render = () => {
      if (!visible) return
      const p = progress['desktop'] ?? 0
      const W = st.clientWidth
      const H = st.clientHeight
      // Titre : parallaxe au pointeur, recule pendant la plongée.
      const q = ease(clamp((p - 0.3) / 0.6))
      gsap.set(tt, { x: pointer.nx * -30, y: pointer.ny * -18 - p * 60, scale: 1 + q * 0.25, opacity: 1 - q })
      ORDER.forEach((id, i) => {
        const el = wins.current[id]
        if (!el || el.classList.contains('is-dragging')) return
        const depth = (i + 1) * 4
        el.style.setProperty('--px', `${pointer.nx * depth}px`)
        el.style.setProperty('--py', `${pointer.ny * depth}px`)
      })
      const pipe = wins.current.pipeline
      if (!pipe) return
      if (q > 0 && !snap) {
        snap = { x: gsap.getProperty(pipe, 'x') as number, y: gsap.getProperty(pipe, 'y') as number, w: pipe.offsetWidth, h: pipe.offsetHeight, left: pipe.offsetLeft, top: pipe.offsetTop }
        Draggable.get(pipe)?.disable()
        others.forEach((id) => wins.current[id] && Draggable.get(wins.current[id]!)?.disable())
      }
      if (q > 0.02 && !diving) {
        diving = true
        whoosh()
      }
      if (q <= 0.02) diving = false
      if (snap) {
        gsap.set(pipe, {
          x: lerp(snap.x, -snap.left, q),
          y: lerp(snap.y, -snap.top, q),
          width: lerp(snap.w, W, q),
          height: lerp(snap.h, H, q),
          borderRadius: lerp(10, 0, q),
          zIndex: 50,
        })
        others.forEach((id) => {
          const el = wins.current[id]
          if (!el) return
          const cx = el.offsetLeft + el.offsetWidth / 2 - W / 2
          const cy = el.offsetTop + el.offsetHeight / 2 - H / 2
          gsap.set(el, { xPercent: 0, '--dx': `${cx * q * 1.4}px`, '--dy': `${cy * q * 1.4}px`, opacity: 1 - q, scale: 1 - q * 0.15 })
        })
        if (dock.current) gsap.set(dock.current, { y: q * 120, opacity: 1 - q })
        st.dataset.dive = q > 0.98 ? 'in' : q > 0 ? 'diving' : ''
        if (q === 0) {
          gsap.set(pipe, { x: snap.x, y: snap.y, width: snap.w, height: snap.h, borderRadius: 10, zIndex: zs.current.pipeline })
          Draggable.get(pipe)?.enable()
          others.forEach((id) => wins.current[id] && Draggable.get(wins.current[id]!)?.enable())
          snap = null
        }
      }
    }
    const off = onProgress((id) => id === 'desktop' && render())
    gsap.ticker.add(render)
    return () => {
      off()
      io.disconnect()
      gsap.ticker.remove(render)
    }
  }, [])

  const dockItems: { id: WinId; label: string }[] = [
    { id: 'pipeline', label: 'Pipeline' },
    { id: 'agenda', label: 'Agenda' },
    { id: 'messages', label: 'Messages' },
    { id: 'kpi', label: 'Indicateurs' },
  ]
  const extra = (ready ? modules : s.modules).map((m) => moduleById(m)).filter((m) => !['pipeline'].includes(m.id))

  const toggle = (id: WinId) => {
    click()
    if (!open[id]) {
      setOpen((o) => ({ ...o, [id]: true }))
      bringToFront(id)
    } else if (focus !== id) bringToFront(id)
    else setOpen((o) => ({ ...o, [id]: false }))
  }

  const body: Record<WinId, ReactNode> = {
    pipeline: <PipelineBody s={s} />,
    agenda: <AgendaBody s={s} />,
    messages: <MessagesBody s={s} />,
    kpi: <KpiBody s={s} />,
  }

  return (
    <div className="desk">
      <div ref={stage} className="desk-stage">
        <div className="desk-grid" aria-hidden="true" />
        <div className="desk-label">{label}</div>
        <h1 ref={titleRef} id="t-desk" className="desk-title">{title}</h1>
        <div className="desk-lead">{lead}</div>
        {ORDER.map((id) => (
          <section
            key={id}
            ref={(el) => { if (el) wins.current[id] = el }}
            className={`dw win-${id}${focus === id ? ' is-focus' : ''}${open[id] ? '' : ' is-closed'}`}
            style={{ zIndex: zs.current[id], left: `${LAYOUT[id].l * 100}%`, top: `${LAYOUT[id].t * 100}%`, width: `${LAYOUT[id].w * 100}%`, height: `${LAYOUT[id].h * 100}%` }}
            aria-label={`Fenêtre ${TITLES[id]}`}
            onPointerDown={() => bringToFront(id)}
            data-cursor="window"
          >
            <header className="dw-tb mono-caps" data-cursor="drag">
              <button type="button" className="dw-dot is-close" aria-label={`Fermer ${TITLES[id]}`} onClick={(e) => { e.stopPropagation(); click(); setOpen((o) => ({ ...o, [id]: false })) }} />
              <i className="dw-dot" />
              <i className="dw-dot" />
              <span>{TITLES[id]}</span>
              <span className="dw-id">{osName(ready ? company : '')} · {id}.app</span>
            </header>
            <div className="dw-body">{body[id]}</div>
            <span className="dw-grip" data-cursor="drag" aria-hidden="true" />
          </section>
        ))}
        <nav ref={dock} className="dw-dock" aria-label="Dock">
          {dockItems.map((d) => (
            <button key={d.id} type="button" className={`dw-dock-i${open[d.id] ? ' is-open' : ''}`} onClick={() => toggle(d.id)} aria-pressed={open[d.id]} data-cursor="link">
              <span className="mono-caps">{d.label.slice(0, 2)}</span>
              <em>{d.label}</em>
            </button>
          ))}
          <i className="dw-dock-sep" aria-hidden="true" />
          {extra.slice(0, 6).map((m) => (
            <span key={m.id} className="dw-dock-i is-mod" title={m.name}>
              <span className="mono-caps">{m.name.slice(0, 2)}</span>
              <em>{m.name}</em>
            </span>
          ))}
        </nav>
        <p className="desk-hint mono-caps" aria-hidden="true">Déplacez les fenêtres · défilez pour entrer</p>
        {/* Version téléphone : rendue aussi côté serveur, affichée par CSS sous 861 px (pas de saut de mise en page). */}
        <Phone s={s} name={osName(ready ? company : '')} modules={ready ? modules : s.modules} />
      </div>
    </div>
  )
}
