'use client'
// Raccourcis : ⌘K / Ctrl+K ouvre le Spotlight, 1 à 6 sautent aux chapitres, « sudo » déclenche l'easter egg.
import { CHAPTERS } from '@/data/chapters'
import { scrollToChapter } from './scroll'

export interface KeyHandlers {
  onSpotlight: () => void
  onSudo: () => void
}

const typing = (t: EventTarget | null): boolean =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))

export function startKeyboard(h: KeyHandlers): () => void {
  let buf = ''
  const onKey = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      h.onSpotlight()
      return
    }
    if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
    if (/^[1-6]$/.test(e.key)) {
      const c = CHAPTERS[Number(e.key)]
      if (c) scrollToChapter(c.id)
      return
    }
    if (e.key.length === 1) {
      buf = (buf + e.key.toLowerCase()).slice(-4)
      if (buf === 'sudo') {
        buf = ''
        h.onSudo()
      }
    }
  }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
}
