'use client'
// Réticule custom : il suit le pointeur et change de forme selon data-cursor (link, drag, window, gl).
// Coordonnées affichées en coin. Désactivé au toucher et sans pointeur fin.
import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { pointer } from '@/engine/progress'

export function Cursor() {
  const ring = useRef<HTMLDivElement>(null)
  const coords = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const el = ring.current
    if (!el || !fine) return
    document.documentElement.classList.add('has-cursor')
    const xTo = gsap.quickTo(el, 'x', { duration: 0.18, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.18, ease: 'power3.out' })
    let last: string | null = null
    const move = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.nx = e.clientX / window.innerWidth - 0.5
      pointer.ny = e.clientY / window.innerHeight - 0.5
      xTo(e.clientX)
      yTo(e.clientY)
      if (coords.current) coords.current.textContent = `X ${String(Math.round(e.clientX)).padStart(4, '0')} · Y ${String(Math.round(e.clientY)).padStart(4, '0')}`
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor], a, button, input, textarea, select, label')
      const mode = t ? t.dataset.cursor ?? (t.matches('input, textarea') ? 'text' : 'link') : ''
      if (mode !== last) {
        el.dataset.mode = mode
        last = mode
      }
    }
    const down = () => el.classList.add('is-down')
    const up = () => el.classList.remove('is-down')
    const leave = () => el.classList.add('is-hidden')
    const enter = () => el.classList.remove('is-hidden')
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
    }
  }, [])

  return (
    <>
      <div ref={ring} className="cursor" aria-hidden="true">
        <i className="cursor-h" />
        <i className="cursor-v" />
        <i className="cursor-box" />
      </div>
      <span ref={coords} className="coords mono-caps" aria-hidden="true">X 0000 · Y 0000</span>
    </>
  )
}
