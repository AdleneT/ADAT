import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, Contact } from '@/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Règles de la communauté · ADAT',
  description: 'Ce qui est permis et interdit dans les espaces ADAT, comment signaler un contenu illicite et comment ADAT modère.',
  alternates: { canonical: '/regles-communaute' },
}

export default function Page() {
  return (
    <LegalPage
      path="/regles-communaute"
      title="Règles de la communauté"
      intro={<p>Chaque espace ADAT réunit une équipe, ses clients et ses partenaires. Ces règles s’appliquent à toute personne qui l’utilise : messagerie d’équipe, messages aux clients, notes, fichiers, formulaires, campagnes d’e-mails et tout autre contenu. Elles font partie des <Link href="/conditions">conditions générales d’utilisation et de vente</Link>.</p>}
    >
      <section>
        <h2>1. L’esprit</h2>
        <p>ADAT est un outil de travail. On y écrit comme on parlerait à un collègue ou à un client : avec respect, honnêteté et discrétion. Les informations des clients et des collègues sont confiées pour un usage professionnel, et ne sortent pas de ce cadre.</p>
      </section>

      <section>
        <h2>2. Ce qui est interdit</h2>
        <ul>
          <li><b>Les contenus illicites</b> : incitation à la haine ou à la violence, apologie du terrorisme, contenus pédopornographiques, menaces, diffamation, injure.</li>
          <li><b>Le harcèlement et les discriminations</b> envers un collègue, un client ou toute autre personne, y compris par messages répétés.</li>
          <li><b>L’atteinte à la vie privée</b> : collecter, publier ou partager des informations personnelles sans base légale, notamment des données de santé, des opinions ou des données obtenues frauduleusement.</li>
          <li><b>Le démarchage abusif</b> : envoyer des e-mails commerciaux à des particuliers sans leur accord préalable, écrire à des professionnels sans rapport avec leur activité, ignorer une demande de désinscription, ou envoyer un message WhatsApp sans l’accord noté de la personne. ADAT enregistre ces accords et ces désinscriptions : ils doivent être respectés.</li>
          <li><b>La fraude et l’usurpation</b> : hameçonnage, fausses factures, se faire passer pour une autre personne ou une autre entreprise, falsifier une signature.</li>
          <li><b>Les atteintes à la propriété intellectuelle</b> : déposer des fichiers, logiciels, images ou textes sans en avoir les droits.</li>
          <li><b>Les atteintes à la sécurité</b> : partager ses identifiants, tenter d’accéder à des données sans y être autorisé, contourner les rôles, déposer un fichier malveillant, sonder ou surcharger le service.</li>
          <li><b>La violation d’un secret</b> : divulguer hors de l’espace des informations couvertes par un secret professionnel ou des affaires.</li>
        </ul>
      </section>

      <section>
        <h2>3. Assistants d’IA et automatisations</h2>
        <p>Les automatisations et les assistants d’IA reliés à un espace agissent au nom de la personne qui les a configurés, qui en reste responsable. Un contenu produit par une IA est relu avant d’être envoyé à un client. Un jeton d’accès se garde secret et se révoque dès qu’il n’est plus utile.</p>
      </section>

      <section>
        <h2>4. Qui modère</h2>
        <p>Les Administrateurs de chaque espace gèrent les membres et les rôles et veillent au respect de ces règles par leur équipe. ADAT ne lit pas les contenus des espaces et n’exerce pas de surveillance générale. ADAT intervient lorsqu’un contenu lui est signalé, lorsqu’une autorité le lui demande, ou lorsqu’il constate une menace pour la sécurité du service.</p>
      </section>

      <section id="signaler">
        <h2>5. Signaler un contenu illicite</h2>
        <p>Toute personne peut signaler un contenu qu’elle estime illicite, en application de l’article 16 du règlement (UE) 2022/2065 sur les services numériques, en écrivant à <Contact />. Pour être traité rapidement, le signalement indique :</p>
        <ol>
          <li>les raisons pour lesquelles le contenu est jugé illicite ;</li>
          <li>l’endroit où il se trouve (espace, rubrique, adresse, date, capture si possible) ;</li>
          <li>le nom et l’adresse e-mail de la personne qui signale, sauf pour les contenus pédopornographiques ;</li>
          <li>une déclaration selon laquelle les informations fournies sont exactes et complètes, à la connaissance de son auteur.</li>
        </ol>
        <p>ADAT accuse réception, examine le signalement avec diligence et de manière objective, puis informe son auteur de la décision prise et des voies de recours. Un signalement abusif ou manifestement infondé peut engager la responsabilité de son auteur.</p>
        <p>Les contenus pédopornographiques, terroristes ou haineux peuvent aussi être signalés aux autorités sur la plateforme publique <a href="https://www.internet-signalement.gouv.fr">internet-signalement.gouv.fr</a>. Si un contenu laisse craindre une infraction menaçant la vie ou la sécurité d’une personne, ADAT en informe sans délai les autorités compétentes.</p>
      </section>

      <section>
        <h2>6. Mesures et voies de recours</h2>
        <p>Selon la gravité, ADAT peut demander à l’Administrateur de retirer un contenu, rendre un contenu inaccessible, suspendre l’accès d’un utilisateur ou, en cas de manquement grave ou répété, suspendre l’espace ou résilier le contrat dans les conditions des CGU et CGV. Les mesures sont proportionnées et graduées : avertissement d’abord, sauf urgence ou contenu manifestement illicite.</p>
        <p>La personne concernée reçoit un exposé des motifs : la mesure prise, les faits, le fondement contractuel ou légal, et si la décision fait suite à un signalement. Elle peut contester la décision en répondant à ce message ou en écrivant à <Contact />. Sa demande est réexaminée par une personne qui n’a pas pris la première décision, lorsque c’est possible. Elle garde le droit de saisir le juge.</p>
      </section>

      <section>
        <h2>7. Évolution de ces règles</h2>
        <p>Ces règles peuvent évoluer avec le service et la loi. Les Administrateurs sont prévenus des changements importants par e-mail. La date de la version en vigueur figure en tête de page.</p>
      </section>
    </LegalPage>
  )
}
