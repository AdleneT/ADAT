import type { Metadata } from 'next'
import Link from 'next/link'
import { PROCESSORS, THIRD_PARTY } from '@/data/legal'
import { LegalPage, EditorName, PrivacyContact, ProcessorTable } from '@/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Politique de confidentialité · ADAT',
  description: 'Quelles données l’application et le site ADAT traitent, pourquoi, où elles sont hébergées, combien de temps, et comment exercer vos droits.',
  alternates: { canonical: '/confidentialite' },
}

const RETENTION = [
  ['Demande de démonstration sans suite', '3 ans après le dernier contact, puis suppression'],
  ['Données d’un client et de son contrat', 'Durée du contrat, puis 5 ans (prescription civile et commerciale)'],
  ['Factures et pièces comptables', '10 ans (article L. 123-22 du code de commerce)'],
  ['Compte d’un utilisateur de l’application', 'Jusqu’à sa suppression par l’Administrateur, ou fin du contrat du client'],
  ['Données d’un espace client', 'Durée du contrat, puis 30 jours d’export et suppression sous 30 jours'],
  ['Historique des versions des fiches', '30 jours glissants'],
  ['Sauvegardes chiffrées de la base', '30 jours glissants'],
  ['Journaux de connexion et de sécurité', '12 mois au plus'],
  ['Jeton d’accès d’un assistant d’IA', 'Jusqu’à son expiration ou sa révocation'],
] as const

