'use client'
// 02 · CHAOS → ORDRE — les outils éparpillés tombent dans la scène (Matter.js sur des éléments DOM),
// le curseur les repousse, un clic les fait sauter. Au scroll, chaque objet est aspiré dans sa colonne Kanban
// et les compteurs montent. Sous 861 px ou en mouvement réduit : version statique, même contenu.
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import gsap from 'gsap'
import { Flip } from 'gsap/Flip'
import type * as MatterNS from 'matter-js'
import { useOS } from '@/store/os'
import { sectorById, type Sector } from '@/data/sectors'
import { onProgress, pointer, progress } from '@/engine/progress'
import { click, whoosh } from '@/engine/audio'
import { prefersReducedMotion } from '@/engine/quality'

type Kind = 'mail' | 'xls' | 'note' | 'wa' | 'inv' | 'cal'
interface Item { kind: Kind; src: string; text: string; col: number }

const COLS = ['Dossiers clients', 'Messages', 'Devis et factures', 'Agenda et tâches'] as const
const COL_NOTE = [
  'Un dossier par client, rempli tout seul',
  'WhatsApp et e-mail sur la fiche du client',
  'Relances automatiques des impayés',
  'Rendez-vous et rappels au même endroit',
]
const SRC: Record<Kind, string> = { mail: 'Boîte mail', xls: 'Tableur', note: 'Post-it', wa: 'WhatsApp', inv: 'Comptabilité', cal: 'Agenda' }

function itemsFor(s: Sector): Item[] {
  const d = (i: number) => s.deals[i % s.deals.length]!
  const mk = (kind: Kind, text: string, col: number): Item => ({ kind, src: SRC[kind], text, col })
  return [
    mk('xls', 'suivi_clients_2026_VRAI.xlsx', 0),
    mk('mail', `TR: coordonnées ${d(0).client}`, 0),
    mk('xls', 'contacts_export (3).csv', 0),
    mk('note', `Tél. ${d(1).client} : 06 ?`, 0),
    mk('wa', `${d(0).client} : vous avez reçu le devis ?`, 1),
    mk('mail', 'Re: Re: TR: devis v3 final (2)', 1),
    mk('wa', `${d(2).client} : on peut avancer le RDV ?`, 1),
    mk('mail', `Réclamation ${d(3).client}`, 1),
    mk('inv', 'Facture F-2026-118 impayée', 2),
    mk('xls', 'relances_factures.xlsx', 2),
    mk('inv', `Devis ${d(1).title} v4.pdf`, 2),
    mk('mail', `Relance : acompte ${d(4).client}`, 2),
    mk('cal', `${d(2).title} : RDV à confirmer`, 3),
    mk('note', `Rappeler ${d(1).client} avant jeudi`, 3),
    mk('cal', 'Réunion équipe lundi 9 h ?', 3),
    mk('note', `Envoyer le devis à ${d(5).client}`, 3),
  ]
}

gsap.registerPlugin(Flip)

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const pad2 = (n: number) => String(n).padStart(2, '0')

function Card({ it }: { it: Item }) {
  return (
    <li className={`chaos-obj obj-${it.kind}`} data-flip-id={it.text}>
      <small className="mono-caps">{it.src}</small>
      <span>{it.text}</span>
    </li>
  )
}

