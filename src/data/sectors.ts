// Jeux de données d'exemple par secteur. Entreprises et personnes fictives.
import type { ModuleId } from './modules'

export type SectorId = 'btp' | 'immo' | 'agence' | 'industrie' | 'sante' | 'retail' | 'b2b' | 'generic'

export interface Deal {
  title: string
  client: string
  amount: number
  stage: number
}

export interface Kpi {
  label: string
  value: number
  unit: '€' | '%' | 'j' | ''
}

export interface Sector {
  id: SectorId
  label: string
  stages: [string, string, string, string]
  deals: Deal[]
  kpis: [Kpi, Kpi, Kpi]
  modules: ModuleId[]
  agenda: { time: string; title: string }[]
}

export const SECTORS: Sector[] = [
  {
    id: 'btp', label: 'BTP',
    stages: ['Demande', 'Métré', 'Devis envoyé', 'Chantier signé'],
    deals: [
      { title: 'Rénovation cuisine', client: 'M. et Mme Arnaud', amount: 18400, stage: 2 },
      { title: 'Extension 30 m²', client: 'Famille Ledoux', amount: 62000, stage: 1 },
      { title: 'Ravalement façade', client: 'Copropriété Les Tilleuls', amount: 41500, stage: 3 },
      { title: 'Salle de bains PMR', client: 'Mme Garnier', amount: 12900, stage: 0 },
      { title: 'Toiture et isolation', client: 'SCI Belvédère', amount: 37800, stage: 2 },
      { title: 'Local commercial', client: 'Boulangerie Lemaire', amount: 54200, stage: 3 },
    ],
    kpis: [{ label: 'Devis en cours', value: 214000, unit: '€' }, { label: 'Taux de signature', value: 38, unit: '%' }, { label: 'Retenues à libérer', value: 6, unit: '' }],
    modules: ['contacts', 'devis', 'planning', 'interventions'],
    agenda: [{ time: '08:00', title: 'Réception chantier Ledoux' }, { time: '11:30', title: 'Métré façade Les Tilleuls' }, { time: '16:00', title: 'Point fournisseur menuiseries' }],
  },
  {
    id: 'immo', label: 'Immobilier',
    stages: ['Estimation', 'Mandat', 'Visites', 'Compromis'],
    deals: [
      { title: 'Appartement T4, Monceau', client: 'Mme Royer', amount: 18600, stage: 2 },
      { title: 'Maison d’architecte', client: 'M. Valentin', amount: 42000, stage: 1 },
      { title: 'Loft 120 m²', client: 'SCI Arcane', amount: 24500, stage: 3 },
      { title: 'Studio investisseur', client: 'M. Benali', amount: 6200, stage: 0 },
      { title: 'Hôtel particulier', client: 'Famille de Laage', amount: 96000, stage: 2 },
      { title: 'Duplex terrasse', client: 'Mme Ortiz', amount: 31000, stage: 1 },
    ],
    kpis: [{ label: 'Honoraires en cours', value: 218300, unit: '€' }, { label: 'Mandats exclusifs', value: 64, unit: '%' }, { label: 'Délai de vente', value: 71, unit: 'j' }],
    modules: ['contacts', 'pipeline', 'planning', 'messagerie'],
    agenda: [{ time: '09:30', title: 'Visite T4 Monceau' }, { time: '12:00', title: 'Estimation maison Valentin' }, { time: '17:45', title: 'Signature compromis loft' }],
  },
  {
    id: 'agence', label: 'Agence',
    stages: ['Brief', 'Recommandation', 'Proposition', 'Signé'],
    deals: [
      { title: 'Refonte identité', client: 'Maison Sorel', amount: 38000, stage: 2 },
      { title: 'Campagne printemps', client: 'Atelier Nuances', amount: 24500, stage: 1 },
      { title: 'Site e-commerce', client: 'Comptoir Vert', amount: 52000, stage: 3 },
      { title: 'Social media 12 mois', client: 'Hôtel Rivage', amount: 30000, stage: 0 },
      { title: 'Film de marque', client: 'Groupe Aube', amount: 67000, stage: 2 },
      { title: 'Salon professionnel', client: 'Ferrand Industrie', amount: 18700, stage: 1 },
    ],
    kpis: [{ label: 'Pipeline pondéré', value: 129400, unit: '€' }, { label: 'Marge projet', value: 42, unit: '%' }, { label: 'Temps facturable', value: 81, unit: '%' }],
    modules: ['contacts', 'pipeline', 'devis', 'reporting'],
    agenda: [{ time: '09:00', title: 'Point hebdo équipe' }, { time: '14:00', title: 'Présentation Maison Sorel' }, { time: '16:30', title: 'Brief Hôtel Rivage' }],
  },
  {
    id: 'industrie', label: 'Industrie',
    stages: ['Consultation', 'Chiffrage', 'Offre', 'Commande'],
    deals: [
      { title: 'Pièces usinées série 2', client: 'Mécanique Vauban', amount: 86000, stage: 2 },
      { title: 'Cuves inox 5 000 L', client: 'Laiterie du Bocage', amount: 142000, stage: 1 },
      { title: 'Maintenance annuelle', client: 'Papeterie Morin', amount: 48000, stage: 3 },
      { title: 'Prototype carter', client: 'Aéro Composites', amount: 21500, stage: 0 },
      { title: 'Ligne de convoyage', client: 'Logis Nord', amount: 230000, stage: 2 },
      { title: 'Pièces détachées', client: 'Hydro Alpes', amount: 17400, stage: 3 },
    ],
    kpis: [{ label: 'Offres en cours', value: 458000, unit: '€' }, { label: 'Taux de transformation', value: 31, unit: '%' }, { label: 'Délai de chiffrage', value: 4, unit: 'j' }],
    modules: ['contacts', 'devis', 'stock', 'reporting'],
    agenda: [{ time: '07:45', title: 'Revue de production' }, { time: '10:30', title: 'Audit fournisseur Vauban' }, { time: '15:00', title: 'Chiffrage ligne Logis Nord' }],
  },
  {
    id: 'sante', label: 'Santé',
    stages: ['Premier contact', 'Rendez-vous', 'Devis', 'Suivi'],
    deals: [
      { title: 'Bilan et plan de soins', client: 'Mme Perrin', amount: 2400, stage: 2 },
      { title: 'Programme 10 séances', client: 'M. Joly', amount: 900, stage: 1 },
      { title: 'Convention entreprise', client: 'Groupe Hélios', amount: 14000, stage: 3 },
      { title: 'Atelier prévention', client: 'Mairie de Sannois', amount: 3200, stage: 0 },
      { title: 'Suivi post-opératoire', client: 'Mme Colin', amount: 1800, stage: 2 },
      { title: 'Partenariat mutuelle', client: 'Mutuelle Azur', amount: 22000, stage: 1 },
    ],
    kpis: [{ label: 'Rendez-vous ce mois', value: 412, unit: '' }, { label: 'Taux d’absence', value: 4, unit: '%' }, { label: 'Délai premier rendez-vous', value: 6, unit: 'j' }],
    modules: ['contacts', 'planning', 'messagerie', 'portail'],
    agenda: [{ time: '08:30', title: 'Consultation, Mme Perrin' }, { time: '11:00', title: 'Réunion d’équipe' }, { time: '14:30', title: 'Atelier prévention Sannois' }],
  },
  {
    id: 'retail', label: 'Retail',
    stages: ['Prospect', 'Échantillon', 'Négociation', 'Référencé'],
    deals: [
      { title: 'Référencement 40 magasins', client: 'Enseigne Maréa', amount: 120000, stage: 2 },
      { title: 'Corner saisonnier', client: 'Galeries Duval', amount: 36000, stage: 1 },
      { title: 'Commande B2B', client: 'Concept store Lin', amount: 14200, stage: 3 },
      { title: 'Collection capsule', client: 'Atelier Brume', amount: 48500, stage: 0 },
      { title: 'Export Belgique', client: 'Distri Benelux', amount: 76000, stage: 2 },
      { title: 'Programme fidélité', client: 'Réseau Ciel', amount: 22000, stage: 1 },
    ],
    kpis: [{ label: 'Panier moyen', value: 86, unit: '€' }, { label: 'Clients fidèles', value: 37, unit: '%' }, { label: 'Ruptures évitées', value: 18, unit: '' }],
    modules: ['contacts', 'stock', 'automatisations', 'reporting'],
    agenda: [{ time: '09:00', title: 'Inventaire boutique Marais' }, { time: '13:30', title: 'Rendez-vous acheteur Maréa' }, { time: '18:00', title: 'Lancement capsule' }],
  },
  {
    id: 'b2b', label: 'Services B2B',
    stages: ['Lead', 'Découverte', 'Proposition', 'Contrat'],
    deals: [
      { title: 'Infogérance 50 postes', client: 'Cabinet Lavergne', amount: 54000, stage: 2 },
      { title: 'Audit sécurité', client: 'Transports Remy', amount: 18000, stage: 1 },
      { title: 'Contrat cadre 3 ans', client: 'Groupe Solane', amount: 210000, stage: 3 },
      { title: 'Formation équipe', client: 'Clinique Saint-Roch', amount: 9600, stage: 0 },
      { title: 'Migration cloud', client: 'Notaires Associés', amount: 46000, stage: 2 },
      { title: 'Support niveau 2', client: 'Ateliers Bréhat', amount: 28800, stage: 1 },
    ],
    kpis: [{ label: 'Revenu récurrent', value: 38400, unit: '€' }, { label: 'Renouvellement', value: 94, unit: '%' }, { label: 'Délai de réponse', value: 2, unit: 'j' }],
    modules: ['contacts', 'pipeline', 'devis', 'support'],
    agenda: [{ time: '09:15', title: 'Découverte Transports Remy' }, { time: '11:00', title: 'Comité Groupe Solane' }, { time: '15:30', title: 'Revue tickets prioritaires' }],
  },
  {
    id: 'generic', label: 'Autre activité',
    stages: ['Nouveau', 'Qualifié', 'Proposition', 'Gagné'],
    deals: [
      { title: 'Contrat annuel', client: 'Hôtel Saint-Clair', amount: 32000, stage: 2 },
      { title: 'Première commande', client: 'Maison Arlès', amount: 8800, stage: 1 },
      { title: 'Abonnement 12 mois', client: 'Groupe Nérée', amount: 86400, stage: 3 },
      { title: 'Demande de devis', client: 'Famille Laurent', amount: 9600, stage: 0 },
      { title: 'Extension de contrat', client: 'Atelier Morel', amount: 21000, stage: 2 },
      { title: 'Projet pilote', client: 'Studio Pléiade', amount: 12300, stage: 1 },
    ],
    kpis: [{ label: 'Pipeline ouvert', value: 170100, unit: '€' }, { label: 'Taux de signature', value: 34, unit: '%' }, { label: 'Cycle de vente', value: 23, unit: 'j' }],
    modules: ['contacts', 'pipeline', 'devis', 'planning'],
    agenda: [{ time: '10:30', title: 'Visite Hôtel Saint-Clair' }, { time: '14:00', title: 'Appel famille Laurent' }, { time: '17:15', title: 'Signature Atelier Morel' }],
  },
]

export const sectorById = (id: SectorId): Sector => SECTORS.find((s) => s.id === id) ?? SECTORS[SECTORS.length - 1]!

export const formatKpi = (k: Kpi): string => {
  const n = new Intl.NumberFormat('fr-FR').format(k.value)
  return k.unit === '€' ? `${n} €` : k.unit === '%' ? `${n} %` : k.unit === 'j' ? `${n} j` : n
}
