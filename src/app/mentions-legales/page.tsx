import type { Metadata } from 'next'
import Link from 'next/link'
import { EDITOR, SITE_URL } from '@/data/legal'
import { LegalPage, Fill, Contact, EditorName } from '@/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Mentions légales · ADAT',
  description: 'Éditeur, hébergeurs et propriété intellectuelle du site et de l’application ADAT.',
  alternates: { canonical: '/mentions-legales' },
}

export default function Page() {
  return (
    <LegalPage path="/mentions-legales" title="Mentions légales" intro={<p>Informations publiées en application de la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l’économie numérique (LCEN) et du règlement (UE) 2022/2065 sur les services numériques (DSA).</p>}>
      <section>
        <h2>1. Éditeur</h2>
        <p>Le site <a href={SITE_URL}>{SITE_URL.replace('https://', '')}</a>, l’application ADAT accessible sous <code>/app</code> et les espaces clients en marque blanche qui en découlent (ensemble, « ADAT ») sont édités par :</p>
        <dl className="legal-dl">
          <dt>Dénomination</dt><dd><EditorName /></dd>
          <dt>Forme juridique et capital</dt><dd><Fill v={EDITOR.form} label="forme juridique" />, au capital de <Fill v={EDITOR.capital} label="montant du capital social" /></dd>
          <dt>Immatriculation</dt><dd>SIREN <Fill v={EDITOR.siren} label="SIREN" />, <Fill v={EDITOR.rcs} label="RCS ou RNE" /></dd>
          <dt>N° de TVA intracommunautaire</dt><dd><Fill v={EDITOR.vat} label="numéro de TVA" /></dd>
          <dt>Siège</dt><dd><Fill v={EDITOR.address} label="adresse du siège (Paris)" /></dd>
          <dt>Contact</dt><dd><Contact />{EDITOR.phone ? <>, {EDITOR.phone}</> : <>, <Fill v={null} label="téléphone" /></>}</dd>
          <dt>Directeur ou directrice de la publication</dt><dd><Fill v={EDITOR.director} label="nom" /></dd>
        </dl>
      </section>

      <section>
        <h2>2. Hébergement</h2>
        <p><b>Site et application.</b> Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis, <a href="https://vercel.com">vercel.com</a>, contact : privacy@vercel.com. Les fonctions serveur du site sont exécutées à Paris.</p>
        <p><b>Données de l’application.</b> Supabase Pte. Ltd. (Singapour), avec sa filiale Supabase, Inc. (États-Unis), <a href="https://supabase.com">supabase.com</a>. Les bases de données des clients sont stockées à Francfort (Allemagne), dans l’Union européenne.</p>
        <p>La liste complète des prestataires qui traitent des données pour ADAT figure dans la <Link href="/confidentialite#sous-traitants">politique de confidentialité</Link>.</p>
      </section>

      <section>
        <h2>3. Point de contact unique (DSA)</h2>
        <p>Conformément aux articles 11 et 12 du règlement (UE) 2022/2065, les autorités des États membres, la Commission européenne et les utilisateurs peuvent joindre ADAT à l’adresse <Contact />, en français ou en anglais. Les contenus illicites se signalent selon la procédure décrite dans les <Link href="/regles-communaute#signaler">règles de la communauté</Link>.</p>
      </section>

      <section>
        <h2>4. Propriété intellectuelle</h2>
        <p>La marque ADAT, le site, l’application, leur code, leur charte, leurs textes et leurs visuels sont protégés par le droit d’auteur et le droit des marques. Toute reproduction ou réutilisation sans autorisation écrite est interdite, sauf dans les limites prévues par la loi.</p>
        <p>Les marques, entreprises, personnes et données présentées dans les démonstrations sont fictives. Toute ressemblance avec une entité réelle serait fortuite. Les marques et logos des clients d’ADAT restent leur propriété.</p>
      </section>

      <section>
        <h2>5. Données personnelles et traceurs</h2>
        <p>Les traitements de données personnelles sont décrits dans la <Link href="/confidentialite">politique de confidentialité</Link>. Le site ne dépose aucun cookie publicitaire ni de mesure d’audience : il garde seulement, dans votre navigateur, les préférences que vous choisissez (nom de l’entreprise saisi, secteur, modules, son), ce qui ne demande pas de consentement.</p>
      </section>

      <section>
        <h2>6. Conditions applicables</h2>
        <p>L’utilisation d’ADAT est régie par les <Link href="/conditions">conditions générales d’utilisation et de vente</Link> et par les <Link href="/regles-communaute">règles de la communauté</Link>. Ces mentions sont soumises au droit français.</p>
      </section>
    </LegalPage>
  )
}
