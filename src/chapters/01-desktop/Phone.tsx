'use client'
// 01 · version smartphone : l'OS du visiteur devient un téléphone. Écran verrouillé (glisser vers le haut
// ou toucher), écran d'accueil en pages balayables (défilement horizontal aimanté), applis qui s'ouvrent en feuille.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import type { Sector } from '@/data/sectors'
import { formatKpi } from '@/data/sectors'
import { moduleById, type ModuleId } from '@/data/modules'
import { click, whoosh } from '@/engine/audio'
import { prefersReducedMotion } from '@/engine/quality'
import { AgendaBody, KpiBody, MessagesBody, PipelineBody } from './Desktop'

type App = { id: string; name: string; short: string; body: ReactNode; badge?: number }

const short = (name: string) => {
  const w = name.replace(/[^A-Za-zÀ-ÿ ]/g, ' ').split(' ').filter(Boolean)
  return w.length > 1 ? `${w[0]![0]}${w[1]![0]}`.toUpperCase() : `${name[0]!.toUpperCase()}${name[1] ?? ''}`
}

export function Phone({ s, name, modules }: { s: Sector; name: string; modules: ModuleId[] }) {
  const [locked, setLocked] = useState(true)
  const [open, setOpen] = useState<App | null>(null)
  const [page, setPage] = useState(0)
  const [now, setNow] = useState<Date | null>(null)
  const lock = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const pages = useRef<HTMLDivElement>(null)
  const reduced = typeof window !== 'undefined' && prefersReducedMotion()

  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])

  const time = now ? new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' }).format(now) : '09:41'
  const date = now ? new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(now) : ''

  const core: App[] = [
    { id: 'pipeline', name: 'Pipeline', short: 'Pi', body: <PipelineBody s={s} /> },
    { id: 'agenda', name: 'Agenda', short: 'Ag', body: <AgendaBody s={s} /> },
    { id: 'messages', name: 'Messages', short: 'Me', body: <MessagesBody s={s} />, badge: 3 },
    { id: 'kpi', name: 'Indicateurs', short: 'In', body: <KpiBody s={s} /> },
  ]
  const mods: App[] = modules.filter((m) => m !== 'pipeline').map((id) => {
    const m = moduleById(id)
    return {
      id,
      name: m.name,
      short: short(m.name),
      body: (
        <div className="ph-mod">
          <p className="mono-caps">{m.code}</p>
          <p className="ph-mod-line">{m.line}</p>
          <ul>{m.spec.map((x) => <li key={x} className="mono">{x}</li>)}</ul>
        </div>
      ),
    }
  })
  const apps = [...core, ...mods]

  // Déverrouillage : glisser vers le haut (ou toucher, ou Entrée).
  const unlock = () => {
    if (!locked) return
    click()
    whoosh()
    const el = lock.current
    if (!el || reduced) return setLocked(false)
    gsap.to(el, { yPercent: -100, duration: 0.55, ease: 'power3.in', onComplete: () => setLocked(false) })
  }
  const relock = () => {
    click(0.6)
    setOpen(null)
    setLocked(true)
  }
  useEffect(() => {
    if (locked && lock.current) gsap.set(lock.current, { yPercent: 0 })
  }, [locked])

  useEffect(() => {
    const el = lock.current
    if (!el || !locked) return
    let y0: number | null = null
    const down = (e: PointerEvent) => { y0 = e.clientY }
    const move = (e: PointerEvent) => {
      if (y0 === null) return
      const dy = Math.min(0, e.clientY - y0)
      gsap.set(el, { y: dy })
    }
    const up = (e: PointerEvent) => {
      if (y0 === null) return
      const dy = e.clientY - y0
      y0 = null
      if (dy < -60 || Math.abs(dy) < 6) { gsap.set(el, { y: 0 }); unlock() }
      else gsap.to(el, { y: 0, duration: 0.3 })
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked])

  const launch = (a: App) => {
    click()
    setOpen(a)
  }
  useEffect(() => {
    if (open && sheet.current && !reduced) gsap.fromTo(sheet.current, { yPercent: 100 }, { yPercent: 0, duration: 0.45, ease: 'power3.out' })
  }, [open, reduced])
  const close = () => {
    click(0.6)
    if (!sheet.current || reduced) return setOpen(null)
    gsap.to(sheet.current, { yPercent: 100, duration: 0.35, ease: 'power3.in', onComplete: () => setOpen(null) })
  }

  const onPages = () => {
    const el = pages.current
    if (el) setPage(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div className="ph" aria-label={`${name}, version téléphone`}>
      <div className="ph-status mono-caps">
        <button type="button" onClick={relock} aria-label="Verrouiller">{time}</button>
        <span>{name}</span>
        <span aria-hidden="true">5G ▮▮▮</span>
      </div>

      <div className="ph-home" aria-hidden={locked}>
        <div ref={pages} className="ph-pages" onScroll={onPages}>
          <div className="ph-page">
            <div className="ph-grid">
              {apps.slice(0, 12).map((a) => (
                <button key={a.id} type="button" className="ph-app" onClick={() => launch(a)} tabIndex={locked ? -1 : 0}>
                  <span className={`ph-ico mono-caps${core.includes(a) ? ' is-core' : ''}`}>{a.short}{a.badge ? <i>{a.badge}</i> : null}</span>
                  <em>{a.name}</em>
                </button>
              ))}
            </div>
          </div>
          <div className="ph-page">
            <div className="ph-widget">
              <p className="mono-caps">Aujourd’hui</p>
              {s.kpis.map((k) => (
                <div key={k.label}><small className="mono-caps">{k.label}</small><b>{formatKpi(k)}</b></div>
              ))}
            </div>
            <div className="ph-widget">
              <p className="mono-caps">Agenda</p>
              {s.agenda.map((a) => <div key={a.time}><small className="mono">{a.time}</small><b className="ph-w-sm">{a.title}</b></div>)}
            </div>
          </div>
        </div>
        <div className="ph-dots" aria-hidden="true"><i className={page === 0 ? 'on' : ''} /><i className={page === 1 ? 'on' : ''} /></div>
        <div className="ph-dock">
          {core.map((a) => (
            <button key={a.id} type="button" className="ph-app" onClick={() => launch(a)} tabIndex={locked ? -1 : 0} aria-label={a.name}>
              <span className="ph-ico mono-caps is-core">{a.short}</span>
            </button>
          ))}
        </div>
      </div>

      {open && (
        <div ref={sheet} className="ph-sheet" role="dialog" aria-label={open.name}>
          <header className="ph-sheet-tb">
            <button type="button" className="mono-caps" onClick={close}>‹ Accueil</button>
            <b>{open.name}</b>
          </header>
          <div className="ph-sheet-body">{open.body}</div>
        </div>
      )}

      {locked && (
        <div ref={lock} className="ph-lock" role="button" tabIndex={0} aria-label="Déverrouiller" onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && unlock()}>
          <p className="ph-time">{time}</p>
          <p className="ph-date">{date}</p>
          <ul className="ph-notifs">
            <li><small className="mono-caps">Messages · maintenant</small><b>{s.deals[0]?.client}</b><span>Le devis nous convient. On signe comment ?</span></li>
            <li><small className="mono-caps">Pipeline · 08:12</small><b>Affaire gagnée</b><span>{s.deals.find((d) => d.stage === 3)?.title ?? s.deals[0]?.title}</span></li>
          </ul>
          <p className="ph-swipe mono-caps"><i aria-hidden="true" />Glissez vers le haut pour ouvrir {name}</p>
        </div>
      )}
    </div>
  )
}
