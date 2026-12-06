# ADAT · CRM sur mesure premium en marque blanche

- `/` : landing page (`index.html`, images dans `assets/`, `robots.txt`, `sitemap.xml`).
- `/app/` : le master CRM-OS en marque blanche (`app/index.html`, fichier unique, aucune dépendance hormis Google Fonts). Codes PIN de démo : 1111, 2222, 3333, 4444.
- `/demos/immobilier/`, `/demos/amane/`, `/demos/supercar/` : trois déclinaisons clientes générées à partir du master.

## Déclinaisons clientes

Une déclinaison = le master + un préréglage `demos/presets/<nom>.js` (`window.ADAT_PRESET`) : clé de stockage, titre, polices, CSS de marque, équipe, fonds d'écran, données de départ (`seed`), modules installés et leurs données (`after`). Le master lit ce préréglage s'il existe, sinon il reste neutre.

Après toute modification du master ou d'un préréglage :

```
node scripts/build-demos.mjs
```

Données enregistrées dans le navigateur (localStorage et IndexedDB). À brancher : serveur, plateforme agréée de facturation électronique, API WhatsApp Business, envoi d'e-mails.

## Landing
`index.html` utilise GSAP 3.12.5, ScrollTrigger et Lenis 1.1.13, hébergés dans `vendor/` (aucun CDN). Les animations sont coupées en mouvement réduit, et les épinglages sous 900 px.
