# ADAT

CRM sur mesure en marque blanche, conçu comme un système d'exploitation.

## Structure
- `src/` : landing « le site est l'OS » (Next.js 16, App Router). Tokens de design dans `src/design/tokens.ts`, données de secteur dans `src/data/`, état de l'OS dans `src/store/os.ts`, moteur de scroll dans `src/engine/`.
- Chapitres : `src/chapters/00-boot` (BIOS, nom et secteur), `01-desktop` (bureau à fenêtres, version téléphone dans `Phone.tsx`), `02-chaos` (Matter.js → Kanban), `03-config` (cartouches glissées, Flip), `04-core` (scène R3F WebGPU/TSL, repli WebGL2), `05-install` (terminal piloté par le scroll, licences), `06` dans `src/os/InstallForm.tsx` (Server Action + Zod + Resend). Contenu serveur et textes dans `src/chapters/static/Chapters.tsx`.
- `public/app/` : le CRM master en marque blanche, servi tel quel sur `/app`.
- `public/demos/` : les déclinaisons clientes (Vauclair, Amane, Fulmine), régénérées par `npm run demos` après chaque changement du master ou d'un préréglage.

## Commandes
- `npm run dev` : serveur de développement
- `npm run build` : build de production (Vercel le lance à chaque push)
- `npm run typecheck`

## Variables d'environnement (Vercel)
- `RESEND_API_KEY` et `CONTACT_TO` : envoi des demandes de démo. Sans elles, le formulaire affiche que l'envoi n'est pas encore branché.
- `CONTACT_FROM` (facultative) : expéditeur, sur un domaine vérifié chez Resend.
