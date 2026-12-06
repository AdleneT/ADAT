// Contenu des chapitres 01 à 06, rendu côté serveur : indexable, lisible au lecteur d'écran,
// et base de la version statique (mouvement réduit). Les versions immersives se posent par-dessus, chapitre par chapitre.
import { CHAPTERS, pad2 } from '@/data/chapters'
import { OSName } from '@/os/OSName'
import { DesktopPreview } from '@/os/DesktopPreview'
import { ModuleShelf } from '@/os/ModuleShelf'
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

const CHAOS = [
  { k: 'mail', t: 'Re: Re: TR: devis v3 final (2)', s: 'Boîte mail' },
  { k: 'xls', t: 'suivi_clients_2026_VRAI.xlsx', s: 'Tableur' },
  { k: 'note', t: 'Rappeler M. Arnaud avant jeudi', s: 'Post-it' },
  { k: 'wa', t: 'Vous avez reçu le devis ?', s: 'WhatsApp' },
  { k: 'inv', t: 'Facture F-2026-118 impayée', s: 'Comptabilité' },
  { k: 'cal', t: 'RDV chantier ? (à confirmer)', s: 'Agenda' },
]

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
      <section className="chap chap-desk" data-track="desktop" id="desktop" aria-labelledby="t-desk">
        <Label id="desktop" />
        <h1 id="t-desk" className="monument">Votre entreprise mérite son propre système.</h1>
        <div className="chap-cols">
          <p className="lead">
            ADAT est un CRM conçu comme un système d’exploitation : un bureau, des fenêtres, un dock. Chaque entreprise reçoit le sien, à son nom et à sa charte, avec les fonctions de son métier.
          </p>
          <p className="mono-caps chap-note">Exemple ci-dessous : <OSName />, données fictives.</p>
        </div>
        <DesktopPreview />
      </section>

      <section className="chap chap-chaos" data-track="chaos" id="chaos" aria-labelledby="t-chaos">
        <Label id="chaos" />
        <h2 id="t-chaos" className="title">Vos outils éparpillés. <span className="ink-mute">Un seul système.</span></h2>
        <div className="chaos-grid">
          <ul className="chaos-pile" aria-label="Aujourd’hui">
            {CHAOS.map((c) => (
              <li key={c.k} className={`chaos-obj obj-${c.k}`}>
                <small className="mono-caps">{c.s}</small>
                <span>{c.t}</span>
              </li>
            ))}
          </ul>
          <div className="chaos-arrow mono-caps" aria-hidden="true">→</div>
          <div className="chaos-sys">
            <p className="mono-caps">Dans votre OS</p>
            <ul>
              <li><b>Un dossier par client</b> qui se remplit tout seul : mails, devis, factures, messages.</li>
              <li><b>Un pipeline</b> où chaque affaire a une étape, un montant, une prochaine action.</li>
              <li><b>Des relances automatiques</b> pour les devis sans réponse et les factures en retard.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="chap chap-conf" data-track="sur-mesure" id="sur-mesure" aria-labelledby="t-conf">
        <Label id="sur-mesure" />
        <h2 id="t-conf" className="title">Pas un logiciel standard. <span className="ink-mute">Le vôtre.</span></h2>
        <p className="lead">Choisissez les modules de <OSName />. Nous développons ceux qui vous manquent.</p>
        <ModuleShelf />
      </section>

      <section className="chap chap-core" data-track="noyau" id="noyau" aria-labelledby="t-core">
        <Label id="noyau" />
        <h2 id="t-core" className="title">Un noyau solide, <span className="ink-mute">hébergé en France.</span></h2>
        <div className="core-grid">
          <dl className="spec">
            <div><dt className="mono-caps">Hébergement</dt><dd>Serveurs en France, sauvegardes quotidiennes.</dd></div>
            <div><dt className="mono-caps">RGPD</dt><dd>Vos données restent les vôtres. Export complet à tout moment.</dd></div>
            <div><dt className="mono-caps">Synchronisation</dt><dd>Toute l’équipe voit la même information, en temps réel.</dd></div>
            <div><dt className="mono-caps">Accès</dt><dd>Rôles par personne : admin, commercial, technicien, lecture seule.</dd></div>
            <div><dt className="mono-caps">Facture électronique</dt><dd>Factur-X EN 16931, envoi par une plateforme agréée.</dd></div>
          </dl>
          <div className="integrations">
            <p className="mono-caps">Se branche à vos outils</p>
            <ul>
              {INTEGRATIONS.map((i) => <li key={i} className="mono-caps">{i}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="chap chap-inst" data-track="installation" id="installation" aria-labelledby="t-inst">
        <Label id="installation" />
        <h2 id="t-inst" className="title">Installé avec vous, <span className="ink-mute">en 3 à 8 semaines.</span></h2>
        <ol className="term">
          {STEPS.map((s, i) => (
            <li key={s.cmd}>
              <code className="mono">&gt; {s.cmd}</code>
              <b>{s.title}</b>
              <span className="mono-caps term-time">{s.time}</span>
              <span className="term-out">{s.out}</span>
              <span className="mono-caps term-n">{pad2(i + 1)}/04</span>
            </li>
          ))}
        </ol>
        <p className="mono-caps chap-note">Durées indicatives, ajustées pendant l’audit.</p>
        <div className="plans" aria-label="Licences">
          {PLANS.map((p) => (
            <article key={p.name} className={`plan${p.hl ? ' is-hl' : ''}`}>
              <p className="mono-caps">Licence</p>
              <h3>{p.name}</h3>
              <p className="plan-month"><b>{p.month}</b> <span className="mono-caps">HT / mois</span></p>
              <p className="mono-caps plan-setup">Mise en service {p.setup} HT</p>
              <p className="plan-for">{p.for}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="chap chap-exec" data-track="installer" id="installer" aria-labelledby="t-exec">
        <Label id="installer" />
        <h2 id="t-exec" className="title">Installer <OSName />.</h2>
        <InstallForm />
      </section>
    </>
  )
}
