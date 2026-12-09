/* Déclinaison « Atelier Nord Architectes » : agence d'architecture, projets et honoraires (marque fictive). */
window.ADAT_PRESET={
  key:'adat-demo-architecture',
  title:'Atelier Nord Architectes · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600&display=swap',
  css:`body{font-family:'Space Grotesk',system-ui,sans-serif}.lock .lb2,.mb .m.brand{font-weight:600;letter-spacing:.18em;text-transform:uppercase}.lock .lb2{font-size:20px}.mb .m.brand{font-size:12px}`,
  team:[{nom:'Camille',c:'#1f3fd8'},{nom:'Hugo',c:'#111111'},{nom:'Inès',c:'#7a7f8a'},{nom:'Malik',c:'#c8553d'}],
  walls:{plan:['Plan','linear-gradient(rgba(31,63,216,.07) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,rgba(31,63,216,.07) 1px,transparent 1px) 0 0/40px 40px,radial-gradient(60% 60% at 90% 0%,rgba(31,63,216,.16),transparent 70%),#f4f5f7']},
  seed(s,{DEF_PREFS}){
    const C=[['Famille Lemaire','Claire Lemaire','claire.lemaire@mail.fr','06 18 40 22 71','Lille'],['Groupe Hélio Immobilier','Antoine Roux','a.roux@helio-immo.fr','01 53 20 18 40','Paris 9e'],['Mairie de Bois-Colombes','Service urbanisme','urbanisme@mairie-exemple.fr','01 41 19 83 00','Bois-Colombes'],['SCI Les Ateliers','Nadia Ferhat','nadia@sci-ateliers.fr','06 44 12 90 63','Roubaix'],['Hôtel Belle Rive','Pierre Gaumont','direction@hotel-bellerive.fr','03 20 55 41 10','Le Touquet'],['Coworking Canopée','Sofia Marin','sofia@canopee.work','07 82 30 14 55','Lyon']];
    s.c.forEach((x,i)=>{const r=C[i];if(r)Object.assign(x,{soc:r[0],nom:r[1],mail:r[2],tel:r[3],ville:r[4]})});
    const D=[['Maison passive · esquisse',18400],['Résidence 24 logements · APS',96000],['Réhabilitation médiathèque',64000],['Lofts en friche industrielle',41500],['Extension 12 chambres',52800],['Aménagement plateau 600 m²',22900],['Concours école primaire',15000]];
    s.deals.forEach((d,i)=>{const r=D[i];if(r){d.t=r[0];d.m=r[1]}});
    const T=['Envoyer l’esquisse à la famille Lemaire','Déposer le permis de construire Hélio','Préparer le jury de la médiathèque','Relancer la note d’honoraires SCI','Commander les maquettes 1:200','Valider le planning chantier'];
    s.tasks.forEach((t,i)=>{if(T[i])t.t=T[i]});
    const E=['Visite de site · Famille Lemaire','Revue de projets','Présentation APS au Groupe Hélio','Réunion de chantier Belle Rive','Atelier aménagement Canopée'];
    s.events.forEach((e,i)=>{if(E[i])e.t=E[i]});
    s.desk.forEach(it=>{if(it.type==='folder'&&it.cid){const c=s.c.find(x=>x.id===it.cid);if(c)it.name=c.soc}if(it.type==='note'&&it.name.startsWith('Brief')){it.name='Programme Lemaire';it.text='Maison passive 140 m², 4 chambres.\nBudget travaux 420 k€.'}});
    s.desk.forEach(it=>{if(it.type==='postit'&&/Ducret/.test(it.text))it.text='Appeler '+s.c[1].nom+' avant 11 h'});
    Object.assign(s,{brand:'Atelier Nord',accent:'#1f3fd8',goal:120000});
    s.prefs.cam=DEF_PREFS({wall:'plan',theme:'light',widgets:['agenda','next','goal','pipeline'],favs:[s.c[0].id,s.c[1].id,s.c[4].id]});
    ['hug','ine','mal'].forEach(k=>s.prefs[k]=DEF_PREFS({wall:'plan',theme:'light',widgets:['agenda','tasks']}));
    return s}
};
