'use client'
// 01 · DESKTOP — un vrai bureau : 4 fenêtres déplaçables avec inertie, redimensionnables, focus et z-index,
// un dock, le titre monumental derrière en parallaxe.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { useOS, osName } from '@/store/os'
import { sectorById, formatKpi, type Sector } from '@/data/sectors'
import { moduleById } from '@/data/modules'
import { onProgress, pointer, progress } from '@/engine/progress'
import { click } from '@/engine/audio'
import { prefersReducedMotion } from '@/engine/quality'
import { Phone } from './Phone'

gsap.registerPlugin(Draggable, InertiaPlugin)

type WinId = 'pipeline' | 'agenda' | 'messages' | 'kpi'
interface Layout { l: number; t: number; w: number; h: number }

// Disposition de départ, en fraction de la scène.
const LAYOUT: Record<WinId, Layout> = {
  // Aucune fenêtre sur le titre ni sur une autre fenêtre au départ.
  // Le Pipeline à droite du titre, les trois autres en rangée sous le titre (recalculé au montage).
  pipeline: { l: 0.6, t: 0.1, w: 0.38, h: 0.38 },
  kpi: { l: 0.27, t: 0.58, w: 0.2, h: 0.29 },
  agenda: { l: 0.49, t: 0.58, w: 0.21, h: 0.29 },
  messages: { l: 0.72, t: 0.58, w: 0.26, h: 0.29 },
}
const ORDER: WinId[] = ['kpi', 'messages', 'agenda', 'pipeline']
const TITLES: Record<WinId, string> = { pipeline: 'Pipeline', agenda: 'Agenda', messages: 'Messages', kpi: 'Indicateurs' }
const MIN = { w: 240, h: 160 }

const eur = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} €`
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
  // Fuseau fixé : le serveur (UTC) et le navigateur affichent le même jour, sinon l'hydratation échoue entre minuit et 1 h à Paris.
  const d = new Date()
  const day = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' }).format(d)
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
      const sr = st.getBoundingClientRect()
      // Étendue réelle du texte du titre (le bloc h1 est plus large que ses lignes).
      let tr: DOMRect | undefined
      if (titleRef.current) {
        const rg = document.createRange()
        rg.selectNodeContents(titleRef.current)
        tr = rg.getBoundingClientRect()
      }
      // Zones libres : à droite du titre (Pipeline) et sous le titre (rangée du bas).
      const tR = tr ? tr.right - sr.left : 0.56 * W
      const tB = tr ? tr.bottom - sr.top : 0.46 * H
      const rowTop = Math.max(0.56 * H, tB + 24)
      // La rangée du bas s'arrête au-dessus du dock et commence après le texte d'intro.
      const dk = dock.current?.getBoundingClientRect()
      const rowBottom = Math.min(0.87 * H, dk ? dk.top - sr.top - 14 : H)
      const rowH = Math.max(MIN.h, rowBottom - rowTop)
      const lead = st.querySelector<HTMLElement>('.desk-lead')
      let rowLeft = 0.27 * W
      if (lead) {
        const rg = document.createRange()
        rg.selectNodeContents(lead)
        const lr = rg.getBoundingClientRect()
        if (lr.bottom - sr.top > rowTop) rowLeft = Math.max(rowLeft, lr.right - sr.left + 24)
      }
      const gap = 0.014 * W
      const colW = (0.98 * W - rowLeft - 2 * gap) / 3
      const ROW: WinId[] = ['kpi', 'agenda', 'messages']
      ORDER.forEach((id) => {
        const el = wins.current[id]
        const L = LAYOUT[id]
        if (!el) return
        const ri = ROW.indexOf(id)
        let left = rowLeft + Math.max(0, ri) * (colW + gap)
        let top = rowTop
        let width = Math.max(MIN.w * 0.8, colW)
        let height = rowH
        if (id === 'pipeline') {
          left = Math.max(0.56 * W, tR + 24)
          top = L.t * H
          width = Math.max(MIN.w, 0.98 * W - left)
          height = Math.max(MIN.h, rowTop - 24 - top)
        }
        gsap.set(el, { left, top, width, height, x: 0, y: 0 })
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

  // Parallaxe du titre et des fenêtres au pointeur.
  useEffect(() => {
    const st = stage.current
    const tt = titleRef.current
    if (!st || !tt) return
    const desk = window.matchMedia('(min-width: 861px)').matches
    if (!desk || prefersReducedMotion()) return
    // Rien à calculer quand la scène est hors de l'écran.
    let visible = true
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting })
    io.observe(st)
    const render = () => {
      if (!visible) return
      const p = progress['desktop'] ?? 0
      // Titre : parallaxe au pointeur et léger recul au défilement.
      gsap.set(tt, { x: pointer.nx * -30, y: pointer.ny * -18 - p * 40 })
      ORDER.forEach((id, i) => {
        const el = wins.current[id]
        if (!el || el.classList.contains('is-dragging')) return
        const depth = (i + 1) * 4
        el.style.setProperty('--px', `${pointer.nx * depth}px`)
        el.style.setProperty('--py', `${pointer.ny * depth}px`)
      })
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
        <p className="desk-hint mono-caps" aria-hidden="true">Déplacez les fenêtres · redimensionnez par le coin</p>
        {/* Version téléphone : rendue aussi côté serveur, affichée par CSS sous 861 px (pas de saut de mise en page). */}
        <Phone s={s} name={osName(ready ? company : '')} modules={ready ? modules : s.modules} />
      </div>
    </div>
  )
}
