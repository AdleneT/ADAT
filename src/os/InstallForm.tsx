'use client'
// 06 · Boîte de dialogue système : la demande part avec le récapitulatif de l'OS composé.
import { useActionState, useEffect, useState } from 'react'
import { sendLead, type LeadResult } from '@/app/actions/lead'
import { useOS, osName } from '@/store/os'
import { moduleById } from '@/data/modules'
import { sectorById } from '@/data/sectors'
import { click, bootTone } from '@/engine/audio'
import { scrollToChapter } from '@/engine/scroll'
import { prefersReducedMotion } from '@/engine/quality'

export function InstallForm() {
  const [state, action, pending] = useActionState<LeadResult | null, FormData>(sendLead, null)
  const company = useOS((s) => s.company)
  const sector = useOS((s) => s.sector)
  const modules = useOS((s) => s.modules)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])
  // Séquence de redémarrage après l'envoi, puis l'écran final.
  const [phase, setPhase] = useState<'form' | 'reboot' | 'done'>('form')
  useEffect(() => {
    if (!state?.ok) return
    if (prefersReducedMotion()) { setPhase('done'); return }
    setPhase('reboot')
    bootTone()
    const t = setTimeout(() => setPhase('done'), 2600)
    return () => clearTimeout(t)
  }, [state])

  const name = osName(ready ? company : '')
  const mods = (ready ? modules : sectorById('generic').modules).map((m) => moduleById(m).name)

  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')

  if (state?.ok && phase === 'reboot') {
    return (
      <div className="reboot" role="status" aria-label="Redémarrage">
        <div className="reboot-log mono">
          <p>[ OK ] demande transmise à l’équipe ADAT</p>
          <p>[ OK ] dossier créé : {slug}</p>
          <p>[ OK ] modules joints : {mods.length}</p>
          <p>[ .. ] redémarrage de {name}</p>
        </div>
        <span className="reboot-bar" aria-hidden="true"><i /></span>
      </div>
    )
  }

  if (state?.ok) {
    return (
      <div className="sysdlg is-done" role="status">
        <header className="sysdlg-tb mono-caps"><i /><i /><i /><span>install.log</span></header>
        <div className="sysdlg-body">
          <p className="mono">[ OK ] request queued</p>
          <p className="mono">[ OK ] reboot {slug} · terminé</p>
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
        <div className="sysdlg-recap" aria-label="Récapitulatif joint à la demande">
          <p className="mono-caps">Secteur : {sectorById(ready ? sector : 'generic').label} · {mods.length} module{mods.length > 1 ? 's' : ''} joint{mods.length > 1 ? 's' : ''}</p>
          <ul>{mods.map((m) => <li key={m} className="mono-caps">{m}</li>)}</ul>
          <button type="button" className="sysdlg-edit mono-caps" onClick={() => { click(); scrollToChapter('sur-mesure') }} data-cursor="link">Modifier les modules</button>
        </div>
        <div className="sysdlg-fields">
          <label>
            <span className="mono-caps">Nom</span>
            <input id="lead-name" name="name" autoComplete="name" defaultValue={state?.values?.name} required aria-invalid={!!state?.errors?.name} aria-describedby="lead-name-e" />
            <em id="lead-name-e">{state?.errors?.name}</em>
          </label>
          <label>
            <span className="mono-caps">E-mail professionnel</span>
            <input id="lead-email" name="email" type="email" autoComplete="email" defaultValue={state?.values?.email} required aria-invalid={!!state?.errors?.email} aria-describedby="lead-email-e" />
            <em id="lead-email-e">{state?.errors?.email}</em>
          </label>
          <label>
            <span className="mono-caps">Taille d’équipe</span>
            <select id="lead-team" name="team" defaultValue={state?.values?.team ?? ""} key={state?.values?.team ?? "t"} required aria-invalid={!!state?.errors?.team} aria-describedby="lead-team-e">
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
            <textarea id="lead-message" name="message" rows={3} defaultValue={state?.values?.message} placeholder="Votre activité, vos outils actuels, ce qui vous fait perdre du temps." />
          </label>
        </div>
        <p className="sysdlg-legal">Ces informations servent uniquement à répondre à votre demande et à préparer la démonstration. Elles sont gardées 3 ans au plus sans suite. Vos droits : <a href="/confidentialite">politique de confidentialité</a>.</p>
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
