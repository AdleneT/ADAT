'use client'
// 00 · BOOT — journal de démarrage mono, barre de progression du VRAI chargement
// (polices, moteur de scroll, sonde GPU, physique, rendu 3D, état sauvegardé), puis invite nom + secteur.
import { useEffect, useRef, useState, type FormEvent } from 'react'
import gsap from 'gsap'
import { useOS, osName } from '@/store/os'
import { SECTORS, type SectorId } from '@/data/sectors'
import { detectQuality, prefersReducedMotion } from '@/engine/quality'
import { bootTone, click, whoosh } from '@/engine/audio'

interface Task {
  id: string
  label: string
  run: () => Promise<unknown>
  optional?: boolean
}

interface LogLine {
  id: string
  label: string
  ms: number
  ok: boolean
}

const hydrated = () =>
  new Promise<void>((res) => {
    if (useOS.persist.hasHydrated()) return res()
    const off = useOS.persist.onFinishHydration(() => {
      off()
      res()
    })
  })

export function Boot({ onEngine, onDone }: { onEngine: (m: typeof import('@/engine/scroll')) => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const logRef = useRef<HTMLOListElement>(null)
  const [lines, setLines] = useState<LogLine[]>([])
  const [done, setDone] = useState(0)
  const [total, setTotal] = useState(7)
  const [phase, setPhase] = useState<'load' | 'prompt' | 'resume'>('load')
  const [name, setName] = useState('')
  const [sector, setSector] = useState<SectorId>('generic')
  const booted = useOS((s) => s.booted)
  const company = useOS((s) => s.company)

  useEffect(() => {
    let alive = true
    const tasks: Task[] = [
      { id: 'fonts', label: 'mounting fonts.sys', run: () => document.fonts.ready },
      { id: 'state', label: 'restoring session.db', run: hydrated },
      { id: 'scroll', label: 'loading scroll.drv', run: () => import('@/engine/scroll').then((m) => alive && onEngine(m)) },
      { id: 'gpu', label: 'probing gpu.tier', run: () => detectQuality().then((q) => alive && useOS.getState().setQuality(q)) },
      { id: 'sectors', label: 'indexing sectors.db', run: () => import('@/data/sectors') },
    ]
    // Sur grand écran, la physique et le moteur 3D se préchargent pendant le boot ; sur téléphone, à la demande.
    if (window.matchMedia('(min-width: 861px)').matches && !prefersReducedMotion()) {
      tasks.push(
        { id: 'physics', label: 'mounting physics.sys', run: () => import('matter-js'), optional: true },
        { id: 'render', label: 'compiling render.gl', run: () => import('three/webgpu'), optional: true },
      )
    }
    setTotal(tasks.length)
    const t0 = performance.now()
    tasks.forEach((t) => {
      const s = performance.now()
      t.run()
        .then(() => true)
        .catch(() => !!t.optional)
        .then((ok) => {
          if (!alive) return
          const ms = Math.round(performance.now() - s)
          setLines((l) => [...l, { id: t.id, label: t.label, ms, ok }])
          setDone((d) => d + 1)
        })
    })
    return () => {
      alive = false
      void t0
    }
  }, [onEngine])

  useEffect(() => {
    if (done < total || phase !== 'load') return
    const id = window.setTimeout(() => {
      setPhase(useOS.getState().booted ? 'resume' : 'prompt')
      bootTone()
    }, 380)
    return () => window.clearTimeout(id)
  }, [done, total, phase])

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [lines])

  const exit = () => {
    whoosh()
    const el = root.current
    if (!el || prefersReducedMotion()) return onDone()
    gsap
      .timeline({ onComplete: onDone })
      .to(el.querySelector('.boot-panel'), { y: -24, opacity: 0, duration: 0.35, ease: 'power2.in' })
      .to(el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' }, '<0.1')
  }

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    click()
    useOS.getState().boot(name, sector)
    exit()
  }

  const pct = Math.round((done / total) * 100)

  return (
    <div ref={root} className="boot" role="dialog" aria-modal="true" aria-labelledby="boot-title">
      <div className="boot-grid" aria-hidden="true" />
      <div className="boot-head mono-caps">
        <span>ADAT/BIOS v1.0</span>
        <span>SYS.BOOT · 00/06</span>
      </div>

      <div className="boot-panel">
        <div className="boot-meter">
          <span className="boot-pct" aria-hidden="true">{String(pct).padStart(3, '0')}</span>
          <div className="boot-bar" role="progressbar" aria-label="Chargement du système" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <i style={{ transform: `scaleX(${done / total})` }} />
            {Array.from({ length: total + 1 }, (_, i) => (
              <b key={i} style={{ left: `${(i / total) * 100}%` }} />
            ))}
          </div>
        </div>

        <ol ref={logRef} className="boot-log mono" aria-live="polite">
          <li className="dim">ADAT kernel 1.0 · système d’exploitation pour entreprises</li>
          {lines.map((l) => (
            <li key={l.id}>
              <span className={l.ok ? 'ok' : 'skip'}>[{l.ok ? ' OK ' : 'SKIP'}]</span> {l.label}
              <span className="dots" aria-hidden="true" />
              <span className="ms">{l.ms} ms</span>
            </li>
          ))}
          {phase !== 'load' && <li className="ok-line"><span className="ok">[ OK ]</span> system ready</li>}
        </ol>

        {phase === 'prompt' && (
          <form className="boot-prompt" onSubmit={submit}>
            <h1 id="boot-title" className="boot-q">Nom de votre entreprise&nbsp;?</h1>
            <label className="boot-input">
              <span className="mono-caps" aria-hidden="true">&gt;</span>
              <input
                id="boot-company"
                name="company"
                autoFocus
                autoComplete="organization"
                maxLength={32}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Atelier Morel"
                aria-label="Nom de votre entreprise"
              />
            </label>
            <fieldset className="boot-sectors">
              <legend className="mono-caps">Secteur</legend>
              {SECTORS.map((s) => (
                <label key={s.id} className="chip" data-cursor="link">
                  <input type="radio" name="sector" value={s.id} checked={sector === s.id} onChange={() => { setSector(s.id); click(0.6) }} />
                  <span>{s.label}</span>
                </label>
              ))}
            </fieldset>
            <div className="boot-actions">
              <button type="submit" className="key key-signal" data-cursor="link">
                Démarrer {name.trim() ? osName(name.trim()) : 'mon OS'} <kbd>↵</kbd>
              </button>
              <button type="button" className="key" onClick={() => { setName(''); setSector('generic'); useOS.getState().boot('', 'generic'); click(); exit() }} data-cursor="link">
                Passer
              </button>
            </div>
          </form>
        )}

        {phase === 'resume' && (
          <div className="boot-prompt">
            <h1 id="boot-title" className="boot-q">Bon retour sur {osName(company)}.</h1>
            <div className="boot-actions">
              <button type="button" className="key key-signal" autoFocus onClick={() => { click(); exit() }} data-cursor="link">
                Reprendre <kbd>↵</kbd>
              </button>
              <button type="button" className="key" onClick={() => { click(); setName(company); setPhase('prompt') }} data-cursor="link">
                Changer d’entreprise
              </button>
            </div>
          </div>
        )}
        {phase === 'load' && <h1 id="boot-title" className="sr-only">Démarrage du système</h1>}
      </div>

      <div className="boot-foot mono-caps">
        <span>{done}/{total} modules</span>
        <span>{booted ? osName(company) : 'Session invitée'}</span>
      </div>
    </div>
  )
}
