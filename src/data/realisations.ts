// Exemples de CRM sur mesure, chacun à la charte de son client. Marques et données fictives.
// Captures PNG dans public/realisations/, démos jouables dans public/demos/<id>/ (npm run demos).
export interface Realisation {
  id: string
  brand: string
  sector: string
}

export const REALISATIONS: Realisation[] = [
  { id: 'vins', brand: 'Domaine Solenne', sector: 'Maison de vins' },
  { id: 'architecture', brand: 'Atelier Nord', sector: 'Agence d’architecture' },
  { id: 'spa', brand: 'Kaïa Spa & Retreat', sector: 'Spa et séjours bien-être' },
  { id: 'amane', brand: 'Amane', sector: 'Conciergerie de luxe' },
  { id: 'immobilier', brand: 'Vauclair Immobilier', sector: 'Immobilier de prestige' },
  { id: 'supercar', brand: 'Fulmine', sector: 'Location de supercars' },
]
