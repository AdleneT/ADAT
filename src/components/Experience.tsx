'use client'
// Racine client : boot, moteur de scroll, chrome persistant (barre système, curseur, grain, Spotlight), raccourcis.
import { useCallback, useEffect, useRef, useState } from 'react'
import { Boot } from '@/chapters/00-boot/Boot'
import { SystemBar } from '@/chrome/SystemBar'
import { Cursor } from '@/chrome/Cursor'
import { Grain } from '@/chrome/Grain'
import { Spotlight } from '@/chrome/Spotlight'
import { CutMarks } from '@/chrome/CutMarks'
import { startKeyboard } from '@/engine/keyboard'
import { prefersReducedMotion } from '@/engine/quality'
import { deny } from '@/engine/audio'
import { useOS, osName } from '@/store/os'

type ScrollEngine = typeof import('@/engine/scroll')

export function Experience() {
  const [booting, setBooting] = useState(true)
  const [spot, setSpot] = useState(false)
  const [toast, setToast] = useState('')
  const engine = useRef<ScrollEngine | null>(null)

  const onEngine = useCallback((m: ScrollEngine) => {
    engine.current = m
    m.lockScroll(true)
  }, [])

  const onDone = useCallback(() => setBooting(false), [])

  useEffect(() => {
    document.documentElement.classList.add('is-booting')
    return () => document.documentElement.classList.remove('is-booting')
  }, [])

  useEffect(() => {
    if (booting) return
    document.documentElement.classList.remove('is-booting')
    const m = engine.current
    if (!m) return
    m.lockScroll(false)
    window.scrollTo(0, 0)
    return m.startScroll(prefersReducedMotion())
  }, [booting])

  useEffect(
    () =>
      startKeyboard({
        onSpotlight: () => setSpot((s) => !s),
        onSudo: () => {
          deny()
          document.documentElement.classList.remove('is-shaking')
          void document.documentElement.offsetWidth
          document.documentElement.classList.add('is-shaking')
          setToast(`sudo : permission refusée. Seul l’administrateur de ${osName(useOS.getState().company)} peut faire ça. Demandez une démo pour le devenir.`)
        },
      }),
    [],
  )

  useEffect(() => {
    if (!toast) return
    const id = window.setTimeout(() => setToast(''), 4200)
    return () => window.clearTimeout(id)
  }, [toast])

  return (
    <>
      <SystemBar onSpotlight={() => setSpot(true)} />
      <CutMarks />
      <Grain />
      <Cursor />
      <Spotlight open={spot} onClose={() => setSpot(false)} />
      {toast && (
        <div className="toast mono" role="status">
          <span className="sig">[DENY]</span> {toast}
        </div>
      )}
      {booting && <Boot onEngine={onEngine} onDone={onDone} />}
    </>
  )
}
