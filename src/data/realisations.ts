// Exemples de CRM sur mesure, chacun à la charte de son client. Marques et données fictives.
// Captures PNG dans public/realisations/, démos jouables dans public/demos/<id>/ (npm run demos).
export interface Realisation {
  id: string
  brand: string
  sector: string
  line: string
  palette: string[]
  type: string
}

export const REALISATIONS: Realisation[] = [
  { id: 'vins', brand: 'Domaine Solenne', sector: 'Maison de vins', line: 'Allocations, cartes des restaurants, tarifs professionnels.', palette: ['#6D1A2A', '#A5793A', '#F7F1EA'], type: 'Playfair Display · Inter' },
  { id: 'architecture', brand: 'Atelier Nord', sector: 'Agence d’architecture', line: 'Projets par phase, honoraires, tableau de bord.', palette: ['#1F3FD8', '#111111', '#F4F5F7'], type: 'Space Grotesk' },
  { id: 'spa', brand: 'Kaïa Spa & Retreat', sector: 'Spa et séjours bien-être', line: 'Réservations de salles, cartes cadeaux, fidélité.', palette: ['#5D7A5F', '#B08968', '#F6F2EA'], type: 'Fraunces · DM Sans' },
  { id: 'amane', brand: 'Amane', sector: 'Conciergerie de luxe', line: 'Flotte de véhicules, membres, événements privés.', palette: ['#111111', '#8A6A3B', '#FAF8F4'], type: 'Bodoni Moda · Jost' },
  { id: 'immobilier', brand: 'Vauclair Immobilier', sector: 'Immobilier de prestige', line: 'Mandats, visites, devis et factures électroniques.', palette: ['#1F4D3A', '#B08D57', '#F5F2EA'], type: 'Cormorant Garamond' },
  { id: 'supercar', brand: 'Fulmine', sector: 'Location de supercars', line: 'Planning de la flotte, abonnements, livraisons.', palette: ['#F5B800', '#111111', '#F4F4F2'], type: 'Michroma · Chakra Petch' },
]
