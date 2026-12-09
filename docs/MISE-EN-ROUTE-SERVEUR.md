# Mise en route : sécurité et automatisations côté serveur (déc. 2026)

Tout est gratuit : Supabase (offre gratuite, avec pg_cron et pg_net), GitHub Actions, Brevo (300 e-mails par jour, sans domaine) ou Resend (100 par jour, avec domaine).
L'ordre compte : la nouvelle version de l'appli fonctionne avec l'ancienne base, mais pas l'inverse.

## 0. Avant de commencer
- Installez une application d'authentification sur votre téléphone (Google Authenticator, 1Password, Authy…) :
  après l'étape 2, les administrateurs doivent saisir un code à chaque connexion.
- Fusionnez la PR : Vercel met l'appli à jour en une minute.

## 1. SQL Editor de Supabase (dans l'ordre, un fichier à la fois, bouton Run)
1. `supabase/005_fiches_roles_factures.sql` : une ligne par fiche, droits des rôles sur mesure vérifiés par la base,
   fiches réservées, factures émises verrouillées et registre chaîné. Migre l'espace YOLOAD sans perte (copie complète
   gardée dans la table `adat_docs_avant_005`). Le résultat liste les rubriques passées en fiches et leur nombre.
2. `supabase/006_mfa_admins_jetons.sql` : double authentification obligatoire pour les admins, jetons MCP avec expiration.
3. `supabase/007_automatisations_emails.sql` : automatisations et relances côté serveur, file d'e-mails, tâches planifiées.
   Si Supabase signale `pg_cron` ou `pg_net` : Database › Extensions, activez-les, puis relancez le fichier.

Rechargez ADAT : en tant qu'admin, l'écran de connexion affiche un QR code à scanner, puis demande le code.

## 2. Fonctions Edge (Edge Functions du tableau de bord)
- **adat-mcp** : ouvrez-la, remplacez tout le code par `supabase/functions/adat-mcp/index.ts`, Deploy.
- **adat-mail** (nouvelle) : Deploy a new function › Via Editor, nom `adat-mail`, collez `supabase/functions/adat-mail/index.ts`.
  Dans ses réglages, désactivez **Verify JWT** (le contrôle est fait dans le code), Deploy.

## 3. E-mails réels (votre étape)
**Sans nom de domaine : Brevo** (gratuit, 300 e-mails par jour).
1. Créez un compte gratuit sur brevo.com.
2. Brevo › **Senders, Domains & Dedicated IPs › Senders › Add a sender** : votre adresse (ex. Gmail), puis cliquez le lien de validation reçu.
3. Brevo › **SMTP & API › API Keys › Generate a new API key**.
4. Supabase › Edge Functions › **Secrets** : `BREVO_API_KEY` = la clé, `ADAT_MAIL_FROM` = `YOLOAD <votre-adresse@gmail.com>`.
5. Test : Réglages › Cloud › E-mails automatiques montre les derniers envois et leur état.
Limite : avec une adresse Gmail comme expéditeur, certains messages peuvent arriver en indésirables. Un domaine (environ 10 € par an) règle ce point plus tard.

**Avec un domaine : Resend** (gratuit, 100 par jour) : compte resend.com, domaine vérifié, secrets `RESEND_API_KEY` et `ADAT_MAIL_FROM`.

## 4. Sauvegarde de nuit
Voir `docs/SAUVEGARDES.md` (deux secrets GitHub, 5 minutes).

## 5. Connecteur Claude (MCP)
L'ancien lien reste valable 14 jours après l'étape 1.3. Pour le remplacer :
1. ADAT › Réglages › Cloud › Connecter Claude › **Créer un jeton** (90 jours par défaut).
2. Claude › Personnaliser › Connecteurs : retirez l'ancien « ADAT », puis **Ajouter un connecteur personnalisé** :
   - si la rubrique **En-têtes de requête** est proposée : adresse `…/functions/v1/adat-mcp`, en-tête `Authorization` = `Bearer adat_…` ;
   - sinon : collez le lien complet `…/functions/v1/adat-mcp/adat_…`.

## Ce que fait maintenant le serveur
| Avant | Maintenant |
|---|---|
| Une ligne par rubrique, droits vérifiés dans le navigateur | Une ligne par fiche, droits de chaque rôle sur mesure et fiches réservées vérifiés par la base (RLS) |
| Facture émise modifiable par un membre technique | Facture émise impossible à modifier ou supprimer, inscrite dans un registre chaîné en ajout seul |
| Double authentification facultative | Obligatoire pour les admins, imposée par la base |
| Lien MCP sans expiration | Jeton qui expire (30 à 365 jours), en-tête Authorization accepté |
| Automatisations seulement navigateur ouvert | Règles exécutées par la base, relances chaque matin à 7 h |
| E-mails simulés | Tâches, jalons, résumé du matin et e-mails clients envoyés par Brevo ou Resend |
| Aucune sauvegarde | Export chiffré chaque nuit, gardé 30 jours |
