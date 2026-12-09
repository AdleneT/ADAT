// Contenu des chapitres 01 à 06, rendu côté serveur : indexable, lisible au lecteur d'écran,
// et base de la version statique (mouvement réduit). Les versions immersives se posent par-dessus, chapitre par chapitre.
import { CHAPTERS, pad2 } from '@/data/chapters'
import { OSName } from '@/os/OSName'
import { Desktop } from '@/chapters/01-desktop/Desktop'
import { Chaos } from '@/chapters/02-chaos/Chaos'
import { Core } from '@/chapters/04-core/Core'
import { Install } from '@/chapters/05-install/Install'
import { Realisations } from '@/chapters/03-config/Realisations'
import { Configurator } from '@/chapters/03-config/Configurator'
import { InstallForm } from '@/os/InstallForm'

const ch = (id: string) => CHAPTERS.find((c) => c.id === id)!

function Label({ id }: { id: string }) {
  const c = ch(id)
  return (
    <p className="chap-label mono-caps">
      <span>{pad2(c.n)}/06</span>
      <span>{c.code}</span>
      <span>{c.name}</span>
    </p>
  )
}

const STEPS = [
  { cmd: 'audit.run', title: 'Audit de vos process', time: '1 semaine', out: 'Cartographie de vos ventes, documents et outils actuels' },
  { cmd: 'config.build', title: 'Conception sur mesure', time: '1 à 4 semaines', out: 'Votre OS à votre charte, modules et fonctions développés' },
  { cmd: 'deploy --team', title: 'Déploiement et formation', time: '1 à 2 semaines', out: 'Reprise des données, comptes, formation de l’équipe' },
  { cmd: 'support.watch', title: 'Évolution continue', time: 'en continu', out: 'Support, mises à jour, nouvelles fonctions à 650 € HT / jour' },
]

const PLANS = [
  { name: 'Signature', month: '390 €', setup: '6 900 €', for: 'Votre OS à votre marque, un module métier adapté.' },
  { name: 'Prestige', month: '790 €', setup: '14 900 €', for: 'Plusieurs modules, fonctions développées pour vous, WhatsApp et e-mail branchés.', hl: true },
  { name: 'Entreprise', month: 'dès 1 490 €', setup: 'dès 29 000 €', for: 'Instance dédiée, intégrations par API, plusieurs sites et équipes.' },
]

const INTEGRATIONS = ['Messagerie', 'Agenda', 'Paiement', 'Banque', 'Comptabilité', 'Messagerie d’équipe', 'Automatisation', 'Signature']

export function Chapters() {
  return (
    <>
      <section className="chap-desk-track" data-track="desktop" id="desktop" aria-labelledby="t-desk">
        <Desktop
          label={<Label id="desktop" />}
          title="Votre entreprise mérite son propre système."
          lead={
            <>
              <p className="lead">
                ADAT est un CRM conçu comme un système d’exploitation : un bureau, des fenêtres, un dock. Chaque entreprise reçoit le sien, à son nom et à sa charte, avec les fonctions de son métier.
              </p>
              <p className="mono-caps chap-note">Ci-contre : <OSName />, données fictives.</p>
            </>
          }
        />
      </section>

      <section className="chap-wrap" data-track="chaos" id="chaos" aria-labelledby="t-chaos">
        <Chaos label={<Label id="chaos" />} title={<>Vos outils éparpillés. <span className="ink-mute">Un seul système.</span></>} />
      </section>

      <section className="chap-wrap" data-track="sur-mesure" id="sur-mesure" aria-labelledby="t-conf">
        <Configurator
          label={<Label id="sur-mesure" />}
          title={<>Pas un logiciel standard. <span className="ink-mute">Le vôtre.</span></>}
          lead={<p className="lead">Composez <OSName /> : glissez les modules dans votre bureau. Il vous manque une fonction ? Nous la développons.</p>}
        />
        <Realisations />
      </section>

      <section className="chap-wrap chap-wrap-core" data-track="noyau" id="noyau" aria-labelledby="t-core">
        <Core
          label={<Label id="noyau" />}
          title={<>Un noyau solide, <span className="ink-mute">hébergé en Europe.</span></>}
          spec={[
            { k: 'Hébergement et RGPD', v: 'Serveurs dans l’Union européenne (Francfort), sauvegarde chiffrée chaque nuit. Vos données restent les vôtres, export complet à tout moment.' },
            { k: 'Sécurité', v: 'Rôles par personne (admin, commercial, technicien, lecture seule) vérifiés par le serveur. Double authentification obligatoire pour les admins.' },
            { k: 'Synchronisation', v: 'Toute l’équipe voit la même information, en temps réel.' },
            { k: 'Facture électronique', v: 'Factur-X EN 16931, factures verrouillées une fois émises, prêtes pour votre plateforme agréée.' },
          ]}
          integrations={INTEGRATIONS}
        />
      </section>

      <section className="chap-wrap" data-track="installation" id="installation" aria-labelledby="t-inst">
        <Install
          label={<Label id="installation" />}
          title={<>Installé avec vous, <span className="ink-mute">en 3 à 8 semaines.</span></>}
          note="Durées indicatives, ajustées pendant l’audit."
          steps={STEPS}
          plans={PLANS}
        />
      </section>

      <section className="chap chap-exec" data-track="installer" id="installer" aria-labelledby="t-exec">
        <Label id="installer" />
        <h2 id="t-exec" className="exec-title">Installer <span className="exec-os"><OSName /></span>.</h2>
        <p className="lead exec-lead">Une démonstration de 30 minutes sur votre activité, avec les modules que vous avez choisis. Sans engagement.</p>
        <InstallForm />
      </section>
    </>
  )
}
