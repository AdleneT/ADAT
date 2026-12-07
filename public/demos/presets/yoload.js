/* Instance « YOLOAD » : studio créatif, suivi de l'avancement des projets du studio. Charte par défaut d'ADAT (non chartée). */
window.ADAT_PRESET={
  key:'adat-yoload-v6',
  css:`.demo{display:none}`,
  title:'YOLOAD · CRM ADAT',
  team:[{nom:'Youssouph',job:'CTO'},{nom:'Loïc',job:'CTT'},{nom:'Adlene',job:'DA'},{nom:'Ewan',job:'Alternant'}],
  seed(s,{uid,DEF_PREFS}){
    /* Uniquement des informations réelles : aucun contact, affaire, tâche, rendez-vous, document ni message simulé. */
    Object.assign(s,{c:[],deals:[],tasks:[],events:[],docs:[],inbox:[],recv:[],notifs:[],seq:{devis:1,facture:1,avoir:1},goal:0,noDemo:true,brand:'YOLOAD'});
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,text:''},o);desk.push(it);return it};
    ['cam','hug','ine','mal'].forEach(u=>{['KIess','Oupi','No Paper Please','Amane Conciergerie','Francky Franck','CRM ADAT'].forEach(n=>F({type:'folder',name:n,owner:u}));F({type:'smart',name:'Tâches en retard',rule:'late',owner:u})});
    s.desk=desk;
    s.prefs={cam:DEF_PREFS({wall:'meta',widgets:['projets','agenda','team','tasks']}),hug:DEF_PREFS({wall:'meta',widgets:['projets','agenda','tasks']}),ine:DEF_PREFS({wall:'meta',widgets:['projets','agenda','tasks']}),mal:DEF_PREFS({wall:'meta',widgets:['projets','tasks','agenda']})};
    return s},
  after(s,{uid,dPlus}){
    s.mods.projets=true;s.mods.temps=true;s.gm={};s.inbox=[];s.recv=[];s.resa=[];s.interv=[];s.stock=[];s.moves=[];s.notifs=[];s.timers={};
    s.roles={cam:'admin',hug:'admin',ine:'admin',mal:'tech'};
    /* Uniquement les objectifs donnés par Rade le 7 déc. 2026 : rien de déduit ni d'inventé. */
    const J=(t,d,u,done)=>({t,d:d||'',u:u||'',done:!!done,dd:''});
    const P=(o)=>Object.assign({id:uid(),cid:'',st:'run',phase:'',start:'',end:'',budget:0,note:'',created:'2026-12-07',kpis:[]},o);
    const kiess=P({t:'KIess',tag:'App de rencontre à l’aveugle',u:'ine',end:'2027-01-18',note:'En vérification sur l’App Store.',
      ms:[J('En vérification sur l’App Store','','',1),J('Disponible sur l’App Store cette semaine','2026-12-13'),J('Envoi à nos proches et à quelques personnes pour retours et modifs'),J('Terminer le back-end de KIESS Show'),J('Stratégie pubs Reels, scénarios pour les réseaux','','ine'),J('Préparer le podcast : tournage, invités, trame','','ine'),J('Partenariats','','ine'),J('Concours pour les réseaux, dates à voir (lots : voyage aux Maldives, Porsche Purosangue)'),J('Sortie officielle','2027-01-18')],
      kpis:[{l:'Personnes sur la bêta',v:0,g:100}]});
    const npp=P({t:'No Paper Please',tag:'Système d’automatisation pour artistes et labels',u:'hug',end:'2027-01-31',note:'V1 déjà disponible et fonctionnelle.',
      ms:[J('V1 disponible et fonctionnelle','','',1),J('Terminer le back-end','','cam'),J('Sortie de la V2','2026-12-14'),J('Automatisation du mailing'),J('500 utilisateurs','2027-01-31')],
      kpis:[{l:'Utilisateurs',v:null,g:500}]});
    const oupi=P({t:'Oupi',tag:'App éducative pour enfants en bas âge',u:'ine',note:'Il ne reste qu’à générer les épisodes et les musiques.',
      ms:[J('Générer les épisodes'),J('Générer les musiques')]});
    const amane=P({t:'Amane Conciergerie',tag:'Vidéo et CRM',u:'cam',note:'Projet à part entière.',ms:[J('Vidéo'),J('CRM')]});
    const franck=P({t:'Francky Franck',tag:'Collaboration proposée par Franck sur un de ses projets',st:'todo',note:'En attente de son brief.',ms:[J('Recevoir le brief de Franck')]});
    const adat=P({t:'CRM ADAT',tag:'CRM sur mesure',u:'cam',ms:[J('Back-end : tout brancher sur un serveur'),J('Finalisation niveau max : un maximum de fonctions, correction des petits bugs')]});
    s.gm.projets=[kiess,oupi,npp,amane,franck,adat];
    s.gm.temps=[];
    (s.events=s.events||[]).push(...[kiess,oupi,npp,amane,franck,adat].filter(p=>p.end).map(p=>({id:uid(),t:'Échéance projet · '+p.t,d:p.end,h:'18:00',cid:p.cid||'',gm:'proj-'+p.id})));
  },
  chat:{grp:{u:0,m:[]}}
};