export function Chaos({ label, title }: { label: ReactNode; title: ReactNode }) {
  const sectorId = useOS((s) => s.sector)
  const [live, setLive] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    setReady(true)
    setLive(window.matchMedia('(min-width: 861px)').matches && !prefersReducedMotion())
  }, [])
  const items = useMemo(() => itemsFor(sectorById(ready ? sectorId : 'generic')), [ready, sectorId])

  const stage = useRef<HTMLDivElement>(null)
  const zone = useRef<HTMLDivElement>(null)
  const cards = useRef<HTMLLIElement[]>([])
  const counters = useRef<HTMLElement[]>([])
  const total = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!live) return
    const st = stage.current
    const zn = zone.current
    if (!st || !zn) return
    let dead = false
    let cleanup = () => {}

    void import('matter-js').then((mod) => {
      if (dead) return
      const M = (mod.default ?? mod) as typeof MatterNS
      const { Engine, Bodies, Body, Composite } = M
      const engine = Engine.create({ gravity: { x: 0, y: 1, scale: 0.0012 }, enableSleeping: true })
      const els = cards.current.slice(0, items.length)
      const objs = els[0]?.parentElement
      const n = els.length
      let Z = { x: 0, y: 0, w: 0, h: 0 }
      let walls: MatterNS.Body[] = []
      const sizes = els.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight }))

      const measure = () => {
        const sr = st.getBoundingClientRect()
        const zr = zn.getBoundingClientRect()
        Z = { x: zr.left - sr.left, y: zr.top - sr.top, w: zr.width, h: zr.height }
        objs?.style.setProperty('--zt', `${Z.y}px`)
      }
      const buildWalls = () => {
        if (walls.length) Composite.remove(engine.world, walls)
        const t = 200
        const o = { isStatic: true, friction: 0.4, restitution: 0.1 }
        walls = [
          Bodies.rectangle(Z.x + Z.w / 2, Z.y + Z.h + t / 2, Z.w + t * 2, t, o),
          Bodies.rectangle(Z.x - t / 2, Z.y + Z.h / 2 - 1000, t, Z.h + 2000, o),
          Bodies.rectangle(Z.x + Z.w + t / 2, Z.y + Z.h / 2 - 1000, t, Z.h + 2000, o),
        ]
        Composite.add(engine.world, walls)
      }
      measure()
      buildWalls()

      // Les objets tombent depuis le haut de la zone, en quinconce.
      const bodies = els.map((_, i) => {
        const s = sizes[i]!
        const x = Z.x + s.w / 2 + ((i * 0.618) % 1) * (Z.w - s.w)
        const y = Z.y - 120 - i * 70
        const b = Bodies.rectangle(x, y, s.w, s.h, { chamfer: { radius: 6 }, friction: 0.3, frictionAir: 0.012, restitution: 0.25, density: 0.0016 })
        Body.setAngle(b, (((i * 37) % 21) - 10) * 0.02)
        return b
      })
      Composite.add(engine.world, bodies)

      // Cibles Kanban : 4 colonnes, les cartes s'empilent sous l'en-tête de leur colonne.
      const colsEl = Array.from(zn.querySelectorAll<HTMLElement>('.kb-col'))
      const slots = items.map((it, i) => items.slice(0, i).filter((o) => o.col === it.col).length)
      const offs = items.map((it, i) => items.slice(0, i).reduce((a, o, j) => (o.col === it.col ? a + sizes[j]!.h + 10 : a), 0))
      const target = (i: number) => {
        const col = colsEl[items[i]!.col]
        const s = sizes[i]!
        if (!col) return { x: 0, y: 0 }
        const sr = st.getBoundingClientRect()
        const cr = col.getBoundingClientRect()
        const head = col.querySelector<HTMLElement>('.kb-head')?.offsetHeight ?? 44
        return { x: cr.left - sr.left + cr.width / 2, y: cr.top - sr.top + head + 14 + offs[i]! + s.h / 2 }
      }
      let targets = items.map((_, i) => target(i))
      const delays = items.map((_, i) => (slots[i]! * 4 + items[i]!.col) / 16 * 0.45)

      let visible = false
      let sorting = false
      let lastCount = -1
      const counts = [0, 0, 0, 0]
      const local = { x: -9999, y: -9999 }

      const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting }, { rootMargin: '100px' })
      io.observe(st)

      const onMove = (e: PointerEvent) => {
        const r = st.getBoundingClientRect()
        local.x = e.clientX - r.left
        local.y = e.clientY - r.top
      }
      const onLeave = () => { local.x = local.y = -9999 }
      const onDown = (e: PointerEvent) => {
        if (sorting) return
        onMove(e)
        let hit = false
        bodies.forEach((b) => {
          const dx = b.position.x - local.x
          const dy = b.position.y - local.y
          const d = Math.hypot(dx, dy)
          if (d < 260) {
            hit = true
            M.Sleeping.set(b, false)
            const k = (1 - d / 260) * 0.09 * b.mass
            Body.applyForce(b, b.position, { x: (dx / (d || 1)) * k, y: -Math.abs(k) * 1.2 })
            Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.3)
          }
        })
        if (hit) click(0.8)
      }
      st.addEventListener('pointermove', onMove)
      st.addEventListener('pointerleave', onLeave)
      st.addEventListener('pointerdown', onDown)

      const tick = (_t: number, dt: number) => {
        if (!visible) return
        const p = progress['chaos'] ?? 0
        const q = clamp((p - 0.22) / 0.56)
        if (q > 0.01 && !sorting) { sorting = true; whoosh() }
        if (q <= 0.01) sorting = false

        if (q < 1) {
          // Répulsion du curseur, seulement pendant le chaos.
          if (q === 0 && local.x > -999) {
            bodies.forEach((b) => {
              const dx = b.position.x - local.x
              const dy = b.position.y - local.y
              const d = Math.hypot(dx, dy)
              if (d < 170 && d > 0.1) {
                const k = (1 - d / 170) * 0.0035 * b.mass
                M.Sleeping.set(b, false)
                Body.applyForce(b, b.position, { x: (dx / d) * k, y: (dy / d) * k - 0.0006 * b.mass })
              }
            })
          }
          Engine.update(engine, Math.min(dt, 32))
        }

        counts.fill(0)
        let sorted = 0
        for (let i = 0; i < n; i++) {
          const b = bodies[i]!
          const el = els[i]!
          const s = sizes[i]!
          const qi = ease(clamp((q - delays[i]!) / 0.55))
          const tg = targets[i]!
          const x = lerp(b.position.x, tg.x, qi)
          const y = lerp(b.position.y, tg.y, qi)
          const a = lerp(b.angle, 0, qi)
          el.style.transform = `translate3d(${x - s.w / 2}px, ${y - s.h / 2}px, 0) rotate(${a}rad)`
          const done = qi > 0.985
          if (done) { counts[items[i]!.col]!++; sorted++ }
          el.classList.toggle('is-sorted', done)
        }
        if (sorted !== lastCount) {
          lastCount = sorted
          counts.forEach((c, k) => { const el = counters.current[k]; if (el) el.textContent = pad2(c) })
          if (total.current) total.current.textContent = `${pad2(sorted)}/${pad2(n)}`
          st.dataset.sorted = sorted === n ? 'all' : sorted > 0 ? 'some' : ''
        }
        // Parallaxe légère de la grille Kanban.
        zn.style.translate = `${pointer.nx * -6}px ${pointer.ny * -4}px`
      }
      gsap.ticker.add(tick)
      const offP = onProgress(() => {})

      const onResize = () => {
        measure()
        buildWalls()
        targets = items.map((_, i) => target(i))
        bodies.forEach((b) => {
          const x = clamp(b.position.x, Z.x + 40, Z.x + Z.w - 40)
          Body.setPosition(b, { x, y: Math.min(b.position.y, Z.y + Z.h - 40) })
        })
      }
      window.addEventListener('resize', onResize)

      cleanup = () => {
        gsap.ticker.remove(tick)
        offP()
        io.disconnect()
        window.removeEventListener('resize', onResize)
        st.removeEventListener('pointermove', onMove)
        st.removeEventListener('pointerleave', onLeave)
        st.removeEventListener('pointerdown', onDown)
        Composite.clear(engine.world, false)
        Engine.clear(engine)
      }
    })
    return () => {
      dead = true
      cleanup()
    }
  }, [live, items])

  if (!live) return <ChaosStatic label={label} title={title} items={items} />

  return (
    <div className="chaos-track">
      <div ref={stage} className="chaos-stage">
        <div className="chaos-head">
          <div>
            {label}
            <h2 id="t-chaos" className="chaos-title">{title}</h2>
          </div>
          <p className="chaos-meta mono-caps">
            <span>Rangés</span> <b ref={total}>00/{pad2(items.length)}</b>
            <span className="chaos-tip">Survolez pour disperser · cliquez pour secouer · défilez pour ranger</span>
          </p>
        </div>
        <div ref={zone} className="kb">
          {COLS.map((c, k) => (
            <div key={c} className="kb-col">
              <header className="kb-head">
                <span className="mono-caps">{c}</span>
                <b ref={(el) => { if (el) counters.current[k] = el }} className="mono">00</b>
                <small>{COL_NOTE[k]}</small>
              </header>
            </div>
          ))}
        </div>
        <ul className="chaos-objs" aria-label="Aujourd’hui : vos outils éparpillés">
          {items.map((it, i) => (
            <li
              key={it.text}
              ref={(el) => { if (el) cards.current[i] = el }}
              className={`chaos-obj obj-${it.kind} is-live`}
            >
              <small className="mono-caps">{it.src}</small>
              <span>{it.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

// Version statique (mobile, mouvement réduit) : un tas d’objets, un bouton « Ranger » qui les classe en colonnes (Flip).
function ChaosStatic({ label, title, items }: { label: ReactNode; title: ReactNode; items: Item[] }) {
  const [sorted, setSorted] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const flip = useRef<Flip.FlipState | null>(null)
  const few = items.filter((_, i) => i % 2 === 0)

  useLayoutEffect(() => {
    if (!flip.current) return
    Flip.from(flip.current, { duration: 0.7, ease: 'power3.inOut', stagger: 0.03, absolute: true })
    flip.current = null
  }, [sorted])

  const toggle = () => {
    click()
    if (box.current && !prefersReducedMotion()) flip.current = Flip.getState(box.current.querySelectorAll('[data-flip-id]'))
    setSorted((v) => !v)
  }

  return (
    <div className="chap chap-chaos">
      {label}
      <h2 id="t-chaos" className="title">{title}</h2>
      <div ref={box} className="chaos-flip">
        {sorted ? (
          <div className="chaos-sorted">
            {COLS.map((c, k) => (
              <section key={c} className="kb-col">
                <header className="kb-head">
                  <span className="mono-caps">{c}</span>
                  <b className="mono">{pad2(few.filter((it) => it.col === k).length)}</b>
                  <small>{COL_NOTE[k]}</small>
                </header>
                <ul>{few.filter((it) => it.col === k).map((it) => <Card key={it.text} it={it} />)}</ul>
              </section>
            ))}
          </div>
        ) : (
          <ul className="chaos-pile" aria-label="Aujourd’hui">
            {few.map((it) => <Card key={it.text} it={it} />)}
          </ul>
        )}
      </div>
      <button type="button" className="key key-signal chaos-sort" onClick={toggle} aria-pressed={sorted} data-cursor="link">
        {sorted ? 'Remettre le désordre' : 'Ranger dans votre OS'}
      </button>
    </div>
  )
}
