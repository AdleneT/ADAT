/* Instance « YOLOAD » : studio créatif, suivi de l'avancement des projets du studio. Charte par défaut d'ADAT (non chartée). */
window.ADAT_PRESET={
  key:'adat-yoload-v4',
  css:`.demo{display:none}`,
  title:'YOLOAD · CRM ADAT',
  team:[{nom:'Youssouph',job:'CTO'},{nom:'Loïc',job:'CTT'},{nom:'Adlene',job:'DA'},{nom:'Ewan',job:'Alternant'}],
  phases:[['idee','Idée'],['conception','Conception'],['dev','Développement'],['beta','Bêta'],['lancement','Lancement']],
  seed(s,{uid,DEF_PREFS}){
    /* Uniquement des informations réelles : aucun contact, affaire, tâche, rendez-vous, document ni message simulé. */
    Object.assign(s,{c:[],deals:[],tasks:[],events:[],docs:[],inbox:[],recv:[],notifs:[],seq:{devis:1,facture:1,avoir:1},goal:0,noDemo:true,brand:'YOLOAD'});
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,text:''},o);desk.push(it);return it};
    ['cam','hug','ine','mal'].forEach(u=>{['KIess','Oupi','No Paper Please','Amane Conciergerie','Francky Franck','CRM ADAT'].forEach(n=>F({type:'folder',name:n,owner:u}));F({type:'smart',name:'Tâches en retard',rule:'late',owner:u})});
    s.desk=desk;
    s.prefs={cam:DEF_PREFS({widgets:['projets','agenda','team','tasks']}),hug:DEF_PREFS({wall:'lagune',widgets:['projets','agenda','tasks']}),ine:DEF_PREFS({wall:'aurore',widgets:['projets','agenda','tasks']}),mal:DEF_PREFS({wall:'graphite',widgets:['projets','tasks','agenda']})};
    return s},
  after(s,{uid,dPlus}){
    s.mods.projets=true;s.mods.temps=true;s.gm={};s.inbox=[];s.recv=[];s.resa=[];s.interv=[];s.stock=[];s.moves=[];s.notifs=[];s.timers={};
    s.roles={cam:'admin',hug:'admin',ine:'admin',mal:'tech'};
    /* KIess et Oupi : relevé réel des dépôts git au 7 déc. 2026 (node scripts/git-stats.mjs). Les étapes restantes de KIess viennent de LAUNCH_TODO.md, sans date tant que l'équipe ne les a pas fixées. */
    const J=(t,d,u,done)=>({t,d,u:u||'',done:!!done,dd:done?d:''});
    const kiess={id:uid(),t:'KIess',tag:'App de rencontre à l’aveugle · iOS et Android',cid:'',st:'run',phase:'beta',u:'ine',start:'2026-01-05',end:'2027-01-18',budget:0,note:'En vérification chez Apple. Sortie officielle prévue le 18 janvier 2027.',created:'2026-01-05',
      ms:[J('Premier commit du monorepo (API, app, site)','2026-01-05','cam',1),J('Vérification avant lancement : sécurité, inscription, tests','2026-11-18','cam',1),J('Version 1.1.0, style Liquid Glass','2026-11-22','cam',1),J('Test TestFlight ouvert (build 16)','2026-11-27','cam',1),J('Fiche App Store : 5 visuels et textes','2026-12-04','cam',1),J('QG de l’équipe dans l’admin','2026-12-05','',1),J('Soumission à la vérification Apple','',null,1),
        J('Disponible sur l’App Store','2026-12-13'),J('Envoi aux proches et à quelques testeurs pour retours et modifs',''),J('Back-end de KIESS Show terminé',''),J('Stratégie pubs Reels et scénarios pour les réseaux','','ine'),J('Podcast préparé : tournage, invités, trame','','ine'),J('Partenariats','','ine'),J('Concours sur les réseaux, dates à fixer (lots : voyage aux Maldives, Porsche Purosangue)',''),J('Sortie officielle','2027-01-18')],
      kpis:[{l:'Bêta-testeurs',v:0,g:100},{l:'PR ouvertes',v:18,g:0}],
      git:{src:'kiess-app/kiess',at:'2026-12-07',last:'2026-12-05',c30:217,weeks:[0,78,22,5,0,0,4,25,37,61,91,19],by:[['Youssouph Camara',168],['Adlen',34],['Claude',15]]}};
    const oupi={id:uid(),t:'Oupi',tag:'App éducative pour les 3-5 ans · Flutter',cid:'',st:'run',phase:'conception',u:'ine',start:'2026-11-04',end:'',budget:0,note:'Prototype Flutter en architecture hexagonale. Design de référence : GDD du 4 nov. 2026.',created:'2026-11-04',
      ms:[J('GDD et prototype Flutter','2026-11-04','ine',1),J('Accueil animé, mode dodo, espace parents, première chanson','2026-11-05','ine',1),J('Version web pour tester sur téléphone','2026-11-06','ine',1),J('Architecture hexagonale','2026-11-09','cam',1),J('Générer les épisodes',''),J('Générer les musiques','')],
      kpis:[],
      git:{src:'AdleneT/oupi-app',at:'2026-12-07',last:'2026-11-09',c30:1,weeks:[0,0,0,0,0,0,0,4,0,0,0,0],by:[['Youssouph Camara',1]]}};
    const npp={id:uid(),t:'No Paper Please',tag:'Automatisation pour artistes et labels',cid:'',st:'run',phase:'lancement',u:'hug',start:'',end:'2027-01-31',budget:0,note:'V1 disponible et fonctionnelle. Dépôt git à venir.',created:'2026-12-07',
      ms:[J('V1 disponible et fonctionnelle','',null,1),J('Back-end terminé','','cam'),J('Sortie de la V2','2026-12-14'),J('Automatisation du mailing',''),J('500 utilisateurs','2027-01-31')],
      kpis:[{l:'Utilisateurs',v:null,g:500}]};
    const amane={id:uid(),t:'Amane Conciergerie',tag:'Vidéo et CRM',cid:'',st:'run',phase:'dev',u:'cam',start:'',end:'',budget:0,note:'Projet à part entière. Dépôt git à venir.',created:'2026-12-07',
      ms:[J('Vidéo',''),J('CRM','')],kpis:[]};
    const franck={id:uid(),t:'Francky Franck',tag:'Collaboration sur un de ses projets',cid:'',st:'todo',phase:'idee',u:'',start:'',end:'',budget:0,note:'Franck propose de collaborer. En attente de son brief.',created:'2026-12-07',
      ms:[J('Recevoir le brief de Franck','')],kpis:[]};
    const adat={id:uid(),t:'CRM ADAT',tag:'CRM sur mesure en marque blanche',cid:'',st:'run',phase:'dev',u:'cam',start:'2026-12-06',end:'',budget:0,note:'Socle marque blanche, landing et instances clientes.',created:'2026-12-06',
      ms:[J('Socle marque blanche et modules App Store','2026-12-06','',1),J('Landing page et démos clientes','2026-12-06','',1),J('Instance YOLOAD','2026-12-07','',1),J('Back-end : tout brancher sur un serveur',''),J('Finalisation : un maximum de fonctions, petits bugs corrigés','')],
      kpis:[],
      git:{src:'adlenet/adat',at:'2026-12-07',last:'2026-12-07',c30:24,weeks:[0,0,0,0,0,0,0,0,0,0,0,24],by:[['Claude',23],['AdleneT',1]]}};
    s.gm.projets=[kiess,oupi,npp,amane,franck,adat];
    s.gm.temps=[];
    (s.events=s.events||[]).push(...[kiess,oupi,npp,amane,franck,adat].filter(p=>p.end).map(p=>({id:uid(),t:'Échéance projet · '+p.t,d:p.end,h:'18:00',cid:p.cid||'',gm:'proj-'+p.id})));
  },
  chat:{grp:{u:0,m:[]}}
};
