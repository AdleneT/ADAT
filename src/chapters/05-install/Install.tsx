'use client'
// 05 · INSTALLATION — un terminal piloté par le défilement : chaque étape (audit.run, config.build,
// deploy --team, support.watch) remplit sa barre, passe de « en attente » à « ok », avec sa durée et son livrable.
// Le texte est là dès le départ : seuls les barres, pourcentages et statuts bougent. Puis les licences,
// avec celle qui correspond au nombre de modules choisis au chapitre 03.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useOS, osName } from '@/store/os'
import { onProgress, progress } from '@/engine/progress'
import { prefersReducedMotion } from '@/engine/quality'
import { click } from '@/engine/audio'

export interface Step { cmd: string; title: string; time: string; out: string }
export interface Plan { name: string; month: string; setup: string; for: string; hl?: boolean }

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const pad2 = (n: number) => String(n).padStart(2, '0')
const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'votre-entreprise'

export function Install({ label, title, note, steps, plans }: { label: ReactNode; title: ReactNode; note: ReactNode; steps: Step[]; plans: Plan[] }) {
  const company = useOS((s) => s.company)
  const modules = useOS((s) => s.modules)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const name = ready ? osName(company) : 'ADAT OS'
  const n = ready ? modules.length : 4
  const pick = n <= 3 ? 'Signature' : n <= 7 ? 'Prestige' : 'Entreprise'

  const rows = useRef<HTMLLIElement[]>([])
  const done = useRef<HTMLParagraphElement>(null)
  const week = useRef<HTMLSpanElement>(null)
  const cursor = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const k = steps.length
    let last = -1
    const mobile = window.matchMedia('(max-width: 860px)').matches
    const list = rows.current[0]?.parentElement
    const render = () => {
      let p: number
      if (prefersReducedMotion()) p = 1
      else if (mobile && list) {
        // Sans épinglage : la barre avance pendant que la liste traverse l'écran.
        const r = list.getBoundingClientRect()
        p = clamp((window.innerHeight * 0.8 - r.top) / (r.height + window.innerHeight * 0.1))
      } else p = clamp(((progress['installation'] ?? 0) - 0.05) / 0.85)
      rows.current.forEach((el, i) => {
        const s = clamp(p * k - i)
        el.style.setProperty('--s', String(s))
        const pct = el.querySelector<HTMLElement>('.ti-pct')
        if (pct) pct.textContent = `${String(Math.round(s * 100)).padStart(3, ' ')} %`
        const st = s >= 1 ? 'ok' : s > 0 ? 'run' : 'wait'
        if (el.dataset.state !== st) {
          el.dataset.state = st
          const lab = el.querySelector<HTMLElement>('.ti-state')
          if (lab) lab.textContent = st === 'ok' ? 'OK' : st === 'run' ? 'EN COURS' : 'EN ATTENTE'
          if (st === 'ok' && last !== -1) click(0.5)
        }
      })
      const w = Math.round(p * 8)
      if (week.current) week.current.textContent = pad2(w)
      if (cursor.current) cursor.current.style.left = `${p * 100}%`
      done.current?.setAttribute('data-on', p >= 1 ? '1' : '')
      last = p
    }
    render()
    if (mobile) {
      window.addEventListener('scroll', render, { passive: true })
      return () => window.removeEventListener('scroll', render)
    }
    return onProgress((id) => id === 'installation' && render())
  }, [steps.length])

  const who = slug(ready ? company : '')

  return (
    <div className="inst">
      <div className="inst-track" data-pin="installation">
        <div className="inst-stage">
          <div className="inst-head">
            {label}
            <h2 id="t-inst" className="title">{title}</h2>
            <div className="mono-caps chap-note">{note}</div>
          </div>
          <div className="term-win" role="group" aria-label="Étapes d’installation">
            <header className="term-tb mono-caps">
              <i className="dw-dot is-close" aria-hidden="true" />
              <i className="dw-dot" aria-hidden="true" />
              <i className="dw-dot" aria-hidden="true" />
              <span>install · {name}</span>
              <span className="term-tb-r">zsh · 120×32</span>
            </header>
            <ol className="term-list">
              {steps.map((s, i) => (
                <li key={s.cmd} ref={(el) => { if (el) rows.current[i] = el }} className="ti" data-state="wait">
                  <code className="mono ti-cmd"><span className="ti-ps">$</span> adat {s.cmd} --client {who}</code>
                  <div className="ti-row">
                    <span className="ti-bar" aria-hidden="true"><i /></span>
                    <span className="mono ti-pct">{'  0'} %</span>
                    <span className="mono-caps ti-state">EN ATTENTE</span>
                  </div>
                  <div className="ti-meta">
                    <b>{s.title}</b>
                    <span className="mono-caps ti-time">{s.time}</span>
                  </div>
                  <p className="mono ti-out">→ livrable : {s.out}</p>
                </li>
              ))}
            </ol>
            <div className="term-foot">
              <div className="term-weeks mono-caps">
                <span>Semaine <b ref={week}>00</b> / 08</span>
                <span className="term-rail" aria-hidden="true"><span ref={cursor} className="term-cur" /></span>
              </div>
              <p ref={done} className="mono term-done">✓ {name} est prêt. Votre équipe se connecte.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="plans-wrap">
        <p className="mono-caps plans-k">Licences · prix HT · <span>Pour {n} module{n > 1 ? 's' : ''}, nous recommandons {pick}</span></p>
        <div className="plans" aria-label="Licences">
          {plans.map((p) => (
            <article key={p.name} className={`plan${p.name === pick ? ' is-hl' : ''}`}>
              <p className="mono-caps">{p.name === pick ? 'Recommandée pour vous' : 'Licence'}</p>
              <h3>{p.name}</h3>
              <p className="plan-month"><b>{p.month}</b> <span className="mono-caps">HT / mois</span></p>
              <p className="mono-caps plan-setup">Mise en service {p.setup} HT</p>
              <p className="plan-for">{p.for}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}
