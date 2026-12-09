// Les 12 cartouches du configurateur. Fiche technique en mono, affichée au survol (chapitres 03 et 04).

export type ModuleId =
  | 'contacts'
  | 'pipeline'
  | 'devis'
  | 'planning'
  | 'messagerie'
  | 'support'
  | 'reporting'
  | 'automatisations'
  | 'portail'
  | 'ia'
  | 'stock'
  | 'interventions'

export interface ModuleDef {
  id: ModuleId
  code: string
  name: string
  line: string
  spec: string[]
}

export const MODULES: ModuleDef[] = [
  { id: 'contacts', code: 'SYS.MOD.01', name: 'Contacts', line: 'Fiches clients et dossiers qui se remplissent seuls.', spec: ['Import CSV, vCard, Google, Outlook', 'Champs sur mesure', 'Historique complet par client'] },
  { id: 'pipeline', code: 'SYS.MOD.02', name: 'Pipeline', line: 'Vos affaires par étape, glissées d’une colonne à l’autre.', spec: ['Étapes à vos intitulés', 'Objectifs mensuels', 'Relances automatiques'] },
  { id: 'devis', code: 'SYS.MOD.03', name: 'Devis & factures', line: 'Devis signés en ligne, factures électroniques.', spec: ['Factur-X EN 16931', 'Signature électronique simple', 'Avoirs et facture chaînée'] },
  { id: 'planning', code: 'SYS.MOD.04', name: 'Planning', line: 'Agenda d’équipe, rendez-vous, tournées.', spec: ['Synchronisation .ics', 'Vue par personne', 'Rappels SMS et e-mail'] },
  { id: 'messagerie', code: 'SYS.MOD.05', name: 'Messagerie', line: 'WhatsApp et e-mail sur la fiche du client.', spec: ['API WhatsApp Business', 'Modèles approuvés', 'Règle des 24 heures'] },
  { id: 'support', code: 'SYS.MOD.06', name: 'Support', line: 'Tickets, délais par priorité, notes internes.', spec: ['Délais de réponse suivis', 'Affectation automatique', 'Historique par client'] },
  { id: 'reporting', code: 'SYS.MOD.07', name: 'Reporting', line: 'Chiffre d’affaires, marge, pipeline, en direct.', spec: ['Tableaux de bord par rôle', 'Export CSV', 'Objectifs et écarts'] },
  { id: 'automatisations', code: 'SYS.MOD.08', name: 'Automatisations', line: 'Quand ceci arrive, faire cela. Sans y penser.', spec: ['Déclencheurs sur mesure', 'Tâches, e-mails, relances', 'Journal des exécutions'] },
  { id: 'portail', code: 'SYS.MOD.09', name: 'Portail client', line: 'Vos clients suivent leurs dossiers en ligne.', spec: ['Accès par lien sécurisé', 'Documents et signatures', 'À votre marque'] },
  { id: 'ia', code: 'SYS.MOD.10', name: 'Assistant IA', line: 'Résume, rédige, prépare la prochaine action.', spec: ['Résumé des échanges', 'Brouillons de réponse', 'Données non utilisées pour l’entraînement'] },
  { id: 'stock', code: 'SYS.MOD.11', name: 'Stock', line: 'Articles, seuils d’alerte, mouvements.', spec: ['Inventaire par site', 'Alertes de seuil', 'Lien avec les devis'] },
  { id: 'interventions', code: 'SYS.MOD.12', name: 'Interventions', line: 'Bons d’intervention signés sur le terrain.', spec: ['Mobile hors ligne', 'Photos et signature', 'Facturation à la clôture'] },
]

export const moduleById = (id: ModuleId): ModuleDef => MODULES.find((m) => m.id === id) ?? MODULES[0]!