export default function Page() {
  return (
    <LegalPage
      path="/confidentialite"
      title="Politique de confidentialité"
      intro={<p>Cette politique explique comment l’application ADAT et son site traitent les données personnelles, en application du règlement (UE) 2016/679 (RGPD) et de la loi n° 78-17 du 6 janvier 1978 « Informatique et libertés ». Elle est écrite pour être lue en entier : pas de jargon, pas de renvoi caché.</p>}
    >
      <section>
        <h2>1. Deux rôles différents</h2>
        <p><b>ADAT responsable du traitement.</b> Pour son site, ses demandes de démonstration, la gestion de ses clients et la sécurité de son service, <EditorName /> (« ADAT ») décide de l’usage des données. Cette politique décrit ces traitements.</p>
        <p><b>ADAT sous-traitant.</b> Tout ce qu’une entreprise cliente enregistre dans son espace (ses contacts, clients, prospects, rendez-vous, factures, messages, fichiers) est traité par ADAT pour le compte de cette entreprise, qui en est responsable. Si vos données figurent dans l’espace d’une entreprise qui utilise ADAT, adressez vos demandes d’abord à cette entreprise ; ADAT l’aidera à y répondre. Ce cadre est fixé par l’<Link href="/conditions#dpa">accord de traitement des données</Link>.</p>
      </section>

      <section>
        <h2>2. Ce que traite ADAT en tant que responsable</h2>

        <h3>Visite du site</h3>
        <p>Le site n’utilise ni cookie publicitaire, ni mesure d’audience, ni pixel de réseau social. Il garde dans votre navigateur (stockage local) les choix que vous faites en le parcourant : nom d’entreprise saisi, secteur, modules, son activé ou non. Ces informations ne nous sont pas envoyées et vous pouvez les effacer en vidant les données du site dans votre navigateur. L’hébergeur conserve brièvement des journaux techniques (adresse IP, navigateur, page demandée) pour la sécurité et le bon fonctionnement. Les polices d’affichage sont chargées depuis Fontshare, qui reçoit à cette occasion votre adresse IP.</p>

        <h3>Demande de démonstration</h3>
        <p>Le formulaire recueille votre nom, votre e-mail professionnel, la taille de votre équipe, votre message facultatif, ainsi que le nom d’entreprise, le secteur et les modules choisis sur le site. Ces données servent à vous répondre, à préparer la démonstration et, si vous devenez client, à établir le contrat. Base légale : les mesures précontractuelles prises à votre demande et notre intérêt légitime à suivre nos échanges commerciaux. Elles sont transmises par e-mail à l’équipe ADAT via le prestataire Resend. Vous pouvez à tout moment demander à ne plus être recontacté.</p>

        <h3>Clients et utilisateurs</h3>
        <p>Pour chaque client : coordonnées des interlocuteurs, contrat, facturation et échanges de support, sur la base du contrat et de nos obligations comptables et fiscales. Pour chaque utilisateur de l’application : adresse e-mail, mot de passe (stocké uniquement sous forme d’empreinte), facteur de double authentification le cas échéant, rôle, et journaux de connexion. Ces données permettent l’accès sécurisé à l’espace et la prévention des fraudes, sur la base du contrat et de notre intérêt légitime à sécuriser le service.</p>
      </section>

      <section>
        <h2>3. Ce que fait l’application pour les clients</h2>
        <p>L’application héberge les données que chaque entreprise y saisit, dans une base cloisonnée par espace, à Francfort (Union européenne). Selon les réglages de l’espace, elle envoie des e-mails automatiques aux membres (nouvelles tâches, relances d’échéance, résumé) par l’intermédiaire de Brevo ou de Resend. Les messages WhatsApp et les e-mails rédigés aux clients s’ouvrent dans l’application de l’utilisateur, qui les envoie lui-même : ADAT ne les transmet pas.</p>
        <p>ADAT n’accède aux données d’un espace que pour assurer le support à la demande du client, la sécurité ou la maintenance, et dans la limite de ce qui est nécessaire. ADAT ne vend aucune donnée, ne fait pas de publicité ciblée, ne prend aucune décision automatisée produisant des effets juridiques à votre égard, et n’utilise pas les données des espaces pour entraîner de modèle d’intelligence artificielle.</p>
      </section>

      <section>
        <h2>4. Ce qui reste sur votre appareil</h2>
        <p>Pour fonctionner vite et hors connexion, l’application garde sur votre appareil une copie de travail des données de l’espace (stockage local et IndexedDB), les fichiers déposés sur le bureau, et un service de mise en cache. Le code personnel qui verrouille la session reste sur l’appareil et n’est jamais envoyé. Si vous reliez Google Drive, le jeton d’accès de Google est gardé une heure dans l’onglet, en lecture seule. Ces stockages sont strictement nécessaires au service que vous demandez et ne requièrent pas de consentement. Sur un appareil partagé, déconnectez-vous et videz les données du site.</p>
      </section>

      <section id="sous-traitants">
        <h2>5. Destinataires et prestataires</h2>
        <p>Les données sont accessibles aux seules personnes habilitées d’ADAT et, pour un espace client, aux membres que l’entreprise y a invités, selon leur rôle. ADAT fait appel aux prestataires suivants, liés par un contrat de sous-traitance conforme à l’article 28 du RGPD :</p>
        <ProcessorTable rows={PROCESSORS} caption="Prestataires d’ADAT" />
        <p>Les services suivants ne reçoivent des données que si l’entreprise cliente ou l’utilisateur les active :</p>
        <ProcessorTable rows={THIRD_PARTY} caption="Services tiers activés à la demande" />
      </section>

      <section>
        <h2>6. Transferts hors de l’Union européenne</h2>
        <p>Les bases de données sont stockées dans l’Union européenne. Certains prestataires sont toutefois des sociétés américaines ou singapouriennes, qui peuvent accéder aux données pour assurer leur service. Ces transferts sont encadrés par la décision d’adéquation de la Commission européenne pour les sociétés certifiées EU-U.S. Data Privacy Framework, ou à défaut par les clauses contractuelles types de la Commission. Les sauvegardes envoyées hors de l’Union sont chiffrées par ADAT avant leur envoi.</p>
      </section>

      <section>
        <h2>7. Durées de conservation</h2>
        <div className="legal-table">
          <table>
            <caption>Combien de temps les données sont gardées</caption>
            <thead><tr><th scope="col">Données</th><th scope="col">Durée</th></tr></thead>
            <tbody>{RETENTION.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>8. Sécurité</h2>
        <p>Chiffrement des échanges, cloisonnement de chaque espace et contrôle des droits par le serveur, double authentification obligatoire pour les administrateurs, mots de passe robustes, historique des versions, sauvegarde chiffrée chaque nuit et politique de sécurité des contenus. Le détail figure dans l’<Link href="/conditions#dpa">accord de traitement des données</Link>. En cas de violation de données présentant un risque, ADAT prévient les clients concernés et, le cas échéant, la CNIL dans les 72 heures.</p>
      </section>

      <section>
        <h2>9. Vos droits</h2>
        <p>Vous disposez d’un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité de vos données, ainsi que du droit de définir des directives sur leur sort après votre décès. Lorsqu’un traitement repose sur votre consentement, vous pouvez le retirer à tout moment. Écrivez à <PrivacyContact /> ; nous répondons dans un délai d’un mois. Une pièce d’identité peut être demandée en cas de doute raisonnable sur votre identité.</p>
        <p>Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la Commission nationale de l’informatique et des libertés (CNIL), 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, <a href="https://www.cnil.fr">cnil.fr</a>.</p>
      </section>

      <section>
        <h2>10. Modifications</h2>
        <p>Cette politique suit l’évolution de l’application et de ses prestataires. Toute modification importante est annoncée aux clients par e-mail. La date de la version en vigueur figure en tête de page.</p>
      </section>
    </LegalPage>
  )
}
