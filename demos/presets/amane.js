/* Déclinaison « Amane Conciergerie » : conciergerie de luxe avec flotte de véhicules. */
window.ADAT_PRESET={
  key:'adat-demo-amane',
  title:'Amane Conciergerie · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,500&family=Jost:wght@400;500;600&display=swap',
  css:`body{font-family:Jost,Futura,"Century Gothic",system-ui,sans-serif}.lock .lb2,.mb .m.brand{font-family:'Bodoni Moda',Didot,serif;font-weight:500;letter-spacing:.14em;text-transform:uppercase}.lock .lb2{font-size:22px}.mb .m.brand{font-size:13px}.lock .lt{font-family:'Bodoni Moda',Didot,serif;font-weight:500}`,
  team:[{nom:'Camille',c:'#111111'},{nom:'Hugo',c:'#8a6a3b'},{nom:'Inès',c:'#6e675f'},{nom:'Malik',c:'#3d5f87'}],
  walls:{ivoire:['Ivoire','url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27120%27 height=%2760%27 viewBox=%270 0 120 60%27%3E%3Cg fill=%27none%27 stroke=%27%238a6a3b%27 stroke-opacity=%27.09%27%3E%3Cpath d=%27M0 60a60 60 0 0 1 120 0M15 60a45 45 0 0 1 90 0M30 60a30 30 0 0 1 60 0M45 60a15 15 0 0 1 30 0%27/%3E%3C/g%3E%3C/svg%3E"),radial-gradient(120% 90% at 85% 0%,light-dark(#f7f1e6,#1c1915) 0%,transparent 60%),radial-gradient(90% 80% at 0% 100%,light-dark(#efe8dc,#15130f) 0%,transparent 55%),light-dark(#faf8f4,#111111)'],nuit:['Nuit','radial-gradient(100% 80% at 80% 0%,#2a2419 0%,transparent 60%),#0d0d0d']},
  seed(s,{uid,dPlus,DEF_PREFS,TEAM}){
    const c=[['Mme Valentina Rossi','Valentina Rossi','v.rossi@rossi-family.com','+41 79 512 33 80','Genève'],['Maison Aurèle','Charles Aurèle','charles@maison-aurele.com','06 08 41 27 63','Paris 8e'],['M. Karim Al-Sayed','Karim Al-Sayed','k.alsayed@alsayed-holding.com','+971 50 418 2290','Dubaï'],['Hôtel Le Belvédère','Anne Morand','concierge@hotel-belvedere.fr','04 93 18 72 00','Cannes'],['M. et Mme Whitmore','James Whitmore','james@whitmore.co.uk','+44 7700 900 418','Londres'],['Studio Ferrand Events','Lucie Ferrand','lucie@ferrand-events.fr','06 52 19 84 07','Monaco']].map(([soc,nom,mail,tel,ville])=>({id:uid(),soc,nom,mail,tel,ville}));
    const deals=[['Séjour Côte d’Azur · 10 jours',0,38500,'nego','cam'],['Membre Signature annuel',2,24000,'proposition','hug'],['Transferts Fashion Week',1,12800,'gagne','ine'],['Partenariat chauffeurs hôtel',3,46000,'qualifie','cam'],['Anniversaire privé à Monaco',5,61000,'proposition','mal'],['Week-end Courchevel',4,19700,'nouveau','hug']].map(([t,ci,m,st,o])=>({id:uid(),t,cid:c[ci].id,m,st,o}));
    const tasks=[['Confirmer la table au Louis XV pour Mme Rossi',0,'cam',false],['Préparer la Berline Prestige pour l’arrivée Al-Sayed',1,'mal',false],['Envoyer le carnet de séjour Whitmore',-1,'ine',false],['Réserver le yacht pour samedi',2,'hug',false],['Révision SUV Grand Luxe · garage partenaire',5,'mal',false],['Fleurs pour l’arrivée au Belvédère',-2,'ine',true]].map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
    const events=[['Accueil aéroport Nice · Mme Rossi',0,'14:20',0],['Brief équipe conciergerie',1,'08:30',null],['Transfert Le Bourget · M. Al-Sayed',1,'18:45',2],['Dîner privé Maison Aurèle',3,'20:30',1],['Repérage villa Cap-Ferrat',5,'11:00',5]].map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
    const docs=[{id:uid(),type:'devis',num:'D-2026-087',cid:c[0].id,deal:deals[0].id,date:dPlus(-3),st:'envoye',lines:[{id:uid(),d:'Chauffeur et Berline Prestige (jour)',q:10,p:980},{id:uid(),d:'Coordination du séjour et réservations',q:1,p:9500},{id:uid(),d:'Yacht 17 m · journée (partenaire)',q:2,p:4600}]},
      {id:uid(),type:'facture',num:'F-2026-212',cid:c[1].id,date:dPlus(-5),st:'attente',lines:[{id:uid(),d:'Transferts Fashion Week · 6 jours',q:6,p:1650},{id:uid(),d:'Accueil VIP et coordination',q:1,p:2900}]},
      {id:uid(),type:'facture',num:'F-2026-211',cid:c[3].id,date:dPlus(-21),st:'paye',lines:[{id:uid(),d:'Mise à disposition chauffeur · novembre',q:1,p:8400}]}];
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
    const f1=F({type:'folder',name:'Mme Rossi',cid:c[0].id});
    F({type:'note',name:'Préférences · Mme Rossi',text:'Eau plate Evian, pas de lys.\nChauffeur : Malik de préférence.\nSuite vue mer, étage élevé.',parent:f1.id});
    F({type:'folder',name:'M. Al-Sayed',cid:c[2].id});
    F({type:'smart',name:'À encaisser',rule:'unpaid'});
    F({type:'smart',name:'En retard',rule:'late'});
    F({type:'folder',name:'Carnet d’adresses partenaires'});
    F({type:'note',name:'Tables à garder sous le coude',text:'Louis XV · Monaco\nLa Chèvre d’Or · Èze\nLe Cinq · Paris'});
    F({type:'postit',name:'Post-it',text:'Arrivée Mme Rossi 14 h 20 · terminal 1',color:'jaune'});
    F({type:'postit',name:'Post-it',text:'Pneus hiver SUV Grand Luxe avant Courchevel',color:'rose'});
    TEAM.slice(1).forEach(t=>F({type:'postit',name:'Post-it',owner:t.id,text:'Bienvenue '+t.nom+' chez Amane. Votre bureau se règle dans Réglages.',color:'jaune'}));
    Object.assign(s,{brand:'Amane',accent:'#8a6a3b',c,deals,tasks,events,docs,desk,seq:{devis:88,facture:213},goal:90000,
      prefs:{cam:DEF_PREFS({wall:'ivoire',theme:'light',widgets:['agenda','next','goal','pipeline'],favs:[c[0].id,c[2].id,c[1].id]}),hug:DEF_PREFS({wall:'ivoire',theme:'light',widgets:['agenda','tasks']}),ine:DEF_PREFS({wall:'ivoire',theme:'light',widgets:['clock','agenda']}),mal:DEF_PREFS({wall:'ivoire',theme:'light',widgets:['agenda','tasks']})}});
    const ago=h=>new Date(Date.now()-h*36e5).toISOString();
    s.inbox=[{id:uid(),cid:c[0].id,ch:'wa',unread:1,m:[{w:'out',t:'Bonjour Madame Rossi, Malik vous attendra à la sortie du terminal 1 avec la Berline Prestige. Bon vol.',at:ago(3),by:'cam',st:'read'},{w:'in',t:'Merci infiniment. Pouvez-vous aussi prévoir une table pour quatre ce soir ?',at:ago(.6)}]},
      {id:uid(),cid:c[2].id,ch:'wa',unread:0,m:[{w:'in',t:'Arrivée au Bourget demain 18 h 45, deux bagages en plus.',at:ago(9)},{w:'out',t:'C’est noté, nous prévoyons la Van VIP en complément.',at:ago(8.8),by:'hug',st:'read'}]},
      {id:uid(),cid:c[3].id,ch:'mail',subj:'Partenariat chauffeurs · saison 2027',unread:1,m:[{w:'in',t:'Bonjour,\n\nNous souhaitons étendre la mise à disposition de chauffeurs à toute la saison. Pouvez-vous nous adresser une proposition ?\n\nAnne Morand',at:ago(6)}]}];
    c[0].waOpt=dPlus(-90);c[2].waOpt=dPlus(-30);
    return s},
  chat:{grp:{u:1,m:[{w:'mal',t:'Berline Prestige lavée et prête pour Nice.'},{w:'cam',t:'Merci Malik. Mme Rossi demande une table pour 4 ce soir, Inès tu peux t’en charger ?'},{w:'ine',t:'C’est fait, Louis XV à 20 h 30.'}]},'cam-hug':{u:1,m:[{w:'hug',t:'Proposition Signature pour M. Al-Sayed prête, tu valides ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Carnet Whitmore envoyé.'}]}},
  after(s,{uid,dPlus}){
    ['resa','event','fid','abo'].forEach(k=>s.mods[k]=true);
    const c=s.c;
    s.resaRes=['Berline Prestige','Van VIP','SUV Grand Luxe','Yacht 17 m'];
    s.resa=[{id:uid(),cid:c[0].id,res:'Berline Prestige',d:dPlus(0),h:'13:30',dur:5,st:'confirmee',note:'Accueil aéroport Nice puis hôtel'},{id:uid(),cid:c[2].id,res:'Berline Prestige',d:dPlus(1),h:'18:00',dur:3,st:'confirmee',note:'Le Bourget → avenue Montaigne'},{id:uid(),cid:c[2].id,res:'Van VIP',d:dPlus(1),h:'18:00',dur:3,st:'confirmee',note:'Bagages'},{id:uid(),cid:c[0].id,res:'Yacht 17 m',d:dPlus(2),h:'10:00',dur:8,st:'option',note:'Îles de Lérins'},{id:uid(),cid:c[4].id,res:'SUV Grand Luxe',d:dPlus(4),h:'09:00',dur:10,st:'option',note:'Genève → Courchevel'}];
    s.gm.event=[{id:uid(),t:'Anniversaire privé · villa Cap-Ferrat',cid:c[5].id,st:'devis',d:dPlus(24),h:'20:00',cv:60,form:'Repas assis',pp:240,bp:120,lieu:'Villa privée, Saint-Jean-Cap-Ferrat',ac:40,u:'mal',all:'2 sans gluten',created:dPlus(-8)},{id:uid(),t:'Dîner privé Maison Aurèle',cid:c[1].id,st:'confirme',d:dPlus(3),h:'20:30',cv:12,form:'Repas assis',pp:310,bp:150,lieu:'Hôtel particulier, Paris 8e',ac:30,u:'ine',all:'',created:dPlus(-15)}];
    s.gm.fid=[{id:uid(),kind:'pts',cid:c[0].id,code:'AMN-ROSS',pts:2840,solde:0,exp:'',parr:'',log:[{d:dPlus(-21),t:'Séjour octobre',n:2840}],created:dPlus(-200)},{id:uid(),kind:'pts',cid:c[4].id,code:'AMN-WHIT',pts:960,solde:0,exp:'',parr:c[0].id,log:[{d:dPlus(-40),t:'Parrainage',n:960}],created:dPlus(-40)},{id:uid(),kind:'kdo',cid:c[1].id,code:'AMN-GIFT',pts:0,solde:1500,exp:dPlus(300),parr:'',log:[{d:dPlus(-10),t:'Chargement',n:1500}],created:dPlus(-10)}];
    s.gm.abo=[{id:uid(),t:'Membre Signature · conciergerie 24/7',cid:c[0].id,st:'actif',p:2000,per:'mois',start:dPlus(-330),next:dPlus(4),auto:false,created:dPlus(-330)},{id:uid(),t:'Chauffeurs dédiés · hôtel',cid:c[3].id,st:'actif',p:8400,per:'mois',start:dPlus(-90),next:dPlus(25),auto:false,created:dPlus(-90)}];
  }
};
