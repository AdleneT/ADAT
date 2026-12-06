'use client'
// Configurateur au toucher : chaque cartouche s'installe ou se retire du dock de l'OS du visiteur.
// (La version glisser-déposer avec reconstruction animée arrive avec le chapitre 03.)
import { useEffect, useState } from 'react'
import { useOS, MAX_MODULES } from '@/store/os'
import { MODULES } from '@/data/modules'
import { click } from '@/engine/audio'

export function ModuleShelf() {
  const modules = useOS((s) => s.modules)
  const install = useOS((s) => s.install)
  const uninstall = useOS((s) => s.uninstall)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const on = (id: (typeof MODULES)[number]['id']) => ready && modules.includes(id)
  const n = ready ? modules.length : 4

  return (
    <div className="shelf">
      <p className="shelf-count mono-caps" aria-live="polite">
        Modules installés : <b>{String(n).padStart(2, '0')}/{MAX_MODULES}</b>
      </p>
      <ul className="shelf-grid">
        {MODULES.map((m) => (
          <li key={m.id}>
            <button
              type="button"
              className="cart"
              aria-pressed={on(m.id)}
              onClick={() => {
                click(on(m.id) ? 0.7 : 1)
                if (on(m.id)) uninstall(m.id)
                else install(m.id)
              }}
              data-cursor="link"
            >
              <span className="cart-top mono-caps">
                <span>{m.code}</span>
                <span className="cart-led" aria-hidden="true" />
              </span>
              <b className="cart-name">{m.name}</b>
              <span className="cart-line">{m.line}</span>
              <span className="cart-spec mono-caps">{m.spec.join(' · ')}</span>
              <span className="cart-state mono-caps">{on(m.id) ? 'Installé' : 'Installer'}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
