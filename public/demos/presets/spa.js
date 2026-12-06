/* Déclinaison « Kaïa Spa & Retreat » : spa et séjours bien-être, réservations et cartes cadeaux (marque fictive, aucune donnée de santé). */
window.ADAT_PRESET={
  key:'adat-demo-spa',
  title:'Kaïa Spa & Retreat · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500&family=DM+Sans:wght@400;500;600&display=swap',
  css:`body{font-family:'DM Sans',system-ui,sans-serif}.lock .lb2,.mb .m.brand{font-family:Fraunces,Georgia,serif;font-weight:500;letter-spacing:.04em}.lock .lb2{font-size:24px}.mb .m.brand{font-size:14px}.lock .lt{font-family:Fraunces,Georgia,serif}`,
  team:[{nom:'Camille',c:'#5d7a5f'},{nom:'Hugo',c:'#b08968'},{nom:'Inès',c:'#7d8f8a'},{nom:'Malik',c:'#3e4a3f'}],
  walls:{sable:['Sable','radial-gradient(70% 60% at 15% 10%,rgba(93,122,95,.22),transparent 70%),radial-gradient(60% 55% at 95% 95%,rgba(176,137,104,.24),transparent 70%),linear-gradient(170deg,#f6f2ea,#ece6db)']},
  seed(s,{DEF_PREFS}){
    const C=[['Mme Élodie Garnier','Élodie Garnier','elodie.garnier@mail.fr','06 21 48 73 10','Annecy'],['Comité d’entreprise Alpina','Thomas Brun','ce@alpina-exemple.fr','04 50 12 66 30','Annecy'],['Hôtel du Lac Bleu','Sarah Vidal','reception@hotel-lacbleu.fr','04 50 60 21 00','Talloires'],['M. et Mme Okafor','David Okafor','d.okafor@mail.com','07 61 33 20 48','Genève'],['Agence Évasion Prestige','Julie Ramos','julie@evasion-prestige.fr','01 42 80 33 19','Paris 16e'],['Studio Yoga Lumen','Anaïs Perret','anais@lumen-yoga.fr','06 88 14 25 70','Chambéry']];
    s.c.forEach((x,i)=>{const r=C[i];if(r)Object.assign(x,{soc:r[0],nom:r[1],mail:r[2],tel:r[3],ville:r[4]})});
    const D=[['Retraite 3 jours · duo',1980],['Journées bien-être équipe · 40 pers.',14800],['Partenariat soins hôtel',22000],['Séjour anniversaire',2650],['Forfaits clients agence',9600],['Résidence yoga d’automne',7200],['Cartes cadeaux Noël',4800]];
    s.deals.forEach((d,i)=>{const r=D[i];if(r){d.t=r[0];d.m=r[1]}});
    const T=['Confirmer la retraite d’Élodie','Envoyer le programme au CE Alpina','Préparer les cartes cadeaux de Noël','Relancer l’agence Évasion','Mettre à jour la carte des soins','Planifier les praticiens de décembre'];
    s.tasks.forEach((t,i)=>{if(T[i])t.t=T[i]});
    const E=['Accueil retraite · Élodie Garnier','Brief équipe du matin','Visite du CE Alpina','Point partenariat Hôtel du Lac Bleu','Atelier yoga Lumen'];
    s.events.forEach((e,i)=>{if(E[i])e.t=E[i]});
    s.desk.forEach(it=>{if(it.type==='folder'&&it.cid){const c=s.c.find(x=>x.id===it.cid);if(c)it.name=c.soc}if(it.type==='note'&&it.name.startsWith('Brief')){it.name='Préférences Élodie';it.text='Chambre côté lac, thé blanc.\nArrivée vendredi 16 h.'}});
    s.desk.forEach(it=>{if(it.type==='postit'&&/Ducret/.test(it.text))it.text='Appeler '+s.c[1].nom+' avant 11 h'});
    Object.assign(s,{brand:'Kaïa',accent:'#5d7a5f',goal:40000});
    s.prefs.cam=DEF_PREFS({wall:'sable',theme:'light',widgets:['agenda','next','goal','pipeline'],favs:[s.c[0].id,s.c[2].id,s.c[1].id]});
    ['hug','ine','mal'].forEach(k=>s.prefs[k]=DEF_PREFS({wall:'sable',theme:'light',widgets:['agenda','tasks']}));
    return s},
  after(s){['resa','fid'].forEach(k=>s.mods[k]=true)}
};
