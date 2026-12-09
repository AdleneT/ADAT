'use client'
// Spotlight (⌘K) : sauter à un chapitre au clavier. Flèches pour choisir, Entrée pour aller.
import { useEffect, useMemo, useRef, useState } from 'react'
import { CHAPTERS, pad2 } from '@/data/chapters'
import { scrollToChapter } from '@/engine/scroll'
import { click } from '@/engine/audio'

export function Spotlight({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null)
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const items = useMemo(
    () => CHAPTERS.filter((c) => c.n > 0 && `${c.name} ${c.title} ${c.code}`.toLowerCase().includes(q.toLowerCase())),
    [q],
  )

  useEffect(() => {
    const d = dlg.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      setQ('')
      setSel(0)
    } else if (!open && d.open) d.close()
  }, [open])

  const go = (id: string) => {
    click()
    onClose()
    window.setTimeout(() => scrollToChapter(id), 60)
  }

  return (
    <dialog
      ref={dlg}
      className="spotlight"
      aria-label="Aller à un chapitre"
      onClose={onClose}
      onClick={(e) => e.target === dlg.current && onClose()}
    >
      <div className="spot-in">
        <label className="spot-q">
          <span className="mono-caps">Aller à</span>
          <input
            id="spotlight-q"
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setSel(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSel((s) => Math.min(items.length - 1, s + 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSel((s) => Math.max(0, s - 1))
              } else if (e.key === 'Enter' && items[sel]) go(items[sel].id)
            }}
            placeholder="Bureau, noyau, installation…"
            aria-controls="spot-list"
            aria-activedescendant={items[sel] ? `spot-${items[sel].id}` : undefined}
          />
        </label>
        <ul id="spot-list" role="listbox" className="spot-list">
          {items.map((c, i) => (
            <li key={c.id} id={`spot-${c.id}`} role="option" aria-selected={i === sel}>
              <button type="button" onClick={() => go(c.id)} onMouseEnter={() => setSel(i)} data-cursor="link">
                <span className="mono-caps">{pad2(c.n)}/06 · {c.code}</span>
                <b>{c.name}</b>
                <kbd className="mono-caps">{c.n}</kbd>
              </button>
            </li>
          ))}
          {!items.length && <li className="spot-empty mono-caps">Aucun chapitre ne correspond.</li>}
        </ul>
        <p className="spot-foot mono-caps">↑ ↓ choisir · Entrée aller · Échap fermer · 1 à 6 depuis la page</p>
      </div>
    </dialog>
  )
}
