/* Instance « YOLOAD » : studio créatif, suivi de l'avancement des projets KIess, Oupi et No Paper Please. Charte par défaut d'ADAT (non chartée). */
window.ADAT_PRESET={
  key:'adat-yoload',
  title:'YOLOAD · CRM ADAT',
  team:[{nom:'Youssouph',job:'CTO'},{nom:'Loïc',job:'CTT'},{nom:'Adlene',job:'DA'},{nom:'Ewan',job:'Alternant'}],
  phases:[['idee','Idée'],['conception','Conception'],['dev','Développement'],['beta','Bêta'],['lancement','Lancement']],
  seed(s,{uid,dPlus,DEF_PREFS}){
    const C=[['Crèches Les Petits Pas','Mélanie Robert','m.robert@lespetitspas.fr','05 56 42 18 30','Bordeaux'],['Nocturne Records','Samir Haddad','samir@nocturne-records.fr','06 31 72 40 18','Paris 11e'],['Kairos Ventures','Claire Vasseur','claire@kairos.vc','01 84 60 22 15','Paris 2e'],['Éditions Mirabelle','Julien Marchal','julien@editions-mirabelle.fr','02 40 11 63 27','Nantes'],['Collectif Hors-Champ','Nora Belkacem','nora@horschamp.studio','07 68 20 45 91','Marseille'],['Incubateur La Fabrique','Thomas Leroy','thomas@lafabrique-incub.fr','04 78 90 33 12','Lyon']];
    s.c.forEach((x,i)=>{const r=C[i];if(r)Object.assign(x,{soc:r[0],nom:r[1],mail:r[2],tel:r[3],ville:r[4]})});
    const c=s.c;
    const D=[['Oupi · licence réseau 12 crèches',0,18000,'proposition','hug'],['No Paper Please · pilote label',1,9600,'nego','hug'],['KIess · tour de pré-amorçage',2,250000,'qualifie','cam'],['Oupi · partenariat contenus',3,12000,'nouveau','ine'],['Bourse innovation studio',5,30000,'gagne','cam'],['No Paper Please · abonnement collectif',4,2400,'nouveau','hug'],['KIess · soirée de lancement sponsorisée',4,5000,'perdu','ine']];
    s.deals=D.map(([t,ci,m,st,o])=>({id:uid(),t,cid:c[ci].id,m,st,o}));
    const T=[['Corriger la latence de la messagerie KIess sur Android',0,'cam',false],['Relancer Nocturne Records sur le pilote',-1,'hug',false],['Envoyer le deck KIess à Kairos Ventures',2,'cam',false],['Exporter les icônes Oupi aux formats stores',1,'ine',false],['Tester la bêta Oupi sur 6 appareils Android',0,'mal',false],['Valider la charte sonore Oupi',-3,'ine',true],['Rédiger les mentions RGPD enfants pour Oupi',4,'hug',false],['Maquetter le tableau des splits No Paper Please',3,'ine',false]];
    s.tasks=T.map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
    const E=[['Point bêta Oupi · Les Petits Pas',0,'10:00',0],['Revue de sprint KIess',1,'09:30',null],['Démo No Paper Please chez Nocturne',2,'15:00',1],['Rendez-vous Kairos Ventures',4,'11:00',2],['Atelier contenus Oupi · Mirabelle',6,'14:00',3],['Démo day incubateur',12,'17:00',5]];
    s.events=E.map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
    s.docs=[{id:uid(),type:'devis',num:'D-2026-014',cid:c[0].id,deal:s.deals[0].id,date:dPlus(-6),st:'envoye',lines:[{id:uid(),d:'Licence Oupi · 12 établissements, 1 an',q:1,p:14400},{id:uid(),d:'Prise en main des équipes (demi-journée)',q:6,p:600}]},
      {id:uid(),type:'facture',num:'F-2026-031',cid:c[1].id,date:dPlus(-3),st:'attente',lines:[{id:uid(),d:'Acompte pilote No Paper Please (30 %)',q:1,p:2880}]},
      {id:uid(),type:'facture',num:'F-2026-030',cid:c[3].id,date:dPlus(-30),st:'paye',lines:[{id:uid(),d:'Atelier de co-conception des contenus',q:2,p:900}]}];
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
    ['cam','hug','ine','mal'].forEach(u=>{
      const k=F({type:'folder',name:'KIess',owner:u});F({type:'note',name:'Pitch KIess',owner:u,parent:k.id,text:'Rencontre à l’aveugle : on discute avant de se voir.\nLes photos se dévoilent à mesure que la conversation avance.\nCible : 22-35 ans, grandes villes.'});
      const o=F({type:'folder',name:'Oupi',owner:u});F({type:'note',name:'Charte Oupi',owner:u,parent:o.id,text:'Enfants de 2 à 5 ans.\nAucune pub, aucun achat dans l’app, contrôle parental.\nPalette douce, gros boutons, voix off.'});
      const n=F({type:'folder',name:'No Paper Please',owner:u});F({type:'note',name:'Périmètre MVP',owner:u,parent:n.id,text:'Contrats, splits et déclarations automatisés pour artistes et labels.\nPilote : Nocturne Records.'});
      F({type:'smart',name:'Tâches en retard',rule:'late',owner:u});
    });
    F({type:'folder',name:'Crèches Les Petits Pas',cid:c[0].id});F({type:'folder',name:'Nocturne Records',cid:c[1].id,owner:'hug'});F({type:'folder',name:'Kairos Ventures',cid:c[2].id});
    F({type:'smart',name:'Factures à encaisser',rule:'unpaid'});
    F({type:'postit',name:'Post-it',text:'Latence messagerie KIess : à régler avant la bêta fermée',color:'rose'});
    F({type:'postit',name:'Post-it',text:'Deck Kairos : ajouter les chiffres de la liste d’attente',color:'jaune'});
    F({type:'postit',name:'Post-it',owner:'hug',text:'Nocturne veut voir le flux des splits avant de signer',color:'jaune'});
    F({type:'postit',name:'Post-it',owner:'ine',text:'Illustrations Oupi niveau 3 à livrer vendredi',color:'lilas'});
    F({type:'postit',name:'Post-it',owner:'mal',text:'Bienvenue Ewan ! Ce bureau est le tien : fond, widgets et rangement se règlent dans Réglages.',color:'bleu'});
    s.desk=desk;
    Object.assign(s,{brand:'YOLOAD',goal:12000});
    s.prefs={cam:DEF_PREFS({widgets:['projets','agenda','team','tasks'],favs:[c[2].id,c[1].id,c[0].id]}),hug:DEF_PREFS({wall:'lagune',widgets:['projets','agenda','pipeline']}),ine:DEF_PREFS({wall:'aurore',widgets:['projets','agenda','tasks']}),mal:DEF_PREFS({wall:'graphite',widgets:['projets','tasks','agenda']})};
    return s},
  after(s,{uid,dPlus}){
    s.mods.projets=true;s.mods.temps=true;s.gm=s.gm||{};
    s.roles={cam:'admin',hug:'admin',ine:'admin',mal:'tech'};
    const M=(t,d,u,done)=>({t,d:dPlus(d),u,done:!!done,dd:done?dPlus(Math.min(d,0)):''});
    const kiess={id:uid(),t:'KIess',tag:'App de rencontre à l’aveugle · iOS et Android',cid:'',st:'run',phase:'dev',u:'cam',start:dPlus(-120),end:dPlus(75),budget:0,note:'On discute d’abord, les profils se dévoilent ensuite.',created:dPlus(-120),
      ms:[M('Cahier des charges validé',-112,'hug',1),M('Identité et kit UI',-84,'ine',1),M('Algorithme de matching anonyme',-35,'cam',1),M('Messagerie temps réel',-4,'cam',0),M('Dévoilement progressif des profils',14,'cam',0),M('Modération et signalements',30,'hug',0),M('Bêta fermée TestFlight',45,'mal',0),M('Publication sur les stores',75,'cam',0)],
      kpis:[{l:'Liste d’attente',v:1860,g:3000},{l:'Écrans maquettés',v:46,g:52},{l:'Tickets fermés',v:128,g:210}]};
    const oupi={id:uid(),t:'Oupi',tag:'App éducative pour les 2-5 ans',cid:c0(s),st:'run',phase:'beta',u:'ine',start:dPlus(-210),end:dPlus(35),budget:0,note:'Éveil, sons et formes, sans publicité.',created:dPlus(-210),
      ms:[M('Recherche avec 20 familles',-190,'ine',1),M('Univers graphique et personnages',-150,'ine',1),M('12 premières activités',-95,'cam',1),M('Charte sonore',-40,'ine',1),M('Bêta dans 3 crèches pilotes',-10,'hug',1),M('Contrôle parental et RGPD enfants',7,'hug',0),M('Version 1.0 sur les stores',35,'cam',0)],
      kpis:[{l:'Familles en bêta',v:214,g:300},{l:'Activités produites',v:38,g:60},{l:'Note des parents',v:4.6,g:5}]};
    const npp={id:uid(),t:'No Paper Please',tag:'Automatisation administrative pour artistes et labels',cid:'',st:'run',phase:'conception',u:'hug',start:dPlus(-40),end:dPlus(160),budget:0,note:'Contrats, splits et déclarations sans papier.',created:dPlus(-40),
      ms:[M('Entretiens 12 artistes et 4 labels',-26,'hug',1),M('Parcours et maquettes',5,'ine',0),M('Architecture et connexions distributeurs',20,'cam',0),M('MVP contrats et splits automatisés',70,'cam',0),M('Pilote avec 2 labels',110,'hug',0),M('Lancement public',160,'hug',0)],
      kpis:[{l:'Labels pilotes signés',v:1,g:2},{l:'Workflows automatisés',v:4,g:12},{l:'Artistes en attente',v:86,g:150}]};
    function c0(s){const x=s.c.find(y=>y.soc==='Crèches Les Petits Pas');return x?x.id:''}
    s.gm.projets=[kiess,oupi,npp];
    const W=[['Messagerie : websockets et file d’attente',kiess,'cam',-1,4],['Matching : tests de charge',kiess,'cam',-3,3],['Écrans de dévoilement',kiess,'ine',-2,5],['Recette messagerie Android',kiess,'mal',-1,3],['Spécifications modération',kiess,'hug',-6,2.5],['Illustrations activités niveau 3',oupi,'ine',-1,4.5],['Intégration voix off',oupi,'cam',-4,3],['Retours crèches pilotes',oupi,'hug',-2,2],['Tests appareils Android',oupi,'mal',0,3.5],['Corrections bêta',oupi,'mal',-3,4],['Entretien Nocturne Records',npp,'hug',-5,2],['Maquettes du tableau des splits',npp,'ine',-3,3],['Étude API distributeurs',npp,'cam',-8,3],['Cartographie des démarches artistes',npp,'hug',-12,4],['Revue de sprint',kiess,'hug',-7,1.5],['Prototype onboarding',kiess,'mal',-10,5],['Storyboard tutoriel',oupi,'ine',-14,3],['Arbre des contrats types',npp,'mal',-15,3]];
    s.gm.temps=W.map(([desc,p,u,d,h])=>({id:uid(),desc,cid:p.cid||'',proj:p.id,u,d:dPlus(d),h,rate:0,bill:false,billed:false,created:dPlus(d)}));
    (s.events=s.events||[]).push(...[kiess,oupi,npp].map(p=>({id:uid(),t:'Échéance projet · '+p.t,d:p.end,h:'18:00',cid:p.cid||'',gm:'proj-'+p.id})));
  },
  chat:{grp:{u:1,m:[{w:'cam',t:'La messagerie KIess passe en recette demain, il reste la latence sur Android.'},{w:'mal',t:'Bêta Oupi testée sur 6 appareils, 2 bugs remontés dans le dossier.'},{w:'hug',t:'Nocturne veut voir le flux des splits avant de signer le pilote.'},{w:'ine',t:'Je maquette le tableau des splits cette semaine.'}]},'cam-hug':{u:1,m:[{w:'hug',t:'Tu peux relire les specs de modération KIess ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Les écrans de dévoilement sont dans le dossier KIess.'},{w:'cam',t:'Top, je branche ça demain.'}]}}
};
