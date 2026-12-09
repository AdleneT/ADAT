/* Déclinaison « Vauclair Immobilier » : gérant immobilier de prestige (marque fictive). */
window.ADAT_PRESET={
  key:'adat-demo-immobilier',
  title:'Vauclair Immobilier · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&display=swap',
  css:`.lock .lb2,.mb .m.brand{font-family:'Cormorant Garamond',Georgia,serif;font-weight:600;letter-spacing:.06em;text-transform:uppercase}.lock .lb2{font-size:20px}.mb .m.brand{font-size:14px}`,
  team:[{nom:'Camille',c:'#1f4d3a'},{nom:'Hugo',c:'#a2845e'},{nom:'Inès',c:'#6b7f5e'},{nom:'Malik',c:'#3c5a6b'}],
  walls:{vauclair:['Vauclair','url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27 viewBox=%270 0 160 160%27%3E%3Cg fill=%27none%27 stroke=%27%231f4d3a%27 stroke-opacity=%27.06%27%3E%3Cpath d=%27M0 .5h160M.5 0v160M80 0v160M0 80h160%27/%3E%3Cpath d=%27M20 160V60a60 60 0 0 1 120 0v100%27 stroke-opacity=%27.05%27/%3E%3C/g%3E%3C/svg%3E"),radial-gradient(110% 90% at 85% 0%,light-dark(#e3ece5,#16241d) 0%,transparent 60%),radial-gradient(90% 80% at 0% 100%,light-dark(#efe7da,#1f1a13) 0%,transparent 55%),light-dark(#f2f1ec,#101412)']},
  seed(s,{uid,dPlus,DEF_PREFS,TEAM}){
    const c=[['SCI Hauterive','Claire Hauterive','claire@sci-hauterive.fr','06 14 22 38 51','Paris 16e'],['Famille de Rosnay','Bertrand de Rosnay','b.derosnay@orange.fr','06 31 72 40 18','Neuilly-sur-Seine'],['Cabinet Lemaire Avocats','Me Sophie Lemaire','s.lemaire@lemaire-avocats.fr','01 44 18 62 30','Paris 8e'],['M. et Mme Okafor','David Okafor','david.okafor@gmail.com','07 62 18 45 90','Paris 7e'],['Patrimoine Alcazar','Inès Alcazar','contact@patrimoine-alcazar.fr','06 70 45 81 22','Saint-Germain-en-Laye'],['M. Thomas Ricci','Thomas Ricci','t.ricci@riccigroup.it','+39 335 812 4471','Milan']].map(([soc,nom,mail,tel,ville])=>({id:uid(),soc,nom,mail,tel,ville}));
    const deals=[['Vente hôtel particulier Passy',0,186000,'nego','cam'],['Mandat de gestion · 4 lots',1,14400,'proposition','hug'],['Recherche appartement familial 7e',3,72000,'qualifie','ine'],['Bureaux 220 m² · bail 3-6-9',2,21600,'gagne','mal'],['Estimation portefeuille',4,9500,'nouveau','cam'],['Pied-à-terre Rive gauche',5,48000,'proposition','hug'],['Villa Le Vésinet',4,64000,'perdu','ine']].map(([t,ci,m,st,o])=>({id:uid(),t,cid:c[ci].id,m,st,o}));
    const tasks=[['Envoyer le compromis au notaire',0,'cam',false],['Relancer M. Ricci après la visite',1,'hug',false],['Quittances de décembre · SCI Hauterive',-1,'mal',false],['Photos et visite virtuelle du duplex Trocadéro',2,'ine',false],['Renouveler le mandat exclusif avenue Foch',6,'cam',false],['État des lieux de sortie rue de Lille',-2,'mal',true]].map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
    const events=[['Visite privée · hôtel particulier Passy',0,'11:00',0],['Point portefeuille hebdo',1,'09:00',null],['Signature bail · Cabinet Lemaire',2,'15:00',2],['Visite duplex Trocadéro · M. Ricci',3,'17:30',5],['Estimation à Saint-Germain',5,'10:00',4]].map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
    const docs=[{id:uid(),type:'devis',num:'D-2026-041',cid:c[1].id,deal:deals[1].id,date:dPlus(-4),st:'envoye',lines:[{id:uid(),d:'Gestion locative · 4 lots (honoraires annuels)',q:4,p:3000},{id:uid(),d:'Assurance loyers impayés',q:4,p:600}]},
      {id:uid(),type:'facture',num:'F-2026-118',cid:c[2].id,date:dPlus(-2),st:'attente',lines:[{id:uid(),d:'Honoraires de location · bureaux 220 m²',q:1,p:18000}]},
      {id:uid(),type:'facture',num:'F-2026-117',cid:c[0].id,date:dPlus(-28),st:'paye',lines:[{id:uid(),d:'Gestion locative · novembre',q:1,p:2350}]}];
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
    const f1=F({type:'folder',name:'SCI Hauterive',cid:c[0].id});
    F({type:'note',name:'Hôtel particulier Passy',text:'480 m², jardin 300 m², 6 chambres.\nOffre à 7,4 M€ reçue, vendeur vise 7,6 M€.\nCompromis visé avant le 20.',parent:f1.id});
    F({type:'folder',name:'Famille de Rosnay',cid:c[1].id});
    F({type:'smart',name:'Loyers à encaisser',rule:'unpaid'});
    F({type:'smart',name:'Tâches en retard',rule:'late'});
    F({type:'folder',name:'Mandats exclusifs'});
    F({type:'note',name:'Acquéreurs qualifiés',text:'M. Ricci · 2 à 3 M€ · Rive gauche, vue.\nM. et Mme Okafor · 5 pièces, 7e ou 16e, école à pied.'});
    F({type:'postit',name:'Post-it',text:'Rappeler Me Lemaire avant 11 h',color:'vert'});
    F({type:'postit',name:'Post-it',text:'Diagnostics DPE avenue Foch à commander',color:'jaune'});
    TEAM.slice(1).forEach(t=>F({type:'postit',name:'Post-it',owner:t.id,text:'Bienvenue '+t.nom+' ! Ce bureau est le vôtre : fond, couleurs et widgets se règlent dans Réglages.',color:'vert'}));
    Object.assign(s,{brand:'Vauclair Immobilier',accent:'#1f4d3a',c,deals,tasks,events,docs,desk,seq:{devis:42,facture:119},goal:120000,
      prefs:{cam:DEF_PREFS({wall:'vauclair',theme:'light',widgets:['agenda','next','goal','pipeline'],favs:[c[0].id,c[1].id,c[5].id]}),hug:DEF_PREFS({wall:'vauclair',theme:'light',widgets:['agenda','tasks']}),ine:DEF_PREFS({wall:'vauclair',theme:'light',widgets:['clock','agenda']}),mal:DEF_PREFS({wall:'vauclair',theme:'light',widgets:['agenda','invoices']})}});
    const ago=h=>new Date(Date.now()-h*36e5).toISOString();
    s.inbox=[{id:uid(),cid:c[5].id,ch:'wa',unread:1,m:[{w:'out',t:'Bonsoir Monsieur Ricci, le duplex Trocadéro se libère jeudi. Je vous le réserve à 17 h 30 ?',at:ago(22),by:'hug',st:'read'},{w:'in',t:'Parfait, j’arrive de Milan le matin. Pouvez-vous m’envoyer les plans ?',at:ago(1.2)}]},
      {id:uid(),cid:c[1].id,ch:'mail',subj:'Mandat de gestion · nos 4 appartements',unread:1,m:[{w:'in',t:'Bonjour,\n\nNous avons bien reçu votre proposition. Pourriez-vous préciser ce que couvre l’assurance loyers impayés ?\n\nBien à vous,\nBertrand de Rosnay',at:ago(4)}]}];
    c[5].waOpt=dPlus(-20);
    return s},
  chat:{grp:{u:1,m:[{w:'hug',t:'M. Ricci veut voir le duplex jeudi, je bloque le créneau.'},{w:'cam',t:'Top. L’offre sur Passy est à 7,4 M€, on en parle au point de demain.'},{w:'ine',t:'Les photos du Trocadéro sont dans le dossier Mandats exclusifs.'}]},'cam-hug':{u:1,m:[{w:'hug',t:'Tu peux relire le mandat de gestion Rosnay avant envoi ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Visite virtuelle prête pour vendredi.'}]}},
  after(s,{uid,dPlus}){
    ['immo','abo','camp','form'].forEach(k=>s.mods[k]=true);
    const c=s.c;
    s.gm.immo=[{id:uid(),t:'Hôtel particulier avec jardin · Passy',st:'offre',tx:'Vente',type:'Maison',prix:7600000,surf:480,pieces:11,adr:'Rue de l’Assomption, Paris 16e',dpe:'D',cid:c[0].id,mandat:'Exclusif',mandEnd:dPlus(45),hon:3,u:'cam',vis:[{id:uid(),d:dPlus(0),h:'11:00',cid:'',who:'Acquéreur privé',avis:''}],created:dPlus(-50)},
      {id:uid(),t:'Duplex vue tour Eiffel · Trocadéro',st:'mandat',tx:'Vente',type:'Appartement',prix:2950000,surf:162,pieces:5,adr:'Avenue Paul-Doumer, Paris 16e',dpe:'C',cid:c[4].id,mandat:'Exclusif',mandEnd:dPlus(18),hon:4,u:'hug',vis:[{id:uid(),d:dPlus(3),h:'17:30',cid:c[5].id,who:'',avis:''}],created:dPlus(-25)},
      {id:uid(),t:'Appartement haussmannien · avenue Foch',st:'mandat',tx:'Vente',type:'Appartement',prix:4200000,surf:245,pieces:7,adr:'Avenue Foch, Paris 16e',dpe:'E',cid:c[1].id,mandat:'Exclusif',mandEnd:dPlus(9),hon:3.5,u:'cam',vis:[],created:dPlus(-80)},
      {id:uid(),t:'Bureaux 220 m² · Monceau',st:'vendu',tx:'Location',type:'Bureau',prix:18000,surf:220,pieces:8,adr:'Rue de Monceau, Paris 8e',dpe:'C',cid:c[0].id,mandat:'Simple',mandEnd:dPlus(-5),hon:0,u:'mal',vis:[],created:dPlus(-70)},
      {id:uid(),t:'Pied-à-terre · rue de Lille',st:'estim',tx:'Location',type:'Appartement',prix:4800,surf:74,pieces:3,adr:'Rue de Lille, Paris 7e',dpe:'D',cid:c[1].id,mandat:'Simple',mandEnd:dPlus(120),hon:0,u:'ine',vis:[],created:dPlus(-4)}];
    s.gm.abo=[{id:uid(),t:'Gestion locative · 4 lots',cid:c[0].id,st:'actif',p:2350,per:'mois',start:dPlus(-200),next:dPlus(3),auto:false,created:dPlus(-200)},{id:uid(),t:'Gestion locative · bureaux Monceau',cid:c[2].id,st:'actif',p:1500,per:'mois',start:dPlus(-30),next:dPlus(12),auto:false,created:dPlus(-30)}];
    s.gm.camp=[{id:uid(),t:'Nouveaux mandats exclusifs',seg:'all',subj:'{prenom}, en avant-première : nos biens d’exception',body:'Bonjour {prenom},\n\nAvant leur publication, découvrez en exclusivité nos trois nouveaux mandats Rive droite.\n\nBien à vous,\n{entreprise}',st:'brouillon',created:dPlus(-1)}];
    s.gm.form=[{id:uid(),t:'Demande d’estimation',st:'actif',intro:'Un expert Vauclair vous rappelle sous 24 h pour estimer votre bien.',u:'cam',deal:true,q:[{l:'Nom et prénom',type:'text',req:true},{l:'E-mail',type:'email',req:true},{l:'Téléphone',type:'tel',req:true},{l:'Adresse du bien',type:'text',req:true},{l:'Surface (m²)',type:'number',req:false}],sub:[],created:dPlus(-6)}];
  }
};
