import type { Metadata } from 'next'
import Link from 'next/link'
import { EDITOR, PROCESSORS, LEGAL_DATE } from '@/data/legal'
import { LegalPage, Fill, Contact, EditorName, PrivacyContact, ProcessorTable } from '@/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Conditions générales d’utilisation et de vente · ADAT',
  description: 'CGU et CGV d’ADAT, CRM sur mesure en marque blanche : accès, offres, prix, durée, paiement, données, réversibilité et accord de traitement des données.',
  alternates: { canonical: '/conditions' },
}

const TOC = [
  ['a', 'Partie A · Dispositions communes'],
  ['b', 'Partie B · Conditions générales d’utilisation (CGU)'],
  ['c', 'Partie C · Conditions générales de vente (CGV)'],
  ['d', 'Partie D · Dispositions finales'],
  ['dpa', 'Annexe · Accord de traitement des données (article 28 du RGPD)'],
] as const

export default function Page() {
  return (
    <LegalPage
      path="/conditions"
      title="Conditions générales d’utilisation et de vente"
      intro={
        <>
          <p>Ces conditions réunissent sur une même page les règles d’utilisation d’ADAT, qui s’appliquent à toute personne qui s’en sert, et les conditions de vente, qui s’appliquent aux entreprises qui souscrivent une offre.</p>
          <nav aria-label="Sommaire" className="legal-toc">
            <ol>{TOC.map(([id, t]) => <li key={id}><a href={`#${id}`}>{t}</a></li>)}</ol>
          </nav>
        </>
      }
    >
      <section id="a">
        <h2>Partie A · Dispositions communes</h2>

        <h3>1. Objet</h3>
        <p>Les présentes conditions générales (les « Conditions ») régissent l’accès et l’utilisation d’ADAT, un logiciel de gestion de la relation client (CRM) fourni en ligne sous forme de service (SaaS), conçu comme un système d’exploitation et décliné à la marque de chaque client, ainsi que la vente des prestations associées. ADAT est édité par <EditorName /> (« ADAT », « nous »), dont l’identité complète figure dans les <Link href="/mentions-legales">mentions légales</Link>.</p>

        <h3>2. Définitions</h3>
        <dl className="legal-dl">
          <dt>Client</dt><dd>La personne morale ou l’entrepreneur qui souscrit une offre ADAT pour les besoins de son activité professionnelle.</dd>
          <dt>Utilisateur</dt><dd>Toute personne qui accède à un Espace : membre, salarié ou prestataire du Client, ainsi que tout visiteur du site.</dd>
          <dt>Espace</dt><dd>L’instance d’ADAT dédiée au Client, à son nom et à sa charte, avec ses membres, ses données et ses modules.</dd>
          <dt>Administrateur</dt><dd>L’Utilisateur à qui le Client confie la gestion des membres, des rôles et des réglages de son Espace.</dd>
          <dt>Données du Client</dt><dd>Toutes les informations, fichiers et contenus saisis ou importés dans l’Espace par le Client ou ses Utilisateurs.</dd>
          <dt>Contrat</dt><dd>L’ensemble formé par le devis ou bon de commande signé, d’éventuelles conditions particulières, l’annexe d’accord de traitement des données et les présentes Conditions.</dd>
        </dl>

        <h3>3. Acceptation et ordre des documents</h3>
        <p>Les Conditions sont acceptées par la signature du devis, par la création d’un compte ou par la première utilisation d’ADAT. En cas de contradiction, les documents s’appliquent dans l’ordre suivant : conditions particulières, devis signé, annexe d’accord de traitement des données, présentes Conditions. Les conditions générales d’achat du Client ne s’appliquent pas, sauf accord écrit d’ADAT.</p>

        <h3>4. Clients professionnels</h3>
        <p>ADAT est réservé aux professionnels. Les offres ne sont pas destinées aux consommateurs.</p>
        <p>Par exception, un professionnel qui emploie cinq salariés au plus, qui conclut le Contrat à distance ou hors établissement et dont l’objet n’entre pas dans le champ de son activité principale bénéficie des articles L. 221-3 et suivants du code de la consommation, dont un droit de rétractation de quatorze jours à compter de la conclusion du Contrat. S’il demande que la mise en service commence avant la fin de ce délai, il doit le dire expressément, et il reste redevable des prestations réalisées jusqu’à sa rétractation.</p>
      </section>

      <section id="b">
        <h2>Partie B · Conditions générales d’utilisation (CGU)</h2>

        <h3>5. Accès et comptes</h3>
        <p>L’accès à un Espace se fait avec une adresse e-mail et un mot de passe personnels, créés par l’Administrateur. Le mot de passe compte au moins dix caractères, avec majuscules, minuscules et chiffres. La double authentification est obligatoire pour les Administrateurs et recommandée pour tous. Sur chaque appareil, un code personnel peut verrouiller la session ; il reste dans l’appareil et n’est jamais transmis à ADAT.</p>
        <p>Les identifiants sont strictement personnels. L’Utilisateur les garde secrets et prévient sans délai son Administrateur ou ADAT en cas de perte ou d’usage suspect. Le Client répond des actions faites avec les identifiants de ses Utilisateurs, et l’Administrateur gère les rôles et retire l’accès des personnes qui quittent l’entreprise.</p>

        <h3>6. Utilisation autorisée</h3>
        <p>ADAT s’utilise pour les besoins professionnels du Client, dans le respect de la loi et des <Link href="/regles-communaute">règles de la communauté</Link>, qui font partie des présentes Conditions. Il est notamment interdit de tenter d’accéder à l’Espace d’un autre client, de contourner les rôles et les mesures de sécurité, de surcharger le service par des requêtes automatisées non prévues, de copier ou de revendre le logiciel, ou d’en extraire le code.</p>

        <h3>7. Données du Client</h3>
        <p>Le Client reste seul propriétaire des Données du Client. Il accorde à ADAT le seul droit de les héberger, de les copier pour les sauvegarder et de les traiter dans la mesure nécessaire au fonctionnement du service, au support et à la sécurité. ADAT n’utilise pas les Données du Client à d’autres fins, ne les vend pas et ne s’en sert pas pour entraîner de modèle d’intelligence artificielle.</p>
        <p>Le Client garantit qu’il a le droit de traiter ces données, notamment au regard du règlement général sur la protection des données (RGPD), et qu’il informe les personnes concernées. Pour les données personnelles, ADAT agit comme sous-traitant du Client, dans les termes de l’<a href="#dpa">annexe d’accord de traitement</a>.</p>

        <h3>8. Données sensibles et secret professionnel</h3>
        <p>L’hébergement actuel d’ADAT n’est pas certifié « hébergeur de données de santé » (HDS) au sens de l’article L. 1111-8 du code de la santé publique. Le Client ne doit donc pas enregistrer dans son Espace de données de santé dont l’hébergement exige cette certification, par exemple des dossiers médicaux de patients, sauf offre dédiée conclue par écrit avec un hébergeur certifié. Les modules métier proposés aux professions de santé et de bien-être sont conçus pour la gestion des rendez-vous, de la relation et de la facturation, pas pour le dossier médical.</p>
        <p>Les professions soumises à un secret professionnel, comme les avocats, restent responsables de l’appréciation des informations qu’elles confient à ADAT. ADAT et ses prestataires sont tenus à la confidentialité décrite à l’article 25 et à l’annexe.</p>

        <h3>9. Services tiers</h3>
        <p>Certaines fonctions s’appuient sur des services tiers que le Client ou ses Utilisateurs choisissent d’activer : Google Drive, WhatsApp et la messagerie de l’Utilisateur, assistants d’intelligence artificielle reliés par le protocole MCP, et autres connecteurs. Leur utilisation obéit aux conditions de ces services. ADAT ne répond pas de leur disponibilité ni du traitement qu’ils font des données que l’Utilisateur leur transmet.</p>

        <h3>10. Suppression, historique et sauvegardes</h3>
        <p>ADAT n’a pas de corbeille : une suppression confirmée est définitive dans l’usage courant. Pendant trente jours, l’historique des versions permet toutefois à un Administrateur de restaurer une fiche. Une sauvegarde chiffrée de la base est réalisée chaque nuit et conservée trente jours ; les fichiers déposés sur les bureaux ne sont pas encore inclus dans cette sauvegarde, et ADAT recommande au Client d’en garder une copie. Les factures émises sont verrouillées et ne peuvent pas être modifiées, conformément aux règles comptables.</p>

        <h3>11. Disponibilité et maintenance</h3>
        <p>ADAT met en œuvre les moyens raisonnables pour rendre le service accessible à tout moment, sans garantie de disponibilité continue, sauf niveau de service convenu par écrit. Le service peut être interrompu pour maintenance, si possible en dehors des heures ouvrées et après information des Administrateurs. ADAT fait évoluer le logiciel en continu ; une évolution ne retire pas une fonction essentielle prévue au Contrat sans accord du Client.</p>

        <h3>12. Suspension</h3>
        <p>ADAT peut suspendre l’accès d’un Utilisateur, ou d’un Espace, en cas d’atteinte à la sécurité, de violation grave des Conditions ou des règles de la communauté, de contenu manifestement illicite, ou de défaut de paiement dans les conditions de l’article 17. Sauf urgence, la suspension est précédée d’un avertissement motivé, et elle est levée dès que sa cause a disparu.</p>
      </section>

      <section id="c">
        <h2>Partie C · Conditions générales de vente (CGV)</h2>

        <h3>13. Offres et prix</h3>
        <p>Chaque offre comprend une mise en service, payée une fois, et un abonnement mensuel. Les prix publics en vigueur sont les suivants, en euros hors taxes, TVA au taux en vigueur en sus :</p>
        <div className="legal-table">
          <table>
            <caption>Offres ADAT au {LEGAL_DATE}</caption>
            <thead><tr><th scope="col">Offre</th><th scope="col">Mise en service</th><th scope="col">Abonnement mensuel</th><th scope="col">Contenu</th></tr></thead>
            <tbody>
              <tr><th scope="row">Signature</th><td>6 900 €</td><td>390 €</td><td>Votre OS à votre marque, un module métier adapté.</td></tr>
              <tr><th scope="row">Prestige</th><td>14 900 €</td><td>790 €</td><td>Plusieurs modules, fonctions développées pour vous, WhatsApp et e-mail branchés.</td></tr>
              <tr><th scope="row">Entreprise</th><td>dès 29 000 €</td><td>dès 1 490 €</td><td>Instance dédiée, intégrations par API, plusieurs sites et équipes.</td></tr>
            </tbody>
          </table>
        </div>
        <p>Les évolutions et fonctions nouvelles demandées après la mise en service sont facturées 650 € HT par jour, sur devis préalable accepté. Le contenu exact de chaque commande, et notamment les modules et fonctions sur mesure, est décrit dans le devis, valable trente jours.</p>

        <h3>14. Commande</h3>
        <p>La commande est ferme à la réception par ADAT du devis signé, y compris par signature électronique, et de l’acompte prévu à l’article 17.</p>

        <h3>15. Mise en service et recette</h3>
        <p>La mise en service suit les étapes du devis : audit des processus, conception sur mesure, déploiement, reprise des données transmises par le Client et formation de l’équipe. Les délais indiqués sont estimatifs et dépendent de la remise par le Client des éléments demandés (charte, logos, données, accès). ADAT s’engage sur une obligation de moyens.</p>
        <p>À la livraison, le Client dispose de dix jours ouvrés pour signaler par écrit les anomalies qui empêchent d’utiliser une fonction prévue au devis. ADAT les corrige dans un délai raisonnable. Sans signalement dans ce délai, ou dès la première utilisation en production, l’Espace est réputé accepté (« mise en production »).</p>

        <h3>16. Durée, renouvellement et résiliation</h3>
        <p>L’abonnement commence à la mise en production, pour une durée initiale de douze mois. Il se renouvelle ensuite tacitement par périodes d’un mois. Chaque partie peut y mettre fin à l’issue de la durée initiale, ou à tout moment ensuite, avec un préavis d’un mois, par lettre recommandée ou par e-mail avec accusé de réception.</p>
        <p>En cas de manquement grave d’une partie, non réparé trente jours après une mise en demeure, l’autre partie peut résilier le Contrat de plein droit, sans préjudice de dommages et intérêts. La fin du Contrat ouvre la période de réversibilité de l’article 22.</p>

        <h3>17. Facturation et paiement</h3>
        <ul>
          <li>Mise en service : 50 % à la commande, 50 % à la mise en production.</li>
          <li>Abonnement : facturé chaque mois, d’avance.</li>
          <li>Évolutions : selon l’échéancier du devis, à défaut à la livraison.</li>
        </ul>
        <p>Les factures sont émises sous forme électronique et payables par virement ou prélèvement à trente jours à compter de leur date. Aucun escompte n’est accordé pour paiement anticipé.</p>
        <p>Conformément à l’article L. 441-10 du code de commerce, tout retard de paiement entraîne de plein droit, sans rappel, des pénalités au taux d’intérêt appliqué par la Banque centrale européenne à son opération de refinancement la plus récente majoré de dix points, ainsi qu’une indemnité forfaitaire pour frais de recouvrement de 40 €. Si une facture reste impayée quinze jours après une mise en demeure, ADAT peut suspendre l’accès à l’Espace jusqu’au paiement, les Données du Client étant conservées pendant la suspension.</p>

        <h3>18. Évolution des prix</h3>
        <p>Les prix de l’abonnement peuvent être révisés une fois par an, à la date anniversaire de la mise en production, dans la limite de l’évolution de l’indice Syntec sur les douze derniers mois, sauf hausse plus forte acceptée par le Client. Toute révision est annoncée au moins deux mois à l’avance.</p>

        <h3>19. Propriété intellectuelle</h3>
        <p>ADAT reste propriétaire du socle logiciel, de ses modules, de ses mises à jour et de tous les développements qu’il réalise, y compris les fonctions conçues pour le Client. Le Client reçoit, pour la durée du Contrat et pour le monde entier, une licence d’utilisation non exclusive et non transférable, réservée à ses Utilisateurs. Une cession des développements spécifiques peut être convenue dans le devis.</p>
        <p>Le Client reste propriétaire de ses marques, logos, chartes et contenus, et autorise ADAT à les utiliser pour réaliser son Espace. Sauf refus écrit, ADAT peut citer le nom et le logo du Client comme référence commerciale.</p>

        <h3>20. Garantie</h3>
        <p>ADAT garantit que l’Espace livré est conforme pour l’essentiel au devis. Il corrige les anomalies reproductibles qui lui sont signalées, sans frais pendant toute la durée de l’abonnement. Le support est assuré par e-mail, les jours ouvrés.</p>

        <h3>21. Responsabilité</h3>
        <p>ADAT est tenu d’une obligation de moyens. Sa responsabilité ne peut être engagée que pour un dommage direct prouvé, causé par sa faute. Elle est limitée, tous faits générateurs confondus, aux sommes payées par le Client au titre du Contrat pendant les douze mois précédant le fait générateur. ADAT ne répond pas des dommages indirects, comme la perte de chiffre d’affaires, de clientèle ou d’image. Ces limites ne s’appliquent pas en cas de faute lourde ou dolosive, ni aux dommages corporels.</p>
        <p>Le Client répond du contenu des Données du Client, de la licéité de leurs traitements, de l’usage d’ADAT par ses Utilisateurs et des services tiers qu’il active.</p>

        <h3>22. Réversibilité</h3>
        <p>Le Client peut exporter ses données à tout moment depuis son Espace (tableaux en CSV, agenda en .ics, factures en PDF Factur-X), et obtenir sur simple demande, sans frais et sous quinze jours, un export complet de sa base dans un format ouvert et lisible (JSON ou CSV). À la fin du Contrat, l’Espace reste accessible en lecture et en export pendant trente jours. Ensuite, ADAT supprime les Données du Client dans un délai de trente jours, puis les sauvegardes s’effacent d’elles-mêmes au fil de leur rotation de trente jours. Une assistance au transfert vers un autre outil peut être commandée au tarif journalier.</p>

        <h3>23. Force majeure</h3>
        <p>Aucune partie n’est responsable d’un retard ou d’un manquement causé par un cas de force majeure au sens de l’article 1218 du code civil. Si l’empêchement dure plus de soixante jours, chaque partie peut résilier le Contrat sans indemnité.</p>
      </section>

      <section id="d">
        <h2>Partie D · Dispositions finales</h2>

        <h3>24. Données personnelles</h3>
        <p>Les traitements dont ADAT est responsable (site, contact, gestion des clients) sont décrits dans la <Link href="/confidentialite">politique de confidentialité</Link>. Les traitements réalisés pour le compte du Client sont régis par l’<a href="#dpa">annexe d’accord de traitement des données</a>.</p>

        <h3>25. Confidentialité</h3>
        <p>Chaque partie garde confidentielles les informations de l’autre dont elle a connaissance à l’occasion du Contrat, pendant toute sa durée et cinq ans après sa fin. Les Données du Client sont confidentielles sans limite de durée.</p>

        <h3>26. Modification des Conditions</h3>
        <p>ADAT peut faire évoluer les Conditions, notamment pour suivre la loi. Les Clients sont prévenus par e-mail au moins trente jours avant l’entrée en vigueur d’une modification qui les concerne. Un Client qui la refuse peut résilier son abonnement sans frais avant cette date. La date de la version en vigueur figure en tête de page.</p>

        <h3>27. Droit applicable et litiges</h3>
        <p>Le Contrat est soumis au droit français. En cas de différend, les parties cherchent une solution amiable pendant trente jours à compter d’une notification écrite. À défaut, tout litige entre professionnels relève de la compétence exclusive du tribunal des activités économiques de <Fill v={EDITOR.court} label="ville du tribunal compétent" /> (anciennement tribunal de commerce), y compris en cas de référé ou de pluralité de défendeurs.</p>
        <p>Contact : <Contact />.</p>
      </section>

      <section id="dpa">
        <h2>Annexe · Accord de traitement des données (article 28 du RGPD)</h2>
        <p>Cette annexe fait partie du Contrat. Le Client est responsable du traitement des données personnelles contenues dans son Espace ; ADAT est son sous-traitant.</p>

        <h3>1. Description du traitement</h3>
        <dl className="legal-dl">
          <dt>Objet et nature</dt><dd>Hébergement, stockage, sauvegarde, consultation, mise à jour, envoi d’e-mails automatiques et suppression des données du Client au moyen d’ADAT.</dd>
          <dt>Finalité</dt><dd>Fournir au Client un CRM et les modules souscrits : relation client, ventes, projets, agenda, facturation, messagerie, et support associé.</dd>
          <dt>Durée</dt><dd>Celle du Contrat, prolongée de la période de réversibilité et de suppression prévue à l’article 22.</dd>
          <dt>Personnes concernées</dt><dd>Utilisateurs du Client ; clients, prospects, contacts, fournisseurs et partenaires du Client ; selon les modules, salariés du Client (pointage, congés, notes de frais).</dd>
          <dt>Données</dt><dd>Identité et coordonnées, données professionnelles, historique des échanges et des affaires, rendez-vous, documents et fichiers, données de facturation, journaux de connexion. Aucune donnée sensible au sens de l’article 9 du RGPD n’est attendue (voir l’article 8 des Conditions).</dd>
        </dl>

        <h3>2. Engagements d’ADAT</h3>
        <ul>
          <li>Traiter les données uniquement sur instruction documentée du Client, constituée par le Contrat et l’usage de l’Espace, et l’informer si une instruction lui paraît contraire à la loi.</li>
          <li>Veiller à ce que les personnes autorisées à traiter les données soient tenues à la confidentialité.</li>
          <li>Mettre en œuvre les mesures de sécurité du point 3.</li>
          <li>Aider le Client, dans la mesure du possible, à répondre aux demandes d’exercice des droits des personnes, à réaliser ses analyses d’impact et à respecter ses obligations de sécurité.</li>
          <li>Notifier au Client toute violation de données personnelles dans les meilleurs délais, et au plus tard 48 heures après en avoir eu connaissance, avec les informations utiles à sa propre notification.</li>
          <li>À la fin du Contrat, restituer les données par l’export et les supprimer selon l’article 22, sauf obligation légale de conservation.</li>
          <li>Mettre à disposition les informations nécessaires pour démontrer le respect de cette annexe, et permettre un audit par le Client ou un auditeur tenu au secret, une fois par an, à ses frais, avec un préavis de trente jours.</li>
        </ul>

        <h3>3. Mesures de sécurité</h3>
        <ul>
          <li>Chiffrement des échanges (HTTPS, HSTS) et chiffrement au repos assuré par l’hébergeur de la base.</li>
          <li>Cloisonnement de chaque Espace et contrôle des droits par rôle vérifié par le serveur (sécurité au niveau des lignes).</li>
          <li>Double authentification obligatoire pour les Administrateurs, mots de passe robustes, verrouillage local par code.</li>
          <li>Jetons d’accès des assistants d’IA stockés sous forme d’empreinte et limités dans le temps.</li>
          <li>Historique des versions sur trente jours et sauvegarde chiffrée (AES-256) chaque nuit, conservée trente jours.</li>
          <li>Politique de sécurité des contenus qui bloque l’exécution de scripts non autorisés dans l’application.</li>
        </ul>

        <h3 id="sous-traitants-dpa">4. Sous-traitants ultérieurs</h3>
        <p>Le Client donne une autorisation générale au recours aux sous-traitants ultérieurs ci-dessous. ADAT informe le Client par e-mail au moins trente jours avant d’ajouter ou de remplacer un sous-traitant. Le Client peut s’y opposer pour un motif légitime ; à défaut d’accord, il peut résilier sans frais la partie du service concernée. ADAT impose à chaque sous-traitant des obligations équivalentes et reste responsable de leur respect.</p>
        <ProcessorTable rows={PROCESSORS} caption="Sous-traitants ultérieurs d’ADAT" />
        <p>Les transferts hors de l’Union européenne sont encadrés par une décision d’adéquation ou par les clauses contractuelles types de la Commission européenne, avec des mesures complémentaires comme le chiffrement.</p>

        <h3>5. Engagements du Client</h3>
        <p>Le Client s’assure de la licéité de ses traitements, informe les personnes concernées, répond à leurs demandes avec l’aide d’ADAT, et documente ses traitements dans son registre. Les demandes relatives à cette annexe s’adressent à <PrivacyContact />.</p>
      </section>
    </LegalPage>
  )
}
