'use client'
// 03 · CONFIGURATEUR — 12 cartouches de modules. On les glisse dans l'OS du visiteur (ou on les touche) :
// le bureau et le dock se reconstruisent avec Flip, le compteur suit. Glisser une icône hors du dock la retire.
// Le choix est gardé (Zustand persist) et joint à la demande de démo du chapitre 06.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { Flip } from 'gsap/Flip'
import { useOS, osName, MAX_MODULES } from '@/store/os'
import { MODULES, moduleById, type ModuleId } from '@/data/modules'
import { click, deny } from '@/engine/audio'
import { prefersReducedMotion } from '@/engine/quality'

gsap.registerPlugin(Draggable, Flip)

const pad2 = (n: number) => String(n).padStart(2, '0')
const abbr = (name: string) => {
  const w = name.replace(/[^A-Za-zÀ-ÿ ]/g, ' ').split(' ').filter(Boolean)
  return w.length > 1 ? `${w[0]![0]}${w[1]![0]}`.toUpperCase() : `${name[0]!.toUpperCase()}${name[1] ?? ''}`
}

export function Configurator({ label, title, lead }: { label: ReactNode; title: ReactNode; lead: ReactNode }) {
  const stored = useOS((s) => s.modules)
  const company = useOS((s) => s.company)
  const install = useOS((s) => s.install)
  const uninstall = useOS((s) => s.uninstall)
  const [ready, setReady] = useState(false)
  const [rich, setRich] = useState(false)
  useEffect(() => {
    setReady(true)
    setRich(window.matchMedia('(min-width: 861px)').matches)
  }, [])
  const modules: ModuleId[] = ready ? stored : ['contacts', 'pipeline', 'devis', 'planning']
  const name = ready ? osName(company) : 'ADAT OS'

  const root = useRef<HTMLDivElement>(null)
  const osEl = useRef<HTMLDivElement>(null)
  const flip = useRef<Flip.FlipState | null>(null)
  const fresh = useRef<{ id: ModuleId; from: DOMRect } | null>(null)
  const dragged = useRef(false)
  const [full, setFull] = useState(false)

  const capture = () => {
    if (!root.current || prefersReducedMotion()) return
    flip.current = Flip.getState(root.current.querySelectorAll('[data-flip-id]'))
  }

  const add = (id: ModuleId, from?: DOMRect) => {
    if (modules.includes(id)) return
    if (modules.length >= MAX_MODULES) {
      deny()
      setFull(true)
      return
    }
    capture()
    if (from) fresh.current = { id, from }
    click(1)
    install(id)
  }
  const remove = (id: ModuleId) => {
    capture()
    click(0.7)
    setFull(false)
    uninstall(id)
  }
  const toggle = (id: ModuleId) => (modules.includes(id) ? remove(id) : add(id))

  // Reconstruction animée du bureau et du dock.
  useLayoutEffect(() => {
    const st = flip.current
    if (st) {
      Flip.from(st, {
        duration: 0.65,
        ease: 'power3.inOut',
        absolute: true,
        nested: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.6)' }),
        onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.6, duration: 0.3 }),
      })
      flip.current = null
    }
    const f = fresh.current
    if (f && root.current) {
      const icon = root.current.querySelector<HTMLElement>(`[data-dock="${f.id}"]`)
      if (icon && !prefersReducedMotion()) {
        const r = icon.getBoundingClientRect()
        gsap.from(icon, { x: f.from.left + f.from.width / 2 - (r.left + r.width / 2), y: f.from.top + f.from.height / 2 - (r.top + r.height / 2), scale: 2.2, duration: 0.7, ease: 'power3.out', clearProps: 'transform' })
      }
      fresh.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modules.join('|')])

  // Glisser-déposer (pointeur fin, à partir de 861 px).
  const latest = useRef({ add, remove, modules })
  latest.current = { add, remove, modules }
  useEffect(() => {
    if (!rich || !root.current || !osEl.current) return
    const os = osEl.current
    const reduced = prefersReducedMotion()
    const carts = Array.from(root.current.querySelectorAll<HTMLElement>('.cfg-shelf .cart'))
    const drags = carts.map((el) =>
      Draggable.create(el, {
        type: 'x,y',
        dragClickables: true,
        minimumMovement: 6,
        zIndexBoost: true,
        onPress() { dragged.current = false },
        onDragStart() {
          dragged.current = true
          el.classList.add('is-lifted')
          os.classList.add('is-target')
        },
        onDrag() { os.classList.toggle('is-over', this.hitTest(os, '20%')) },
        onRelease() {
          el.classList.remove('is-lifted')
          os.classList.remove('is-target', 'is-over')
          if (!dragged.current) return
          const id = el.dataset.id as ModuleId
          const hit = this.hitTest(os, '20%')
          const rect = el.getBoundingClientRect()
          gsap.to(el, { x: 0, y: 0, duration: reduced ? 0 : 0.45, ease: 'power3.out' })
          if (hit && !latest.current.modules.includes(id)) latest.current.add(id, rect)
          setTimeout(() => { dragged.current = false }, 60)
        },
      })[0]!,
    )
    return () => drags.forEach((d) => d.kill())
  }, [rich])

  // Icônes du dock : les glisser hors de l'OS les désinstalle. Recréées quand la liste change.
  useEffect(() => {
    if (!rich || !root.current || !osEl.current) return
    const os = osEl.current
    const icons = Array.from(root.current.querySelectorAll<HTMLElement>('.cfg-dock-i'))
    const drags = icons.map((el) =>
      Draggable.create(el, {
        type: 'x,y',
        dragClickables: true,
        minimumMovement: 6,
        zIndexBoost: true,
        onDragStart() { dragged.current = true; el.classList.add('is-lifted') },
        onDrag() { el.classList.toggle('is-out', !this.hitTest(os, '50%')) },
        onRelease() {
          el.classList.remove('is-lifted', 'is-out')
          const id = el.dataset.dock as ModuleId
          if (dragged.current && !this.hitTest(os, '50%')) {
            gsap.set(el, { x: 0, y: 0 })
            latest.current.remove(id)
          } else gsap.to(el, { x: 0, y: 0, duration: 0.35, ease: 'power3.out' })
          setTimeout(() => { dragged.current = false }, 60)
        },
      })[0]!,
    )
    return () => drags.forEach((d) => d.kill())
  }, [rich, modules.join('|')])

  const n = modules.length

  return (
    <div ref={root} className="cfg chap">
      <div className="cfg-head">
        {label}
        <h2 id="t-conf" className="title">{title}</h2>
        <div className="cfg-lead">{lead}</div>
      </div>

      <div className="cfg-body">
        <div className="cfg-shelf">
          <p className="shelf-count mono-caps" aria-live="polite">
            Modules installés : <b>{pad2(n)}/{MAX_MODULES}</b>
            {full && <span className="cfg-full"> · tous les emplacements sont pris</span>}
          </p>
          <ul className="shelf-grid">
            {MODULES.map((m) => {
              const on = modules.includes(m.id)
              return (
                <li key={m.id}>
                  <button
                    type="button"
                    className="cart"
                    data-id={m.id}
                    aria-pressed={on}
                    onClick={() => { if (!dragged.current) toggle(m.id) }}
                    data-cursor={rich ? 'drag' : 'link'}
                  >
                    <span className="cart-top mono-caps">
                      <span>{m.code}</span>
                      <span className="cart-led" aria-hidden="true" />
                    </span>
                    <b className="cart-name">{m.name}</b>
                    <span className="cart-line">{m.line}</span>
                    <span className="cart-spec mono-caps">{m.spec.join(' · ')}</span>
                    <span className="cart-state mono-caps">{on ? 'Installé' : rich ? 'Glisser ou cliquer' : 'Installer'}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="cfg-side">
          <div ref={osEl} className="cfg-os" aria-label={`Aperçu de ${name}`} role="group">
            <div className="cfg-menubar mono-caps">
              <span className="sig-dot" aria-hidden="true" />
              <b>{name}</b>
              <span className="cfg-menubar-r">{pad2(n)} modules</span>
            </div>
            <div className="cfg-screen">
              {n === 0 && <p className="cfg-empty mono-caps">Glissez un module ici</p>}
              <div className="cfg-tiles">
                {modules.map((id, i) => {
                  const m = moduleById(id)
                  return (
                    <div key={id} className={`cfg-tile${i === 0 ? ' is-wide' : ''}`} data-flip-id={`t-${id}`}>
                      <span className="mono-caps">{m.code}</span>
                      <b>{m.name}</b>
                      <small>{m.spec[0]}</small>
                    </div>
                  )
                })}
              </div>
              <p className="cfg-drop mono-caps" aria-hidden="true">Déposer pour installer</p>
            </div>
            <div className="cfg-dock">
              {modules.map((id) => {
                const m = moduleById(id)
                return (
                  <button
                    key={id}
                    type="button"
                    className="cfg-dock-i"
                    data-dock={id}
                    data-flip-id={`d-${id}`}
                    onClick={() => { if (!dragged.current) remove(id) }}
                    aria-label={`Retirer ${m.name}`}
                    title={rich ? `${m.name} · glisser hors de l’OS pour retirer` : `Retirer ${m.name}`}
                    data-cursor="drag"
                  >
                    <span className="mono-caps">{abbr(m.name)}</span>
                  </button>
                )
              })}
              {Array.from({ length: Math.max(0, MAX_MODULES - n) }).map((_, i) => <i key={i} className="cfg-slot" aria-hidden="true" />)}
            </div>
          </div>
          <p className="cfg-note mono-caps">Il vous manque une fonction ? Nous la développons pour vous.</p>
        </div>
      </div>
    </div>
  )
}
