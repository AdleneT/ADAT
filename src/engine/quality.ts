'use client'
// Trois niveaux de qualité selon le GPU, plus un niveau statique pour le mouvement réduit.
import type { Quality } from '@/store/os'

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export async function detectQuality(): Promise<Quality> {
  if (prefersReducedMotion()) return 'static'
  try {
    const { getGPUTier } = await import('detect-gpu')
    const t = await getGPUTier({ failIfMajorPerformanceCaveat: false })
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (t.tier >= 3 && !coarse) return 'high'
    if (t.tier >= 2 && !coarse) return 'mid'
    return 'low'
  } catch {
    return 'mid'
  }
}
