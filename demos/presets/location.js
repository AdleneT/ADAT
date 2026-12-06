/* Déclinaison « Sillage » : location de véhicules haut de gamme (marque fictive). */
window.ADAT_PRESET={
  key:'adat-demo-location',
  title:'Sillage Automobiles · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Syne:wght@600;700&display=swap',
  css:`.lock .lb2,.mb .m.brand{font-family:Syne,system-ui,sans-serif;font-weight:700;letter-spacing:.18em;text-transform:uppercase}.lock .lb2{font-size:19px}.mb .m.brand{font-size:12.5px}.lock .lt{font-family:Syne,system-ui,sans-serif;font-weight:600}`,
  team:[{nom:'Camille',c:'#e4572e'},{nom:'Hugo',c:'#6c7a89'},{nom:'Inès',c:'#c9a227'},{nom:'Malik',c:'#2f6f8f'}],
  walls:{carbone:['Carbone','radial-gradient(90% 70% at 85% 0%,light-dark(#f4e3dc,#3a1a10) 0%,transparent 55%),radial-gradient(80% 70% at 0% 100%,light-dark(#e3e6ea,#141a20) 0%,transparent 60%),light-dark(#eceef1,#0b0c0e)']},
  seed(s,{uid,dPlus,DEF_PREFS,TEAM}){
    const c=[['M. Alexandre Duval','Alexandre Duval','a.duval@duval-partners.fr','06 21 48 73 19','Paris 16e'],['Production Lumière Nord','Margaux Petit','margaux@lumierenord.tv','06 77 31 25 08','Boulogne-Billancourt'],['Hôtel Saint-Clair','Julien Saint-Clair','direction@hotel-saintclair.fr','01 53 40 21 00','Paris 1er'],['Mme Elena Varga','Elena Varga','elena.varga@vargaholding.com','+36 30 418 2273','Budapest'],['Groupe Arkéo','Nicolas Ferrer','n.ferrer@arkeo-group.com','06 40 92 18 56','Lyon'],['M. Hugo Lambert','Hugo Lambert','hugo.lambert@me.com','07 81 45 29 63','Cannes']].map(([soc,nom,mail,tel,ville])=>({id:uid(),soc,nom,mail,tel,ville}));
    const deals=[['Location longue durée · flotte direction',4,86400,'nego','cam'],['Tournage publicité · 3 véhicules',1,14600,'gagne','hug'],['Partenariat voituriers hôtel',2,32000,'proposition','ine'],['Week-end Riviera · 911 Cabriolet',5,3900,'qualifie','mal'],['Séjour Paris · chauffeur et SUV',3,11200,'proposition','cam'],['Mariage · cortège de 4 voitures',0,7800,'nouveau','hug'],['Salon de l’auto · navettes',4,9400,'perdu','ine']].map(([t,ci,m,st,o])=>({id:uid(),t,cid:c[ci].id,m,st,o}));
    const tasks=[['Livrer la 911 à l’hôtel Saint-Clair',0,'mal',false],['Vérifier la caution de M. Lambert',0,'cam',false],['État des lieux retour G-Class',-1,'mal',false],['Envoyer le contrat LLD au Groupe Arkéo',1,'cam',false],['Contrôle technique Range Rover Sport',6,'hug',false],['Nettoyage complet Model S',-2,'ine',true]].map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
    const events=[['Livraison 911 Cabriolet · hôtel Saint-Clair',0,'10:00',2],['Retour G-Class · Lumière Nord',0,'18:30',1],['Point flotte hebdo',1,'09:00',null],['Rendez-vous direction Groupe Arkéo',2,'14:30',4],['Remise des clés · Mme Varga',4,'11:00',3]].map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
    const docs=[{id:uid(),type:'devis',num:'D-2026-156',cid:c[4].id,deal:deals[0].id,date:dPlus(-5),st:'envoye',lines:[{id:uid(),d:'Location longue durée · berline de direction (mois)',q:24,p:2400},{id:uid(),d:'Entretien et pneumatiques inclus (mois)',q:24,p:200},{id:uid(),d:'Livraison et reprise sur site',q:2,p:350}]},
      {id:uid(),type:'facture',num:'F-2026-344',cid:c[1].id,date:dPlus(-1),st:'attente',lines:[{id:uid(),d:'Mercedes G-Class · tournage (jour)',q:4,p:1450},{id:uid(),d:'Porsche 911 Carrera · tournage (jour)',q:4,p:1250},{id:uid(),d:'Convoyage plateau',q:1,p:780}]},
      {id:uid(),type:'facture',num:'F-2026-343',cid:c[5].id,date:dPlus(-18),st:'paye',lines:[{id:uid(),d:'Porsche 911 Cabriolet · week-end',q:1,p:2600}]}];
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
    const f1=F({type:'folder',name:'Groupe Arkéo',cid:c[4].id});
    F({type:'note',name:'LLD Arkéo · points clés',text:'6 berlines de direction, 24 mois.\nKilométrage 30 000 km/an.\nRemplacement sous 24 h exigé.',parent:f1.id});
    F({type:'folder',name:'Lumière Nord',cid:c[1].id});
    F({type:'smart',name:'Factures à encaisser',rule:'unpaid'});
    F({type:'smart',name:'Tâches en retard',rule:'late'});
    F({type:'folder',name:'Contrats et cautions'});
    F({type:'note',name:'Conditions de location',text:'Âge minimum 25 ans, permis de plus de 5 ans.\nCaution par empreinte bancaire.\nFranchise rachetable.'});
    F({type:'postit',name:'Post-it',text:'Caution Lambert : 15 000 € à bloquer',color:'rose'});
    F({type:'postit',name:'Post-it',text:'Plein et lavage avant chaque livraison',color:'jaune'});
    TEAM.slice(1).forEach(t=>F({type:'postit',name:'Post-it',owner:t.id,text:'Bienvenue '+t.nom+' ! Votre bureau se règle dans Réglages.',color:'bleu'}));
    Object.assign(s,{brand:'Sillage',accent:'#e4572e',c,deals,tasks,events,docs,desk,seq:{devis:157,facture:345},goal:150000,
      prefs:{cam:DEF_PREFS({wall:'carbone',theme:'dark',widgets:['agenda','next','goal','pipeline'],favs:[c[4].id,c[1].id,c[2].id]}),hug:DEF_PREFS({wall:'carbone',theme:'dark',widgets:['agenda','tasks']}),ine:DEF_PREFS({wall:'carbone',widgets:['clock','agenda']}),mal:DEF_PREFS({wall:'graphite',theme:'dark',widgets:['agenda','tasks']})}});
    const ago=h=>new Date(Date.now()-h*36e5).toISOString();
    s.inbox=[{id:uid(),cid:c[5].id,ch:'wa',unread:1,m:[{w:'out',t:'Bonjour Monsieur Lambert, la 911 Cabriolet est réservée pour vous samedi 9 h à Cannes.',at:ago(20),by:'cam',st:'read'},{w:'in',t:'Super ! Possible de la récupérer dès vendredi soir ?',at:ago(.8)}]},
      {id:uid(),cid:c[4].id,ch:'mail',subj:'Contrat de location longue durée',unread:1,m:[{w:'in',t:'Bonjour,\n\nNotre direction valide le principe. Pouvez-vous intégrer un véhicule de remplacement sous 24 h dans le contrat ?\n\nNicolas Ferrer',at:ago(3)}]}];
    c[5].waOpt=dPlus(-30);
    return s},
  chat:{grp:{u:1,m:[{w:'mal',t:'G-Class de retour ce soir, je fais l’état des lieux.'},{w:'cam',t:'Arkéo valide le principe de la LLD, on finalise le contrat demain.'},{w:'hug',t:'Bravo ! Je réserve deux berlines de plus chez le concessionnaire.'}]},'cam-hug':{u:1,m:[{w:'hug',t:'La 911 est dispo vendredi soir pour Lambert ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Model S nettoyée et rechargée.'}]}},
  after(s,{uid,dPlus}){
    ['resa','abo','fid','form'].forEach(k=>s.mods[k]=true);
    const c=s.c;
    s.resaRes=['Porsche 911 Cabriolet','Mercedes G-Class','Range Rover Sport','Tesla Model S Plaid','Aston Martin DB12'];
    s.resa=[{id:uid(),cid:c[2].id,res:'Porsche 911 Cabriolet',d:dPlus(0),h:'10:00',dur:8,st:'confirmee',note:'Client de l’hôtel, livraison sur place'},{id:uid(),cid:c[1].id,res:'Mercedes G-Class',d:dPlus(0),h:'08:00',dur:10,st:'confirmee',note:'Tournage, retour 18 h 30'},{id:uid(),cid:c[5].id,res:'Porsche 911 Cabriolet',d:dPlus(2),h:'09:00',dur:10,st:'option',note:'Week-end Riviera'},{id:uid(),cid:c[3].id,res:'Range Rover Sport',d:dPlus(4),h:'11:00',dur:9,st:'confirmee',note:'Séjour Paris avec chauffeur'},{id:uid(),cid:c[0].id,res:'Aston Martin DB12',d:dPlus(5),h:'14:00',dur:6,st:'option',note:'Essai avant mariage'},{id:uid(),cid:c[4].id,res:'Tesla Model S Plaid',d:dPlus(1),h:'09:00',dur:9,st:'confirmee',note:'Véhicule de démonstration LLD'}];
    s.gm.abo=[{id:uid(),t:'LLD · berline de direction',cid:c[4].id,st:'actif',p:2600,per:'mois',start:dPlus(-120),next:dPlus(5),auto:true,created:dPlus(-120)},{id:uid(),t:'Voituriers et véhicules · hôtel',cid:c[2].id,st:'actif',p:5200,per:'mois',start:dPlus(-60),next:dPlus(18),auto:false,created:dPlus(-60)}];
    s.gm.fid=[{id:uid(),kind:'pts',cid:c[5].id,code:'SLG-LAMB',pts:520,solde:0,exp:'',parr:'',log:[{d:dPlus(-18),t:'Facture F-2026-343',n:520}],created:dPlus(-120)},{id:uid(),kind:'kdo',cid:c[0].id,code:'SLG-GIFT',pts:0,solde:1000,exp:dPlus(200),parr:'',log:[{d:dPlus(-6),t:'Chargement',n:1000}],created:dPlus(-6)}];
    s.gm.form=[{id:uid(),t:'Demande de réservation',st:'actif',intro:'Choisissez votre véhicule et vos dates, nous confirmons sous une heure.',u:'cam',deal:true,q:[{l:'Nom et prénom',type:'text',req:true},{l:'E-mail',type:'email',req:true},{l:'Téléphone',type:'tel',req:true},{l:'Véhicule souhaité',type:'text',req:true},{l:'Date de départ',type:'date',req:true}],sub:[],created:dPlus(-9)}];
  }
};
