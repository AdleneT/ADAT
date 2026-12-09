'use client'
// Aperçu du bureau de l'OS, alimenté par les données du secteur choisi au boot.
import { useEffect, useState } from 'react'
import { useOS, osName } from '@/store/os'
import { sectorById, formatKpi } from '@/data/sectors'
import { moduleById } from '@/data/modules'

const eur = (n: number) => `${new Intl.NumberFormat('fr-FR').format(n)} €`

export function DesktopPreview() {
  const sectorId = useOS((s) => s.sector)
  const company = useOS((s) => s.company)
  const modules = useOS((s) => s.modules)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  const s = sectorById(ready ? sectorId : 'generic')
  const mods = ready ? modules : s.modules

  return (
    <div className="os-desk" aria-label={`Bureau de ${osName(ready ? company : '')}, exemple ${s.label}`} role="img">
      <div className="os-menubar mono-caps">
        <b>{osName(ready ? company : '')}</b>
        <span>Fichier</span>
        <span>Édition</span>
        <span>Fenêtre</span>
        <span className="r">{s.label}</span>
      </div>
      <div className="os-body">
        <section className="os-win os-pipe">
          <header className="os-tb mono-caps"><i /><i /><i /><span>Pipeline</span></header>
          <div className="os-cols">
            {s.stages.map((st, i) => (
              <div key={st} className="os-col">
                <h4 className="mono-caps">{st}</h4>
                {s.deals.filter((d) => d.stage === i).map((d) => (
                  <article key={d.title} className={`os-card${i === 3 ? ' is-won' : ''}`}>
                    <b>{d.title}</b>
                    <small>{d.client}</small>
                    <span className="mono">{eur(d.amount)}</span>
                  </article>
                ))}
              </div>
            ))}
          </div>
        </section>
        <aside className="os-side">
          <section className="os-win">
            <header className="os-tb mono-caps"><i /><i /><i /><span>Indicateurs</span></header>
            <div className="os-kpis">
              {s.kpis.map((k) => (
                <div key={k.label}>
                  <small className="mono-caps">{k.label}</small>
                  <b>{formatKpi(k)}</b>
                </div>
              ))}
            </div>
          </section>
          <section className="os-win">
            <header className="os-tb mono-caps"><i /><i /><i /><span>Aujourd’hui</span></header>
            <ul className="os-agenda">
              {s.agenda.map((a) => (
                <li key={a.time}><time className="mono">{a.time}</time>{a.title}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
      <nav className="os-dock" aria-label="Modules installés">
        {mods.map((m) => (
          <span key={m} className="mono-caps" title={moduleById(m).name}>{moduleById(m).name.slice(0, 2)}</span>
        ))}
      </nav>
    </div>
  )
}
