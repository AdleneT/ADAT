'use server'
// Demande de démo : validation Zod, envoi par Resend. Variables Vercel : RESEND_API_KEY, CONTACT_TO, CONTACT_FROM (optionnelle).
import { z } from 'zod'
import { Resend } from 'resend'

const Lead = z.object({
  name: z.string().trim().min(2, 'Indiquez votre nom.').max(80),
  email: z.email('Indiquez un e-mail professionnel valide.').max(120),
  team: z.enum(['1-5', '6-20', '21-50', '51-200', '200+'], { message: 'Choisissez la taille de votre équipe.' }),
  message: z.string().trim().max(2000).optional().default(''),
  company: z.string().trim().max(32).optional().default(''),
  sector: z.string().trim().max(32).optional().default(''),
  modules: z.string().trim().max(400).optional().default(''),
  website: z.string().max(200).optional().default(''), // pot de miel anti-robots : rempli = robot, réponse neutre
})

export interface LeadResult {
  ok: boolean
  message: string
  values?: { name: string; email: string; team: string; message: string }
  errors?: Partial<Record<'name' | 'email' | 'team', string>>
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

export async function sendLead(_prev: LeadResult | null, form: FormData): Promise<LeadResult> {
  const raw = Object.fromEntries(form)
  const str = (k: string) => (typeof raw[k] === 'string' ? (raw[k] as string).slice(0, 2000) : '')
  // Renvoyées au formulaire pour qu'une erreur ne vide pas les champs (React réinitialise le formulaire après l'action).
  const values = { name: str('name'), email: str('email'), team: str('team'), message: str('message') }
  const parsed = Lead.safeParse(raw)
  if (!parsed.success) {
    const errors: LeadResult['errors'] = {}
    for (const i of parsed.error.issues) {
      const k = i.path[0]
      if (k === 'name' || k === 'email' || k === 'team') errors[k] ??= i.message
    }
    return { ok: false, message: 'Vérifiez les champs signalés.', errors, values }
  }
  const d = parsed.data
  if (d.website) return { ok: true, message: 'Demande reçue.' }

  const key = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO
  if (!key || !to) {
    return { ok: false, message: 'La prise de contact en ligne arrive très bientôt. L’envoi n’est pas encore branché.', values }
  }

  const os = `${d.company || 'ADAT'} OS`
  const lines = [
    ['Nom', d.name],
    ['E-mail', d.email],
    ['Équipe', d.team],
    ['Entreprise', d.company || 'non renseignée'],
    ['Secteur', d.sector || 'non renseigné'],
    ['Modules choisis', d.modules || 'aucun'],
  ]
  try {
    const resend = new Resend(key)
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM ?? 'ADAT <onboarding@resend.dev>',
      to: [to],
      replyTo: d.email,
      subject: `Demande de démo · ${os}`,
      text: `${lines.map(([k, v]) => `${k} : ${v}`).join('\n')}\n\n${d.message}`,
      html: `<h2>Demande de démo · ${esc(os)}</h2><table>${lines.map(([k, v]) => `<tr><td><b>${esc(k ?? '')}</b></td><td>${esc(v ?? '')}</td></tr>`).join('')}</table><p>${esc(d.message).replace(/\n/g, '<br>')}</p>`,
    })
    if (error) throw new Error(error.message)
    return { ok: true, message: `${os} est en file d’installation. Nous revenons vers vous sous 24 h ouvrées.` }
  } catch {
    return { ok: false, message: 'L’envoi a échoué. Réessayez dans un instant.', values }
  }
}
