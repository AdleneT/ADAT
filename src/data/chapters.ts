// Les 7 temps de l'expérience. L'ordre et les identifiants pilotent la barre système, le Spotlight et le clavier.

export interface ChapterDef {
  n: number
  id: string
  code: string
  name: string
  title: string
}

export const CHAPTERS: ChapterDef[] = [
  { n: 0, id: 'boot', code: 'SYS.BOOT', name: 'Démarrage', title: 'Démarrage du système' },
  { n: 1, id: 'desktop', code: 'SYS.DESK', name: 'Bureau', title: 'Votre entreprise mérite son propre système.' },
  { n: 2, id: 'chaos', code: 'SYS.SORT', name: 'Chaos', title: 'Vos outils éparpillés. Un seul système.' },
  { n: 3, id: 'sur-mesure', code: 'SYS.CONF', name: 'Sur mesure', title: 'Pas un logiciel standard. Le vôtre.' },
  { n: 4, id: 'noyau', code: 'SYS.CORE', name: 'Noyau', title: 'Un noyau solide, hébergé en France.' },
  { n: 5, id: 'installation', code: 'SYS.INST', name: 'Installation', title: 'Installé avec vous, en quelques semaines.' },
  { n: 6, id: 'installer', code: 'SYS.EXEC', name: 'Installer', title: 'Votre OS est prêt à être installé.' },
]

export const pad2 = (n: number): string => String(n).padStart(2, '0')
