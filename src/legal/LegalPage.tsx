// Gabarit des pages juridiques : lisible, imprimable, sans animation ni script.
import Link from 'next/link'
import { LEGAL_DATE, LEGAL_DATE_ISO, LEGAL_PAGES, EDITOR, type Processor } from '@/data/legal'

export function LegalPage({ path, title, intro, children }: { path: string; title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <a className="skip mono-caps" href="#texte">Aller au texte</a>
      <header className="legal-top">
        <Link href="/" className="legal-brand"><i className="sig-dot" aria-hidden="true" /> ADAT</Link>
        <nav aria-label="Documents juridiques" className="legal-nav">
          {LEGAL_PAGES.map((p) => (
            <Link key={p.href} href={p.href} aria-current={p.href === path ? 'page' : undefined}>{p.label}</Link>
          ))}
        </nav>
      </header>
      <main id="texte" className="legal">
        <p className="legal-kicker mono-caps">Mise en conformité juridique d’ADAT</p>
        <h1>{title}</h1>
        <p className="legal-date">En vigueur au <time dateTime={LEGAL_DATE_ISO}>{LEGAL_DATE}</time>.</p>
        {intro && <div className="legal-intro">{intro}</div>}
        {children}
      </main>
      <footer className="statusbar mono-caps legal-foot">
        <span>ADAT · CRM sur mesure en marque blanche</span>
        {LEGAL_PAGES.map((p) => <Link key={p.href} href={p.href}>{p.label}</Link>)}
        <Link href="/">Retour au site</Link>
      </footer>
    </>
  )
}

// Valeur d'éditeur ou mention visible « à compléter » : on n'invente jamais ces informations.
export function Fill({ v, label }: { v: string | null; label: string }) {
  return v ? <>{v}</> : <mark className="legal-todo">[{label} à compléter]</mark>
}

export function EditorName() {
  return <Fill v={EDITOR.name} label="raison sociale de l’éditeur" />
}

export function Contact() {
  return EDITOR.email ? <a href={`mailto:${EDITOR.email}`}>{EDITOR.email}</a> : <Fill v={null} label="adresse e-mail de contact" />
}

export function PrivacyContact() {
  const m = EDITOR.dpoEmail ?? EDITOR.email
  return m ? <a href={`mailto:${m}`}>{m}</a> : <Fill v={null} label="adresse e-mail pour les données personnelles" />
}

export function ProcessorTable({ rows, caption }: { rows: Processor[]; caption: string }) {
  return (
    <div className="legal-table is-cards">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr><th scope="col">Prestataire</th><th scope="col">Rôle</th><th scope="col">Lieu des données</th><th scope="col">Encadrement</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}><th scope="row">{r.name}</th><td data-l="Rôle">{r.role}</td><td data-l="Lieu des données">{r.location}</td><td data-l="Encadrement">{r.transfer}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
