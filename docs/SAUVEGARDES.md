# Sauvegardes de la base ADAT

L'offre gratuite de Supabase ne fait aucune sauvegarde. ADAT en fait une chaque nuit avec GitHub Actions
(`.github/workflows/sauvegarde-nuit.yml`), gratuitement.

## Ce qui est sauvegardé
- Chaque nuit à 2 h 30 (heure de Paris en hiver) : export complet des schémas `public` (toutes les données ADAT,
  l'historique, le registre des factures) et `auth` (les comptes), au format `pg_dump`.
- Le fichier est chiffré en AES-256 avec votre phrase secrète, puis gardé 30 jours dans l'onglet **Actions** du dépôt
  (chaque exécution › **Artifacts**). Le dépôt est privé ; sans la phrase, le fichier est illisible.
- Pas encore inclus : les fichiers déposés sur les bureaux (bucket `adat-files`). Ils restent aussi dans le navigateur de chaque membre.

## Mise en place (une fois, 5 minutes)
1. Supabase › bouton **Connect** en haut › onglet **Connection string** › **Session pooler** : copiez l'adresse
   (`postgresql://postgres.ibxcmskqmmqgjvjtkzic:[YOUR-PASSWORD]@aws-…pooler.supabase.com:5432/postgres`)
   et remplacez `[YOUR-PASSWORD]` par le mot de passe de la base. Mot de passe oublié : Project Settings › Database › **Reset database password**
   (sans effet sur l'appli, qui n'utilise pas ce mot de passe).
2. GitHub › dépôt ADAT › **Settings › Secrets and variables › Actions › New repository secret** :
   - `SUPABASE_DB_URL` : l'adresse de l'étape 1 ;
   - `BACKUP_PASSPHRASE` : une longue phrase choisie par vous. **Gardez-la dans votre gestionnaire de mots de passe** : sans elle, aucune restauration possible.
3. GitHub › **Actions › Sauvegarde de nuit › Run workflow** pour tester tout de suite. L'exécution doit être verte
   et afficher « Tables exportées : … ».

## Restaurer
1. Téléchargez l'artefact du jour voulu (Actions › exécution › Artifacts), puis déchiffrez :
   `gpg --decrypt adat-AAAA-MM-JJ.dump.gpg > adat.dump` (la phrase secrète est demandée).
2. Vérifiez l'empreinte : `sha256sum -c adat-AAAA-MM-JJ.sha256`.
3. Restauration complète dans un projet Supabase vide :
   `pg_restore --no-owner --no-privileges -d "<adresse Session pooler du projet>" adat.dump`.
   Pour récupérer une seule fiche, l'historique de 30 jours (Réglages › Cloud › Historique des versions) suffit le plus souvent.
