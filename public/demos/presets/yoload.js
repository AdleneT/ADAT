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
    const T=[['Corriger la latence de la messagerie KIess sur Android',0,'cam',false],['Relancer Nocturne Records sur le pilote',-1,'hug',false],['Envoyer le deck KIess à Kairos Ventures',2,'cam',false],['Exporter les icônes Oupi aux formats stores',1,'ine',false],['Tester le prototype Oupi sur Android',0,'mal',false],['Valider la charte sonore Oupi',-3,'ine',true],['Rédiger les mentions RGPD enfants pour Oupi',4,'hug',false],['Maquetter le tableau des splits No Paper Please',3,'ine',false]];
    s.tasks=T.map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
    const E=[['Présentation du prototype Oupi · Les Petits Pas',0,'10:00',0],['Revue de sprint KIess',1,'09:30',null],['Démo No Paper Please chez Nocturne',2,'15:00',1],['Rendez-vous Kairos Ventures',4,'11:00',2],['Atelier contenus Oupi · Mirabelle',6,'14:00',3],['Démo day incubateur',12,'17:00',5]];
    s.events=E.map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
    s.docs=[{id:uid(),type:'devis',num:'D-2026-014',cid:c[0].id,deal:s.deals[0].id,date:dPlus(-6),st:'envoye',lines:[{id:uid(),d:'Licence Oupi · 12 établissements, 1 an',q:1,p:14400},{id:uid(),d:'Prise en main des équipes (demi-journée)',q:6,p:600}]},
      {id:uid(),type:'facture',num:'F-2026-031',cid:c[1].id,date:dPlus(-3),st:'attente',lines:[{id:uid(),d:'Acompte pilote No Paper Please (30 %)',q:1,p:2880}]},
      {id:uid(),type:'facture',num:'F-2026-030',cid:c[3].id,date:dPlus(-30),st:'paye',lines:[{id:uid(),d:'Atelier de co-conception des contenus',q:2,p:900}]}];
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
    ['cam','hug','ine','mal'].forEach(u=>{
      const k=F({type:'folder',name:'KIess',owner:u});F({type:'note',name:'Pitch KIess',owner:u,parent:k.id,text:'Rencontre à l’aveugle : on discute avant de se voir.\nLes photos se dévoilent à mesure que la conversation avance.\nCible : 22-35 ans, grandes villes.'});
      const o=F({type:'folder',name:'Oupi',owner:u});F({type:'note',name:'Charte Oupi',owner:u,parent:o.id,text:'Enfants de 3 à 5 ans.\nAucune pub, aucun achat dans l’app, contrôle parental.\nPalette douce, gros boutons, voix off.'});
      const n=F({type:'folder',name:'No Paper Please',owner:u});F({type:'note',name:'Périmètre MVP',owner:u,parent:n.id,text:'Contrats, splits et déclarations automatisés pour artistes et labels.\nPilote : Nocturne Records.'});
      F({type:'smart',name:'Tâches en retard',rule:'late',owner:u});
    });
    F({type:'folder',name:'Crèches Les Petits Pas',cid:c[0].id});F({type:'folder',name:'Nocturne Records',cid:c[1].id,owner:'hug'});F({type:'folder',name:'Kairos Ventures',cid:c[2].id});
    F({type:'smart',name:'Factures à encaisser',rule:'unpaid'});
    F({type:'postit',name:'Post-it',text:'Latence messagerie KIess : à régler avant la soumission Apple',color:'rose'});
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
    /* KIess et Oupi : relevé réel des dépôts git au 7 déc. 2026 (node scripts/git-stats.mjs). Les étapes restantes de KIess viennent de LAUNCH_TODO.md, sans date tant que l'équipe ne les a pas fixées. */
    const J=(t,d,u,done)=>({t,d,u:u||'',done:!!done,dd:done?d:''});
    const kiess={id:uid(),t:'KIess',tag:'App de rencontre à l’aveugle · iOS et Android',cid:'',st:'run',phase:'beta',u:'cam',start:'2026-01-05',end:'',budget:0,note:'Version 1.1.0 en test TestFlight, fiche App Store prête. Restent les comptes et réglages de production (voir LAUNCH_TODO.md du dépôt).',created:'2026-01-05',
      ms:[J('Premier commit du monorepo (API, app, site)','2026-01-05','cam',1),J('Vérification avant lancement : sécurité, inscription, tests','2026-11-18','cam',1),J('Version 1.1.0, style Liquid Glass','2026-11-22','cam',1),J('Test TestFlight ouvert (build 16)','2026-11-27','cam',1),J('Fiche App Store : 5 visuels et textes','2026-12-04','cam',1),J('QG de l’équipe dans l’admin','2026-12-05','ine',1),
        J('Stockage photos et audio en production (S3)',''),J('Produits d’achat intégré dans App Store Connect et Play Console',''),J('Prix et webhook Stripe',''),J('Textes légaux relus par un avocat',''),J('Compte de test pour la revue Apple',''),J('Soumission à la revue Apple',''),J('Publication sur les stores','')],
      kpis:[{l:'PR ouvertes',v:18,g:0}],
      git:{src:'kiess-app/kiess',at:'2026-12-07',last:'2026-12-05',c30:217,weeks:[0,78,22,5,0,0,4,25,37,61,91,19],by:[['Youssouph Camara',168],['Adlen',34],['Claude',15]]}};
    const oupi={id:uid(),t:'Oupi',tag:'App éducative pour les 3-5 ans · Flutter',cid:'',st:'run',phase:'conception',u:'ine',start:'2026-11-04',end:'',budget:0,note:'Prototype Flutter en architecture hexagonale. Design de référence : GDD du 4 nov. 2026.',created:'2026-11-04',
      ms:[J('GDD et prototype Flutter','2026-11-04','ine',1),J('Accueil animé, mode dodo, espace parents, première chanson','2026-11-05','ine',1),J('Version web pour tester sur téléphone','2026-11-06','ine',1),J('Architecture hexagonale','2026-11-09','cam',1),
        J('Design du parc et des chansons',''),J('Catalogue d’épisodes complet',''),J('Bêta avec des familles',''),J('Publication sur les stores','')],
      kpis:[],
      git:{src:'AdleneT/oupi-app',at:'2026-12-07',last:'2026-11-09',c30:1,weeks:[0,0,0,0,0,0,0,4,0,0,0,0],by:[['Youssouph Camara',1]]}};
    const npp={id:uid(),t:'No Paper Please',tag:'Artistes et labels · données de démo, dépôt à brancher',cid:'',st:'run',phase:'conception',u:'hug',start:dPlus(-40),end:dPlus(160),budget:0,note:'Contrats, splits et déclarations sans papier.',created:dPlus(-40),
      ms:[M('Entretiens 12 artistes et 4 labels',-26,'hug',1),M('Parcours et maquettes',5,'ine',0),M('Architecture et connexions distributeurs',20,'cam',0),M('MVP contrats et splits automatisés',70,'cam',0),M('Pilote avec 2 labels',110,'hug',0),M('Lancement public',160,'hug',0)],
      kpis:[{l:'Labels pilotes signés',v:1,g:2},{l:'Workflows automatisés',v:4,g:12},{l:'Artistes en attente',v:86,g:150}]};
    s.gm.projets=[kiess,oupi,npp];
    s.gm.temps=[];
    (s.events=s.events||[]).push(...[kiess,oupi,npp].filter(p=>p.end).map(p=>({id:uid(),t:'Échéance projet · '+p.t,d:p.end,h:'18:00',cid:p.cid||'',gm:'proj-'+p.id})));
  },
  chat:{grp:{u:1,m:[{w:'cam',t:'La messagerie KIess passe en recette demain, il reste la latence sur Android.'},{w:'mal',t:'Prototype Oupi testé sur 6 appareils, 2 bugs notés dans le dossier.'},{w:'hug',t:'Nocturne veut voir le flux des splits avant de signer le pilote.'},{w:'ine',t:'Je maquette le tableau des splits cette semaine.'}]},'cam-hug':{u:1,m:[{w:'hug',t:'Tu peux relire les specs de modération KIess ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Les écrans de dévoilement sont dans le dossier KIess.'},{w:'cam',t:'Top, je branche ça demain.'}]}}
};
