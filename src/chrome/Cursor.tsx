'use client'
// Curseur par défaut du navigateur (voulu par Rade). Ce composant ne fait plus que
// suivre le pointeur pour les légers effets de parallaxe.
import { useEffect } from 'react'
import { pointer } from '@/engine/progress'

export function Cursor() {
  useEffect(() => {
    const move = (e: PointerEvent) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.nx = e.clientX / window.innerWidth - 0.5
      pointer.ny = e.clientY / window.innerHeight - 0.5
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return null
}
