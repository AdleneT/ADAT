// Données juridiques d'ADAT : une seule source pour les mentions légales, les CGU/CGV, les règles et la confidentialité.
// Un champ laissé à null s'affiche « à compléter » sur le site : ne jamais inventer une information d'éditeur.

export const LEGAL_DATE = '20 décembre 2026'
export const LEGAL_DATE_ISO = '2026-12-20'

export const EDITOR = {
  name: 'ADAT YOLOAD' as string | null, // raison sociale ou nom de l'entrepreneur individuel
  form: 'SAS' as string | null, // forme juridique (SAS, SASU, EURL, entrepreneur individuel…)
  capital: null as string | null, // capital social (sociétés seulement)
  siren: null as string | null, // SIREN, et ville du RCS ou mention RNE
  rcs: 'RCS Paris (immatriculation en cours)' as string | null,
  vat: null as string | null, // n° de TVA intracommunautaire
  address: null as string | null, // siège social
  email: 'contact@osadat.fr' as string | null, // adresse de contact publique
  phone: '07 66 16 39 66' as string | null,
  director: 'Youssouph Camara' as string | null, // directeur ou directrice de la publication
  dpoEmail: 'contact@osadat.fr' as string | null, // adresse pour les demandes RGPD (peut être la même que email)
  court: 'Paris' as string | null, // ville du tribunal des activités économiques (ex-tribunal de commerce)
}

export const SITE_URL = 'https://adat-black.vercel.app'

// Sous-traitants ultérieurs (article 28 du RGPD). À tenir à jour avant tout nouveau service.
export interface Processor {
  name: string
  role: string
  location: string
  transfer: string
  optional?: boolean
}

export const PROCESSORS: Processor[] = [
  {
    name: 'Supabase Pte. Ltd. (avec Supabase, Inc.)',
    role: 'Base de données, comptes et authentification, fichiers déposés, historique, fonctions serveur',
    location: 'Données stockées dans l’Union européenne (Francfort, Allemagne, région AWS eu-central-1)',
    transfer: 'Accès de support possible depuis Singapour et les États-Unis, encadré par les clauses contractuelles types de la Commission européenne',
  },
  {
    name: 'Vercel Inc.',
    role: 'Hébergement et diffusion du site et de l’application, exécution du formulaire de contact',
    location: 'Réseau mondial, fonctions serveur exécutées à Paris (région cdg1)',
    transfer: 'Société américaine certifiée EU-U.S. Data Privacy Framework, et clauses contractuelles types',
  },
  {
    name: 'GitHub, Inc. (groupe Microsoft)',
    role: 'Sauvegarde nocturne de la base, chiffrée en AES-256 avant envoi, conservée 30 jours',
    location: 'États-Unis',
    transfer: 'Données chiffrées par ADAT, illisibles sans la clé ; société certifiée EU-U.S. Data Privacy Framework',
  },
  {
    name: 'Brevo (Sendinblue SAS)',
    role: 'Envoi des e-mails automatiques de l’application (relances, résumés, notifications)',
    location: 'France et Union européenne',
    transfer: 'Aucun transfert hors de l’Union européenne prévu',
  },
  {
    name: 'Resend (Plus Five Five, Inc.)',
    role: 'Transmission des demandes de démonstration envoyées depuis le site ; envoi d’e-mails de l’application si l’instance l’utilise à la place de Brevo',
    location: 'États-Unis',
    transfer: 'Clauses contractuelles types de la Commission européenne',
  },
]

// Services tiers activés seulement à la demande du client ou de ses utilisateurs : le client en est responsable.
export const THIRD_PARTY: Processor[] = [
  {
    name: 'Google (Google Drive)',
    role: 'Affichage, en lecture seule, des noms et liens des fichiers d’un dossier Drive relié à un dossier du bureau',
    location: 'Selon le compte Google de l’utilisateur',
    transfer: 'Connexion directe du navigateur à Google, jeton gardé une heure dans l’onglet',
    optional: true,
  },
  {
    name: 'Anthropic (Claude) ou tout autre assistant compatible MCP',
    role: 'Accès aux données de l’espace par un assistant d’IA, au moyen d’un jeton personnel créé par l’utilisateur',
    location: 'Selon le fournisseur choisi par le client',
    transfer: 'Relevant du contrat entre le client et ce fournisseur',
    optional: true,
  },
  {
    name: 'WhatsApp (Meta) et messagerie de l’utilisateur',
    role: 'Ouverture d’un message préparé dans l’application WhatsApp ou le logiciel de messagerie de l’utilisateur',
    location: 'Selon le service',
    transfer: 'Aucune donnée n’est envoyée par ADAT : l’utilisateur envoie lui-même le message',
    optional: true,
  },
  {
    name: 'Polices de caractères (Google Fonts, Fontshare)',
    role: 'Chargement des polices d’affichage, qui transmet l’adresse IP du visiteur à ces services',
    location: 'Selon le service',
    transfer: 'Aucune autre donnée transmise',
    optional: true,
  },
]

export const LEGAL_PAGES = [
  { href: '/mentions-legales', label: 'Mentions légales' },
  { href: '/conditions', label: 'CGU et CGV' },
  { href: '/regles-communaute', label: 'Règles de la communauté' },
  { href: '/confidentialite', label: 'Confidentialité' },
] as const
