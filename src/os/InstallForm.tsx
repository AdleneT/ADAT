'use client'
// 06 · Boîte de dialogue système : la demande part avec le récapitulatif de l'OS composé.
import { useActionState, useEffect, useState } from 'react'
import { sendLead, type LeadResult } from '@/app/actions/lead'
import { useOS, osName } from '@/store/os'
import { moduleById } from '@/data/modules'
import { sectorById } from '@/data/sectors'
import { click, bootTone } from '@/engine/audio'

export function InstallForm() {
  const [state, action, pending] = useActionState<LeadResult | null, FormData>(sendLead, null)
  const company = useOS((s) => s.company)
  const sector = useOS((s) => s.sector)
  const modules = useOS((s) => s.modules)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  useEffect(() => {
    if (state?.ok) bootTone()
  }, [state])

  const name = osName(ready ? company : '')
  const mods = (ready ? modules : sectorById('generic').modules).map((m) => moduleById(m).name)

  if (state?.ok) {
    return (
      <div className="sysdlg is-done" role="status">
        <header className="sysdlg-tb mono-caps"><i /><i /><i /><span>install.log</span></header>
        <div className="sysdlg-body">
          <p className="mono">[ OK ] request queued</p>
          <p className="mono">[ OK ] rebooting {name.toLowerCase().replace(/\s+/g, '-')}</p>
          <h3 className="sysdlg-h">{state.message}</h3>
        </div>
      </div>
    )
  }

  return (
    <form className="sysdlg" action={action} noValidate>
      <header className="sysdlg-tb mono-caps"><i /><i /><i /><span>Installer {name}</span></header>
      <div className="sysdlg-body">
        <p className="sysdlg-h">{name} est prêt à être installé.</p>
        <div className="sysdlg-recap mono-caps" aria-label="Récapitulatif">
          <span>Secteur : {sectorById(ready ? sector : 'generic').label}</span>
          <span>Modules ({mods.length}) : {mods.join(', ')}</span>
        </div>
        <div className="sysdlg-fields">
          <label>
            <span className="mono-caps">Nom</span>
            <input id="lead-name" name="name" autoComplete="name" required aria-invalid={!!state?.errors?.name} aria-describedby="lead-name-e" />
            <em id="lead-name-e">{state?.errors?.name}</em>
          </label>
          <label>
            <span className="mono-caps">E-mail professionnel</span>
            <input id="lead-email" name="email" type="email" autoComplete="email" required aria-invalid={!!state?.errors?.email} aria-describedby="lead-email-e" />
            <em id="lead-email-e">{state?.errors?.email}</em>
          </label>
          <label>
            <span className="mono-caps">Taille d’équipe</span>
            <select id="lead-team" name="team" defaultValue="" required aria-invalid={!!state?.errors?.team} aria-describedby="lead-team-e">
              <option value="" disabled>Choisir</option>
              <option value="1-5">1 à 5 personnes</option>
              <option value="6-20">6 à 20 personnes</option>
              <option value="21-50">21 à 50 personnes</option>
              <option value="51-200">51 à 200 personnes</option>
              <option value="200+">Plus de 200</option>
            </select>
            <em id="lead-team-e">{state?.errors?.team}</em>
          </label>
          <label className="full">
            <span className="mono-caps">Message (facultatif)</span>
            <textarea id="lead-message" name="message" rows={3} placeholder="Votre activité, vos outils actuels, ce qui vous fait perdre du temps." />
          </label>
        </div>
        <input type="hidden" name="company" value={ready ? company : ''} />
        <input type="hidden" name="sector" value={ready ? sector : ''} />
        <input type="hidden" name="modules" value={mods.join(', ')} />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <div className="sysdlg-actions">
          <p className="mono-caps" role="status">{state && !state.ok ? state.message : 'Réponse sous 24 h ouvrées.'}</p>
          <button type="submit" className="key key-signal" disabled={pending} onClick={() => click()} data-cursor="link">
            {pending ? 'Installation…' : `Installer ${name}`} <kbd>↵</kbd>
          </button>
        </div>
      </div>
    </form>
  )
}
