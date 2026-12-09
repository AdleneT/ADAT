# ADAT

CRM sur mesure en marque blanche, conçu comme un système d'exploitation.

## Structure
- `src/` : landing « le site est l'OS » (Next.js 16, App Router). Tokens de design dans `src/design/tokens.ts`, données de secteur dans `src/data/`, état de l'OS dans `src/store/os.ts`, moteur de scroll dans `src/engine/`.
- Chapitres : `src/chapters/00-boot` (BIOS, nom et secteur), `01-desktop` (bureau à fenêtres, version téléphone dans `Phone.tsx`), `02-chaos` (Matter.js → Kanban), `03-config` (cartouches glissées, Flip), `04-core` (scène R3F WebGPU/TSL, repli WebGL2), `05-install` (terminal piloté par le scroll, licences), `06` dans `src/os/InstallForm.tsx` (Server Action + Zod + Resend). Contenu serveur et textes dans `src/chapters/static/Chapters.tsx`.
- `crm/` : le socle du CRM, découpé en modules. `crm/index.html` est la coquille, `crm/styles/NN-*.css` et `crm/js/NN-*.js` sont concaténés dans l'ordre de leur numéro par `scripts/build-crm.mjs`. Le résultat, `public/app/index.html`, reste un fichier unique et autonome (portable sur n'importe quel serveur), servi sur `/app`.
- `public/demos/presets/` : un préréglage par client (charte, équipe, données, modules, cloud). `scripts/build-demos.mjs` en tire `public/demos/<client>/index.html` et calcule les empreintes CSP dans `.generated/`. Les pages générées ne sont pas versionnées.
- Une instance sans `cloud` et sans `demo:false` est une démo (codes PIN 1111 à 4444 affichés). Une vraie instance n'a aucun code par défaut : chaque membre choisit le sien au premier déverrouillage.
- `tests/` : tests de bout en bout Playwright (CRM, 13+ modules, démos, CSP, codes PIN).

## Socle : ce qui se règle sans code
- Appli **Tableaux** (`crm/js/51-tableaux.js`) : vue dense de tous les objets, tri, filtre, colonnes, totaux, CSV, édition en place, actions groupées, clavier.
- **⌘K** (`crm/js/52-interactions.js`) : recherche et création (« Rappeler Paul demain @Hugo »), raccourcis (`?` pour l'aide), mentions @, hors ligne (`public/adat-sw.js`).
- **Sans code** (`crm/js/53-sans-code.js`) : objets sur mesure (Réglages › Objets), plusieurs pipelines (Réglages › Pipelines), rôles sur mesure (Réglages › Équipe), champs de tâches, automatisations « quand… et si… alors… », appli **Rapports** (épinglables sur le bureau).
- Système de design : `crm/styles/12-design.css` (jetons), téléphone : `crm/styles/14-mobile.css`.

## Commandes
- `npm run dev` : génère le CRM et les démos, puis lance le serveur de développement
- `npm run build` : idem puis build de production (Vercel le lance à chaque push)
- `npm run crm` : régénère seulement le CRM et les démos
- `npm test` : build, serveur sur le port 3123 et tests Playwright
- `npm run typecheck`

## Sécurité
- En-têtes dans `next.config.ts` : CSP stricte à empreintes SHA-256 pour le CRM et les démos (aucun script injecté ne s'exécute), CSP du site, `nosniff`, HSTS, `Referrer-Policy`, `Permissions-Policy`, anti-iframe.
- Codes PIN : 5 erreurs puis attente de 30 s qui double à chaque erreur.

## Back-end (Supabase, offre gratuite)
- `supabase/*.sql` à exécuter dans l'ordre (schema, 002 à 007). Depuis 005 : une ligne par fiche (`adat_records`), droits des rôles sur mesure et fiches réservées vérifiés par la base, factures émises verrouillées et registre chaîné (`adat_invoice_ledger`). 006 : double authentification obligatoire pour les admins, jetons MCP qui expirent. 007 : automatisations, relances du matin et file d'e-mails (pg_cron + fonction Edge `adat-mail` + Resend).
- Fonctions Edge : `supabase/functions/` (`adat-mcp`, `adat-live`, `adat-mail`).
- Mise en route pas à pas : `docs/MISE-EN-ROUTE-SERVEUR.md`. Sauvegarde de nuit chiffrée : `docs/SAUVEGARDES.md`.

## Variables d'environnement (Vercel)
- `RESEND_API_KEY` et `CONTACT_TO` : envoi des demandes de démo. Sans elles, le formulaire affiche que l'envoi n'est pas encore branché.
- `CONTACT_FROM` (facultative) : expéditeur, sur un domaine vérifié chez Resend.
