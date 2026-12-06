'use client'
// Une seule horloge : le ticker GSAP. Lenis lisse le scroll et avance depuis ce ticker ;
// ScrollTrigger traduit le scroll en progression par chapitre (data-track sur chaque piste).
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { CHAPTERS } from '@/data/chapters'
import { setProgress } from './progress'
import { useOS, type Chapter } from '@/store/os'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null
const tick = (t: number) => lenis?.raf(t * 1000)

export function startScroll(reduced: boolean): () => void {
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 })
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
  }

  const triggers = CHAPTERS.filter((c) => c.n > 0).map((c) =>
    ScrollTrigger.create({
      trigger: `[data-track="${c.id}"]`,
      start: 'top 50%',
      end: 'bottom 50%',
      onUpdate: (s) => setProgress(c.id, s.progress),
      onToggle: (s) => {
        if (s.isActive) useOS.getState().setChapter(c.n as Chapter)
      },
    }),
  )

  ScrollTrigger.refresh()
  if (useOS.getState().chapter === 0) useOS.getState().setChapter(1)

  return () => {
    triggers.forEach((t) => t.kill())
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

export function lockScroll(locked: boolean): void {
  if (lenis) (locked ? lenis.stop() : lenis.start())
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function scrollToChapter(id: string): void {
  const el = document.querySelector<HTMLElement>(`[data-track="${id}"]`)
  if (!el) return
  if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: 'auto' })
}
