import { Chapters } from '@/chapters/static/Chapters'
import { Experience } from '@/components/Experience'

export default function Page() {
  return (
    <>
      <a className="skip mono-caps" href="#desktop">Aller au contenu</a>
      <Experience />
      <main id="scene" className="scene">
        <Chapters />
      </main>
      <footer className="statusbar mono-caps" role="contentinfo">
        <span>ADAT · CRM sur mesure en marque blanche</span>
        <span className="statusbar-sep" aria-hidden="true" />
        <a href="/app/" data-cursor="link">Version marque blanche</a>
        <a href="#installer" data-cursor="link">Contact</a>
        <span>Mentions légales : à venir</span>
        <span className="statusbar-r">⌘K · 1 à 6 · sudo</span>
      </footer>
    </>
  )
}
