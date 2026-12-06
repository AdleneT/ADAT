/* Déclinaison « Fulmine » : location de supercars (marque et modèles fictifs, univers inspiré des supercars italiennes). */
window.ADAT_PRESET={
  key:'adat-demo-supercar',
  title:'Fulmine Supercar Rental · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Michroma&family=Chakra+Petch:wght@500;600&display=swap',
  css:`.lock .lb2,.mb .m.brand{font-family:Michroma,system-ui,sans-serif;font-weight:400;letter-spacing:.32em;text-transform:uppercase}.lock .lb2{font-size:18px;padding:6px 14px;background:#f5b800;color:#111;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}.mb .m.brand{font-size:11.5px}.mb .m.brand::before{content:'';display:inline-block;width:9px;height:9px;margin-right:9px;background:#f5b800;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}.lock .lt{font-family:'Chakra Petch',system-ui,sans-serif;font-weight:600;letter-spacing:.02em}.win .wbar h2{letter-spacing:.04em;font-family:'Chakra Petch',system-ui,sans-serif}`,
  team:[{nom:'Camille',c:'#111111'},{nom:'Hugo',c:'#c99700'},{nom:'Inès',c:'#5f6b75'},{nom:'Malik',c:'#2f6f8f'}],
  walls:{giallo:['Giallo','linear-gradient(118deg,transparent 0 62%,rgba(245,184,0,.16) 62% 70%,transparent 70%),linear-gradient(118deg,transparent 0 72%,rgba(245,184,0,.09) 72% 74%,transparent 74%),url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2756%27 height=%2797%27 viewBox=%270 0 56 97%27%3E%3Cpath d=%27M28 0 56 16v32L28 64 0 48V16zM28 64v33%27 fill=%27none%27 stroke=%27%23000%27 stroke-opacity=%27.045%27/%3E%3C/svg%3E"),radial-gradient(90% 70% at 10% 0%,#ffffff 0%,transparent 60%),#f1f1ef']},

  seed(s,{uid,dPlus,DEF_PREFS,TEAM}){
    const c=[['M. Alexandre Duval','Alexandre Duval','a.duval@duval-partners.fr','06 21 48 73 19','Paris 16e'],['Production Lumière Nord','Margaux Petit','margaux@lumierenord.tv','06 77 31 25 08','Boulogne-Billancourt'],['Hôtel Saint-Clair','Julien Saint-Clair','direction@hotel-saintclair.fr','01 53 40 21 00','Paris 1er'],['Mme Elena Varga','Elena Varga','elena.varga@vargaholding.com','+36 30 418 2273','Budapest'],['Groupe Arkéo','Nicolas Ferrer','n.ferrer@arkeo-group.com','06 40 92 18 56','Lyon'],['M. Hugo Lambert','Hugo Lambert','hugo.lambert@me.com','07 81 45 29 63','Cannes']].map(([soc,nom,mail,tel,ville])=>({id:uid(),soc,nom,mail,tel,ville}));
    const deals=[['Abonnement Pista · 12 mois',4,86400,'nego','cam'],['Tournage publicité · 3 supercars',1,14600,'gagne','hug'],['Partenariat hôtel · flotte dédiée',2,32000,'proposition','ine'],['Week-end Riviera · Zefiro V12',5,3900,'qualifie','mal'],['Séjour Paris · chauffeur et Ombra',3,11200,'proposition','cam'],['Mariage · cortège de 4 voitures',0,7800,'nouveau','hug'],['Journée circuit · séminaire',4,9400,'perdu','ine']].map(([t,ci,m,st,o])=>({id:uid(),t,cid:c[ci].id,m,st,o}));
    const tasks=[['Livrer la Zefiro à l’hôtel Saint-Clair',0,'mal',false],['Vérifier la caution de M. Lambert',0,'cam',false],['État des lieux retour Ombra',-1,'mal',false],['Envoyer le contrat Pista au Groupe Arkéo',1,'cam',false],['Révision Vento GT · atelier',6,'hug',false],['Detailing complet Lampo',-2,'ine',true]].map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
    const events=[['Livraison Zefiro V12 · hôtel Saint-Clair',0,'10:00',2],['Retour Ombra · Lumière Nord',0,'18:30',1],['Point flotte hebdo',1,'09:00',null],['Rendez-vous direction Groupe Arkéo',2,'14:30',4],['Remise des clés · Mme Varga',4,'11:00',3]].map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
    const docs=[{id:uid(),type:'devis',num:'D-2026-156',cid:c[4].id,deal:deals[0].id,date:dPlus(-5),st:'envoye',lines:[{id:uid(),d:'Abonnement Pista · une supercar par mois (mois)',q:12,p:6800},{id:uid(),d:'Assurance tous risques et pneumatiques (mois)',q:12,p:400},{id:uid(),d:'Livraison et reprise sur site',q:2,p:350}]},
      {id:uid(),type:'facture',num:'F-2026-344',cid:c[1].id,date:dPlus(-1),st:'attente',lines:[{id:uid(),d:'Fulmine Ombra · tournage (jour)',q:4,p:1450},{id:uid(),d:'Fulmine Zefiro V12 · tournage (jour)',q:4,p:2250},{id:uid(),d:'Convoyage plateau',q:1,p:780}]},
      {id:uid(),type:'facture',num:'F-2026-343',cid:c[5].id,date:dPlus(-18),st:'paye',lines:[{id:uid(),d:'Fulmine Brezza Spider · week-end',q:1,p:2600}]}];
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
    const f1=F({type:'folder',name:'Groupe Arkéo',cid:c[4].id});
    F({type:'note',name:'Abonnement Pista · Arkéo',text:'Une supercar différente chaque mois, 12 mois.\n1 500 km par mois inclus.\nLivraison au siège à Lyon.',parent:f1.id});
    F({type:'folder',name:'Lumière Nord',cid:c[1].id});
    F({type:'smart',name:'Factures à encaisser',rule:'unpaid'});
    F({type:'smart',name:'Tâches en retard',rule:'late'});
    F({type:'folder',name:'Contrats et cautions'});
    F({type:'note',name:'Conditions de location',text:'Âge minimum 25 ans, permis de plus de 5 ans.\nCaution par empreinte bancaire.\nFranchise rachetable.'});
    F({type:'postit',name:'Post-it',text:'Caution Lambert : 25 000 € à bloquer',color:'rose'});
    F({type:'postit',name:'Post-it',text:'Plein et lavage avant chaque livraison',color:'jaune'});
    TEAM.slice(1).forEach(t=>F({type:'postit',name:'Post-it',owner:t.id,text:'Bienvenue '+t.nom+' ! Votre bureau se règle dans Réglages.',color:'bleu'}));
    Object.assign(s,{brand:'Fulmine',accent:'#111111',c,deals,tasks,events,docs,desk,seq:{devis:157,facture:345},goal:150000,
      prefs:{cam:DEF_PREFS({wall:'giallo',theme:'light',widgets:['agenda','next','goal','pipeline'],favs:[c[4].id,c[1].id,c[2].id]}),hug:DEF_PREFS({wall:'giallo',theme:'light',widgets:['agenda','tasks']}),ine:DEF_PREFS({wall:'giallo',theme:'light',widgets:['clock','agenda']}),mal:DEF_PREFS({wall:'giallo',theme:'light',widgets:['agenda','tasks']})}});
    const ago=h=>new Date(Date.now()-h*36e5).toISOString();
    s.inbox=[{id:uid(),cid:c[5].id,ch:'wa',unread:1,m:[{w:'out',t:'Bonjour Monsieur Lambert, la Brezza Spider est réservée pour vous samedi 9 h à Cannes.',at:ago(20),by:'cam',st:'read'},{w:'in',t:'Super ! Possible de la récupérer dès vendredi soir ?',at:ago(.8)}]},
      {id:uid(),cid:c[4].id,ch:'mail',subj:'Abonnement Pista · 12 mois',unread:1,m:[{w:'in',t:'Bonjour,\n\nNotre direction valide le principe. Pouvez-vous inclure deux journées circuit dans l’abonnement ?\n\nNicolas Ferrer',at:ago(3)}]}];
    c[5].waOpt=dPlus(-30);
    return s},
  chat:{grp:{u:1,m:[{w:'mal',t:'Ombra de retour ce soir, je fais l’état des lieux.'},{w:'cam',t:'Arkéo valide l’abonnement Pista, on finalise le contrat demain.'},{w:'hug',t:'Bravo ! Je bloque la Zefiro pour leur première livraison.'}]},'cam-hug':{u:1,m:[{w:'hug',t:'La Brezza est dispo vendredi soir pour Lambert ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Lampo nettoyée et rechargée.'}]}},
  after(s,{uid,dPlus}){
    ['resa','abo','fid','form'].forEach(k=>s.mods[k]=true);
    const c=s.c;
    s.resaRes=['Zefiro V12','Brezza Spider','Vento GT','Ombra SUV','Lampo Hybrid'];
    s.resa=[{id:uid(),cid:c[2].id,res:'Zefiro V12',d:dPlus(0),h:'10:00',dur:8,st:'confirmee',note:'Client de l’hôtel, livraison sur place'},{id:uid(),cid:c[1].id,res:'Ombra SUV',d:dPlus(0),h:'08:00',dur:10,st:'confirmee',note:'Tournage, retour 18 h 30'},{id:uid(),cid:c[5].id,res:'Brezza Spider',d:dPlus(2),h:'09:00',dur:10,st:'option',note:'Week-end Riviera'},{id:uid(),cid:c[3].id,res:'Vento GT',d:dPlus(4),h:'11:00',dur:9,st:'confirmee',note:'Séjour Paris avec chauffeur'},{id:uid(),cid:c[0].id,res:'Zefiro V12',d:dPlus(5),h:'14:00',dur:6,st:'option',note:'Essai avant mariage'},{id:uid(),cid:c[4].id,res:'Lampo Hybrid',d:dPlus(1),h:'09:00',dur:9,st:'confirmee',note:'Essai avant abonnement Pista'}];
    s.gm.abo=[{id:uid(),t:'Abonnement Pista · une supercar par mois',cid:c[4].id,st:'actif',p:7200,per:'mois',start:dPlus(-120),next:dPlus(5),auto:true,created:dPlus(-120)},{id:uid(),t:'Flotte dédiée · hôtel Saint-Clair',cid:c[2].id,st:'actif',p:5200,per:'mois',start:dPlus(-60),next:dPlus(18),auto:false,created:dPlus(-60)}];
    s.gm.fid=[{id:uid(),kind:'pts',cid:c[5].id,code:'FLM-LAMB',pts:520,solde:0,exp:'',parr:'',log:[{d:dPlus(-18),t:'Facture F-2026-343',n:520}],created:dPlus(-120)},{id:uid(),kind:'kdo',cid:c[0].id,code:'FLM-GIFT',pts:0,solde:1000,exp:dPlus(200),parr:'',log:[{d:dPlus(-6),t:'Chargement',n:1000}],created:dPlus(-6)}];
    s.gm.form=[{id:uid(),t:'Demande de réservation',st:'actif',intro:'Choisissez votre supercar et vos dates, nous confirmons sous une heure.',u:'cam',deal:true,q:[{l:'Nom et prénom',type:'text',req:true},{l:'E-mail',type:'email',req:true},{l:'Téléphone',type:'tel',req:true},{l:'Véhicule souhaité',type:'text',req:true},{l:'Date de départ',type:'date',req:true}],sub:[],created:dPlus(-9)}];
  }
};
