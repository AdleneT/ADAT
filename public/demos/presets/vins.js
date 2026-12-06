/* Déclinaison « Domaine Solenne » : maison de vins, ventes aux restaurants et cavistes (marque fictive). */
window.ADAT_PRESET={
  key:'adat-demo-vins',
  title:'Domaine Solenne · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600&family=Inter:wght@400;500;600&display=swap',
  css:`body{font-family:Inter,system-ui,sans-serif}.lock .lb2,.mb .m.brand{font-family:'Playfair Display',Georgia,serif;font-weight:600;letter-spacing:.02em}.lock .lb2{font-size:24px}.mb .m.brand{font-size:14px}.lock .lt{font-family:'Playfair Display',Georgia,serif}`,
  team:[{nom:'Camille',c:'#6d1a2a'},{nom:'Hugo',c:'#a5793a'},{nom:'Inès',c:'#5b5148'},{nom:'Malik',c:'#2f4a3a'}],
  walls:{cuvee:['Cuvée','radial-gradient(70% 60% at 85% 10%,rgba(109,26,42,.22),transparent 70%),radial-gradient(60% 50% at 10% 100%,rgba(165,121,58,.20),transparent 70%),linear-gradient(160deg,#f7f1ea,#efe6dc)']},
  seed(s,{DEF_PREFS}){
    const C=[['Le Comptoir des Halles','Julien Mercier','julien@comptoirdeshalles.fr','06 14 22 81 09','Lyon'],['Cave Saint-Vincent','Hélène Brissac','helene@cave-saintvincent.fr','06 31 48 20 77','Bordeaux'],['Hôtel des Arts','Romain Lefort','sommelier@hoteldesarts.fr','01 44 18 60 20','Paris 6e'],['Bistrot Margaux','Inès Darmon','contact@bistrotmargaux.fr','04 91 22 33 10','Marseille'],['Épicerie Fine Alba','Marco Alba','marco@alba-epicerie.fr','06 70 81 44 19','Annecy'],['Club Œnologie Riviera','Claire Duval','club@oeno-riviera.fr','06 52 90 17 44','Nice']];
    s.c.forEach((x,i)=>{const r=C[i];if(r)Object.assign(x,{soc:r[0],nom:r[1],mail:r[2],tel:r[3],ville:r[4]})});
    const D=[['Carte des vins 2027 · 40 références',12400],['Allocation Grand Cru · 120 bouteilles',18600],['Accords mets et vins · banquets',9800],['Mise en avant rayon Fêtes',4200],['Contrat annuel · vin au verre',26400],['Dégustation privée membres',3600],['Coffrets entreprise',5100]];
    s.deals.forEach((d,i)=>{const r=D[i];if(r){d.t=r[0];d.m=r[1]}});
    const T=['Relancer Hélène sur l’allocation Grand Cru','Préparer les échantillons pour l’Hôtel des Arts','Envoyer la facture du Bistrot Margaux','Organiser la dégustation du club','Mettre à jour le tarif professionnel 2027','Confirmer la livraison des Fêtes'];
    s.tasks.forEach((t,i)=>{if(T[i])t.t=T[i]});
    const E=['Dégustation au Comptoir des Halles','Point commercial hebdo','Visite du sommelier de l’Hôtel des Arts','Déjeuner Cave Saint-Vincent','Salon des vins de Lyon'];
    s.events.forEach((e,i)=>{if(E[i])e.t=E[i]});
    s.desk.forEach(it=>{if(it.type==='folder'&&it.cid){const c=s.c.find(x=>x.id===it.cid);if(c)it.name=c.soc}if(it.type==='note'&&it.name.startsWith('Brief')){it.name='Brief Comptoir des Halles';it.text='Nouvelle carte au printemps.\nPrivilégier les vins de propriétaires.'}});
    s.desk.forEach(it=>{if(it.type==='postit'&&/Ducret/.test(it.text))it.text='Appeler '+s.c[1].nom+' avant 11 h'});
    Object.assign(s,{brand:'Domaine Solenne',accent:'#6d1a2a',goal:60000});
    s.prefs.cam=DEF_PREFS({wall:'cuvee',theme:'light',widgets:['agenda','next','goal','pipeline'],favs:[s.c[0].id,s.c[1].id,s.c[2].id]});
    ['hug','ine','mal'].forEach(k=>s.prefs[k]=DEF_PREFS({wall:'cuvee',theme:'light',widgets:['agenda','tasks']}));
    return s}
};
