/* Démo « CABINET AL ASLI » : cabinet d'avocats d'affaires spéciales (prévention, procédures collectives, reprises, contentieux).
   Démo de prospection construite sur l'instance YOLOAD (suivi des dossiers par avancement, jalons, feuille de route),
   sans aucune donnée YOLOAD ni Supabase : tout tourne dans le navigateur. Clients, dossiers, équipe et montants sont FICTIFS. */
window.ADAT_PRESET={
  key:'adat-demo-cabinet-al-asli-v1',
  metier:'avocats',
  /* Mode clair seul et fond de la marque : pas de personnalisation (demande de Rade, 9 déc. 2026). */
  fixed:{theme:'light',wall:'alasli',accent:'#0b0b0b'},
  title:'CABINET AL ASLI · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&display=swap',
  css:`:root{--solid:light-dark(#fff,#0b0b0b);--cw-d:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;--cw-filet:light-dark(rgba(0,0,0,.14),rgba(255,255,255,.16));--accent:light-dark(#0b0b0b,#f4f4f4)!important;--accent-ink:var(--ink);--ok:light-dark(#111,#ededed);--warn:light-dark(#7c7c7c,#a3a3a3);--bad:#b3261e}
.lock{background:light-dark(rgba(255,255,255,.55),rgba(0,0,0,.6));backdrop-filter:blur(18px) grayscale(1);-webkit-backdrop-filter:blur(18px) grayscale(1)}
.lockin{width:min(380px,100%);gap:16px}
.lock .lb2{order:-1;font-family:var(--cw-d);font-weight:500;font-size:28px;letter-spacing:.42em;text-transform:uppercase;margin:0 0 6px;padding-left:.42em;display:grid;justify-items:center;gap:14px}
.lock .lb2::before{content:'';width:36px;height:1px;background:var(--ink);order:2}
.lock .lb2::after{content:'Avocats · Barreau de Paris';order:3;font-size:10.5px;font-weight:400;letter-spacing:.3em;color:var(--ink2);padding-left:.3em}
.lock .lt{font-family:var(--cw-d);font-weight:300;font-size:60px;letter-spacing:-.02em}
.lusers .av{width:48px;height:48px}.lusers button.on .av{outline:1px solid var(--ink);outline-offset:4px}
.keys button{border:.5px solid var(--cw-filet)!important;background:light-dark(rgba(255,255,255,.6),rgba(255,255,255,.05))!important;font-family:var(--cw-d);font-weight:300}
.mb{background:#0b0b0b;color:#fff;border-bottom:.5px solid rgba(255,255,255,.12)}
.mb .m{color:inherit}.mb .m[aria-expanded=true],.mb .m:hover{background:rgba(255,255,255,.12)}
.mb .m.brand{font-family:var(--cw-d);font-weight:500;font-size:12px;letter-spacing:.36em;text-transform:uppercase}
.win{border-radius:12px;background:light-dark(rgba(255,255,255,.9),rgba(12,12,12,.9));border:.5px solid var(--cw-filet)}
.wbar{box-shadow:inset 0 -.5px 0 var(--cw-filet)}
.wbar h2{font-family:var(--cw-d);font-weight:500;font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--ink)}
.dots button{background:light-dark(rgba(0,0,0,.16),rgba(255,255,255,.2))!important;transition:background .15s}
.wbar:hover .dots button{background:var(--ink)!important}
.wbody{padding-top:10px}
.wg{border-radius:16px;background:light-dark(rgba(255,255,255,.74),rgba(10,10,10,.66));border:.5px solid var(--cw-filet)}
.wg h3{font-family:var(--cw-d);font-weight:500;font-size:10.5px;letter-spacing:.28em;text-transform:uppercase;color:var(--ink)}
.dock{background:light-dark(rgba(255,255,255,.6),rgba(10,10,10,.6));border:.5px solid var(--cw-filet);border-radius:20px}
.ic.app{background:light-dark(#0b0b0b,#f4f4f4)!important;box-shadow:inset 0 0 0 .5px light-dark(rgba(255,255,255,.18),rgba(0,0,0,.2))!important}
.ic.app svg{stroke:light-dark(#fff,#0b0b0b)!important;stroke-width:1.5!important;filter:none!important}
.icon .gl path[opacity=".45"]{fill:light-dark(#9a9a9a,#5c5c5c)}.icon .gl path[opacity=".88"]{fill:light-dark(#1a1a1a,#e8e8e8);opacity:1}
.icon .gl text{fill:light-dark(#fff,#0b0b0b);font-family:var(--cw-d);font-weight:500;letter-spacing:.1em}.icon .gl path[fill="#fff"]{fill:light-dark(#fff,#0b0b0b)}
.btn.p{background:var(--accent);color:light-dark(#fff,#0b0b0b)}
.kpi b,.avcalc b{font-family:var(--cw-d);font-weight:400;letter-spacing:-.01em}
.avdj{border-color:var(--cw-filet)}.avdj b{font-family:var(--cw-d);font-weight:400}
.pcard,.kpi{border-color:var(--cw-filet)!important}
.postit{background:light-dark(#fff,#141414)!important;color:var(--ink);border:.5px solid var(--cw-filet);border-radius:6px;box-shadow:inset 0 2px 0 var(--ink)}
.av,.postit .pc{filter:grayscale(1)}
.lock .lb2{font-size:21px;letter-spacing:.34em;padding-left:.34em;white-space:nowrap}
.lock .lb2::before{width:28px}
.mb .m.brand{font-size:11.5px;letter-spacing:.3em}
.aa-intro{display:grid;justify-items:center;font-family:var(--cw-d);text-transform:uppercase;width:min(720px,86vw)}
.aa-top{font-weight:400;font-size:clamp(11px,1.5vw,15px);letter-spacing:.62em;padding-left:.62em;animation:aaTop 1s cubic-bezier(.2,.8,.2,1) .1s both}
.aa-name{display:flex;justify-content:center;overflow:hidden;font-weight:300;font-size:clamp(46px,10.5vw,112px);line-height:1.08;letter-spacing:.14em;padding-left:.14em;margin-top:.12em}
.aa-name span{display:block;animation:aaUp .9s cubic-bezier(.2,.8,.2,1) both}
.aa-name .aa-sp{width:.36em}
.aa-name span:nth-child(1){animation-delay:.35s}.aa-name span:nth-child(2){animation-delay:.42s}.aa-name span:nth-child(4){animation-delay:.56s}.aa-name span:nth-child(5){animation-delay:.63s}.aa-name span:nth-child(6){animation-delay:.7s}.aa-name span:nth-child(7){animation-delay:.77s}
.aa-rule{width:100%;height:1px;background:currentColor;margin-top:18px;transform-origin:50% 50%;animation:aaRule 1.1s cubic-bezier(.65,0,.25,1) .85s both}
.aa-sub{font-weight:400;font-size:clamp(9.5px,1.2vw,12px);letter-spacing:.42em;padding-left:.42em;margin-top:16px;animation:aaSub .8s ease 1.45s both}
.intro.out .aa-intro{transform:scale(.985);transition:transform .6s ease}
@media (max-width:700px){.lock .lb2{font-size:15px;gap:10px;margin:0!important}.lock .lb2::before{display:none}.lock .lb2::after{font-size:9.5px}.lock .lt{font-size:46px}.lockin{gap:12px}.mb .m.brand{font-size:10px;letter-spacing:.18em}.aa-rule{margin-top:12px}.aa-sub{margin-top:12px}}
@keyframes aaTop{from{opacity:0;letter-spacing:1.1em}to{opacity:1;letter-spacing:.62em}}
@keyframes aaUp{from{transform:translateY(108%)}to{transform:none}}
@keyframes aaRule{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes aaSub{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`,
  intro:{ms:2900,html:'<div class="aa-intro"><div class="aa-top">Cabinet</div><div class="aa-name"><span>A</span><span>L</span><span class="aa-sp"></span><span>A</span><span>S</span><span>L</span><span>I</span></div><div class="aa-rule"></div><div class="aa-sub">Avocats · Barreau de Paris</div></div>'},
  team:[{nom:'Antoine',job:'Associé',c:'#111111'},{nom:'Claire',job:'Associée',c:'#4a4a4a'},{nom:'Julien',job:'Collaborateur',c:'#6e6e6e'},{nom:'Margaux',job:'Juriste',c:'#8c8c8c'}],
  walls:{alasli:['Colonnade','url("/assets/al-asli-fond.jpg") center/cover no-repeat,#dcdcdc']},
  rename:{
    mods:{projets:{t:'Dossiers',newL:'Nouveau dossier',for:'Cabinets d’avocats, conseil, tout travail par dossier',d:'Dossiers par client, jalons procéduraux, échéances, avancement et temps passé.',fieldL:{t:'Intitulé du dossier',tag:'Objet',budget:'Honoraires prévus HT'}},
      temps:{t:'Diligences',newL:'Nouvelle diligence',fieldL:{desc:'Diligence',proj:'Dossier',rate:'Taux horaire HT'}}},
    apps:{pipeline:'Mandats',docs:'Honoraires',inbox:'Correspondance'},
    widgets:{projets:'Avancement des dossiers',monTemps:'Mon temps facturable',pipeline:'Mandats en cours',invoices:'Honoraires à encaisser'},
    stages:{nouveau:'Premier contact',qualifie:'Conflits vérifiés',proposition:'Proposition d’honoraires',nego:'Négociation',gagne:'Lettre de mission signée',perdu:'Non retenu'}},
  phases:[['ouverture','Ouverture'],['analyse','Analyse'],['procedure','Procédure'],['audience','Audience'],['cloture','Clôture']],
  seed(s,{uid,dPlus,DEF_PREFS,TEAM}){
    /* Clients fictifs. */
    const c=[['Groupe Méridien Industrie','Hélène Garnier · directrice financière','h.garnier@meridien-industrie.fr','06 18 42 77 30','Lyon'],
      ['Halden Logistique','Bruno Lefèvre · président','b.lefevre@halden-logistique.fr','06 52 10 84 39','Roissy-en-France'],
      ['Arcadie Retournement','Nicolas Perrin · associé gérant','n.perrin@arcadie-partners.fr','01 53 22 61 08','Paris 8e'],
      ['M. Laurent Vasseur','Laurent Vasseur · ancien dirigeant','laurent.vasseur@orange.fr','06 71 35 02 64','Saint-Cloud'],
      ['Galerie Orsini','Valentina Orsini · directrice','v.orsini@galerie-orsini.fr','01 42 60 18 95','Paris 6e'],
      ['Brasseries du Vexin','Pierre-Yves Delaunay · gérant','py.delaunay@brasseries-vexin.fr','06 30 58 91 47','Magny-en-Vexin'],
      ['Holding Valmont','Sophie Valmont · présidente','s.valmont@holding-valmont.fr','06 44 26 13 82','Neuilly-sur-Seine']]
      .map(([soc,nom,mail,tel,ville])=>({id:uid(),soc,nom,mail,tel,ville}));
    const deals=[['Conciliation · dette bancaire 38 M€',0,85000,'gagne','cam'],['Sauvegarde accélérée',1,120000,'gagne','hug'],['Reprise à la barre · Atelier Verrier Saint-Clair',2,64000,'gagne','cam'],
      ['Mandat ad hoc · renégociation fournisseurs',5,28000,'proposition','hug'],['Audit d’acquisition · cible en difficulté',2,45000,'nego','cam'],['Assurance RC des dirigeants · défense',3,36000,'qualifie','ine'],
      ['Litige d’associés · cession bloquée',6,22000,'nouveau','hug'],['Prévention · tension de trésorerie',1,18000,'perdu','ine']]
      .map(([t,ci,m,st,o])=>({id:uid(),t,cid:c[ci].id,m,st,o}));
    const tasks=[['Finaliser la note de synthèse pour la réunion des créanciers',0,'cam',false],['Relancer le pool bancaire sur le projet de term sheet',1,'cam',false],
      ['Contrôler la liste des créances déclarées · Halden',-2,'mal',false],['Rédiger le dire à l’expert · Galerie Orsini',4,'ine',false],
      ['Préparer l’offre améliorée · Atelier Verrier',2,'hug',false],['Requête en désignation d’un mandataire ad hoc',3,'hug',false],
      ['Vérifier les conflits d’intérêts · Holding Valmont',0,'mal',false],['Conclusions en défense · M. Vasseur',-6,'ine',true]]
      .map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
    const events=[['Réunion des créanciers · Méridien',2,'10:00',0],['Point dossiers hebdomadaire',1,'09:00',null],
      ['Audience d’examen des offres · Saint-Clair · Tribunal des activités économiques',9,'14:00',2],['Rendez-vous client · Brasseries du Vexin',3,'11:30',5],
      ['Comité des classes de parties affectées · Halden',6,'15:00',1],['Déjeuner · Arcadie Retournement',4,'12:30',2]]
      .map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
    const L=(d,q,p)=>({id:uid(),d,q,p});
    const docs=[{id:uid(),type:'devis',num:'CH-2026-019',cid:c[5].id,deal:deals[3].id,date:dPlus(-3),st:'envoye',lines:[L('Mandat ad hoc : honoraires forfaitaires de la mission',1,22000),L('Rédaction du protocole de sortie',1,6000)]},
      {id:uid(),type:'facture',num:'H-2026-142',cid:c[0].id,date:dPlus(-5),st:'attente',lines:[L('Provision sur honoraires · conciliation',1,30000)]},
      {id:uid(),type:'facture',num:'H-2026-141',cid:c[1].id,date:dPlus(-12),st:'attente',lines:[L('Diligences de novembre · procédure de sauvegarde (heures)',62,450)]},
      {id:uid(),type:'facture',num:'H-2026-137',cid:c[6].id,date:dPlus(-34),st:'paye',lines:[L('Pacte d’associés et garantie d’actif et de passif',1,18500)]}];
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
    const fm=F({type:'folder',name:'Méridien · Conciliation',cid:c[0].id});
    F({type:'note',name:'Stratégie de négociation',parent:fm.id,text:'Dette bancaire : 38 M€ sur 6 établissements.\nObjectif : rééchelonnement sur 7 ans, abandon partiel de 15 % des intérêts.\nPoint dur : le prêteur subordonné. Prévoir un scénario de sauvegarde accélérée en repli.'});
    F({type:'folder',name:'Halden · Sauvegarde',cid:c[1].id});
    F({type:'folder',name:'Arcadie · Reprise Saint-Clair',cid:c[2].id});
    F({type:'folder',name:'Vasseur · Insuffisance d’actif',cid:c[3].id});
    F({type:'folder',name:'Orsini · Contentieux',cid:c[4].id});
    F({type:'smart',name:'Échéances en retard',rule:'late'});
    F({type:'smart',name:'Honoraires à encaisser',rule:'unpaid'});
    F({type:'note',name:'Délais à surveiller',text:'Déclaration des créances : 2 mois après la publication au BODACC.\nOffres de reprise : dépôt au plus tard 2 jours ouvrés avant l’audience.\nConciliation : 4 mois, prorogeable d’un mois.'});
    F({type:'postit',name:'Post-it',text:'Appeler l’administrateur judiciaire avant 11 h',color:'jaune'});
    F({type:'postit',name:'Post-it',text:'Term sheet bancaire : relire la clause de retour à meilleure fortune',color:'bleu'});
    TEAM.slice(1).forEach(t=>{F({type:'folder',name:'Mes dossiers',owner:t.id});F({type:'smart',name:'Échéances en retard',rule:'late',owner:t.id});F({type:'postit',name:'Post-it',owner:t.id,text:'Bienvenue '+t.nom+' ! Ce bureau est le vôtre : fond, couleurs et widgets se règlent dans Réglages.',color:'bleu'})});
    const P=(w)=>DEF_PREFS(Object.assign({wall:'alasli',theme:'light'},w));
    Object.assign(s,{brand:'CABINET AL ASLI',accent:'#0b0b0b',c,deals,tasks,events,docs,desk,seq:{devis:20,facture:143},goal:180000,
      prefs:{cam:P({widgets:['delais','audiences','projets','monTemps'],favs:[c[0].id,c[2].id,c[1].id]}),hug:P({widgets:['delais','projets','audiences']}),ine:P({widgets:['delais','monTemps','projets']}),mal:P({widgets:['delais','tasks','invoices']})}});
    const ago=h=>new Date(Date.now()-h*36e5).toISOString();
    s.inbox=[{id:uid(),cid:c[0].id,ch:'mail',subj:'Réunion des créanciers · documents',unread:1,m:[{w:'out',t:'Madame,\n\nVous trouverez ci-joint l’ordre du jour de la réunion de jeudi et le projet de plan d’affaires révisé.\n\nBien à vous,\nAntoine',at:ago(26),by:'cam',st:'read'},{w:'in',t:'Bonjour Maître,\n\nMerci. Le prêteur subordonné demande un appel préalable. Seriez-vous disponible demain à 9 h ?\n\nHélène Garnier',at:ago(2)}]},
      {id:uid(),cid:c[2].id,ch:'mail',subj:'Saint-Clair · amélioration de l’offre',unread:1,m:[{w:'in',t:'Maître,\n\nNous sommes prêts à reprendre 12 salariés de plus. Pouvez-vous nous dire si cela suffit face à l’offre concurrente ?\n\nNicolas Perrin',at:ago(5)}]}];
    return s},
  chat:{grp:{u:1,m:[{w:'hug',t:'Halden : l’administrateur valide le calendrier des classes, vote dans quatre semaines.'},{w:'cam',t:'Parfait. Méridien : réunion des créanciers jeudi, je diffuse la note demain matin.'},{w:'mal',t:'Liste des créances Halden en cours de rapprochement, deux écarts à vérifier.'}]},
    'cam-hug':{u:1,m:[{w:'hug',t:'Tu peux relire l’offre améliorée d’Arcadie avant envoi à l’administrateur ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Dire à l’expert Orsini : premier jet dans le dossier.'}]}},
  after(s,{uid,dPlus}){
    s.mods.projets=true;s.mods.temps=true;s.mods.delais=true;s.mods.conflits=true;s.mods.pieces=true;
    s.co=Object.assign(s.co||{},{rs:'CABINET AL ASLI',forme:'Société d’avocats',adr:'19, avenue du Président Wilson',cp:'75116',ville:'Paris',rate:450});
    const c=s.c,J=(t,d,u,done)=>({t,d:d==null?'':dPlus(d),u:u||'',done:!!done,dd:''});
    const P=o=>Object.assign({id:uid(),st:'run',phase:'analyse',budget:0,note:'',created:dPlus(-30),kpis:[]},o);
    const meridien=P({t:'Conciliation · Méridien',cid:c[0].id,tag:'Renégociation de la dette bancaire (38 M€)',u:'cam',phase:'procedure',start:dPlus(-40),end:dPlus(35),budget:85000,
      adv:'Banque Ravel, Crédit Saint-Honoré, Fonds Kestrel Mezzanine',note:'Procédure confidentielle. Six établissements bancaires et un prêteur subordonné.',
      ms:[J('Ouverture de la conciliation',-38,'cam',1),J('Plan d’affaires révisé et data room',-20,'ine',1),J('Réunion des créanciers',2,'cam'),J('Term sheet bancaire signé',12,'cam'),J('Homologation de l’accord',35,'cam')],
      kpis:[{l:'Créanciers favorables',v:4,g:7},{l:'Dette rééchelonnée',v:23,g:38,u:'M€'}]});
    const halden=P({t:'Sauvegarde accélérée · Halden',cid:c[1].id,tag:'Plan de sauvegarde, 420 salariés',u:'hug',phase:'procedure',start:dPlus(-70),end:dPlus(60),budget:120000,
      adv:'Locabail Équipements, Transports Mercier',note:'Classes de parties affectées : banques, crédit-bailleurs, fournisseurs stratégiques.',
      ms:[J('Jugement d’ouverture',-68,'hug',1),J('Vérification des créances déclarées',-2,'mal'),J('Constitution des classes de parties affectées',6,'hug'),J('Vote des classes',28,'hug'),J('Arrêté du plan par le tribunal',60,'hug')],
      kpis:[{l:'Créances vérifiées',v:214,g:310}]});
    const stclair=P({t:'Reprise · Atelier Verrier Saint-Clair',cid:c[2].id,tag:'Offre de reprise en redressement judiciaire',u:'cam',phase:'audience',start:dPlus(-25),end:dPlus(9),budget:64000,
      adv:'Glaswerk Brenner GmbH',note:'Concurrence d’un industriel allemand. Enjeu : nombre d’emplois repris et prix de cession.',
      ms:[J('Audit d’acquisition',-18,'ine',1),J('Offre déposée auprès de l’administrateur',-6,'cam',1),J('Offre améliorée',4,'hug'),J('Audience d’examen des offres',9,'cam')],
      kpis:[{l:'Emplois repris',v:86,g:110}]});
    const vasseur=P({t:'Insuffisance d’actif · M. Vasseur',cid:c[3].id,tag:'Défense de l’ancien dirigeant, assureur RC des dirigeants',adv:'SELARL Morand, liquidateur judiciaire',u:'ine',phase:'analyse',start:dPlus(-120),end:dPlus(48),budget:36000,
      ms:[J('Conclusions en défense',-6,'ine',1),J('Analyse des pièces du liquidateur',-1,'ine',1),J('Conclusions récapitulatives',14,'ine'),J('Plaidoiries',48,'cam')]});
    const orsini=P({t:'Contentieux · Galerie Orsini',cid:c[4].id,tag:'Authenticité d’une œuvre, nullité de la vente',adv:'Fondation Lessard, M. Édouard Lessard',u:'ine',phase:'analyse',start:dPlus(-200),end:dPlus(110),budget:42000,
      ms:[J('Assignation',-190,'ine',1),J('Expertise judiciaire ordonnée',-90,'ine',1),J('Dire à l’expert',4,'ine'),J('Rapport d’expertise',80),J('Audience de plaidoiries',110,'cam')]});
    const vexin=P({t:'Mandat ad hoc · Brasseries du Vexin',cid:c[5].id,tag:'Prévention confidentielle, renégociation fournisseurs',u:'hug',st:'todo',phase:'ouverture',start:dPlus(5),end:dPlus(95),budget:28000,
      ms:[J('Lettre de mission',3,'hug'),J('Requête au président du tribunal',8,'hug'),J('Désignation du mandataire ad hoc',15)]});
    const valmont=P({t:'Pacte d’associés · Holding Valmont',cid:c[6].id,tag:'Corporate et contrats',u:'hug',st:'done',phase:'cloture',start:dPlus(-90),end:dPlus(-30),budget:18500,
      ms:[J('Négociation du pacte',-60,'hug',1),J('Signature',-30,'hug',1)]});
    s.gm.projets=[meridien,stclair,halden,vasseur,orsini,vexin,valmont];
    /* Délais de procédure (échéances recalculées par l'appli à l'ouverture). */
    const D=(type,p,dep,u,st)=>({id:uid(),type,proj:p.id,dep:dPlus(dep),n:15,u,st:st||'avenir',note:'',t:'',created:dPlus(dep)});
    s.gm.delais=[D('creances',halden,-58,'mal'),D('revend',halden,-55,'hug'),D('concil',meridien,-38,'cam'),D('appelpc',stclair,-2,'cam'),D('conclapp',vasseur,-80,'ine'),D('cass',orsini,-55,'ine'),D('forclusion',halden,-58,'mal'),D('ip',valmont,-40,'hug','fait')];
    /* Vérifications de conflits déjà tracées. */
    s.gm.conflits=[{id:uid(),t:'Brasseries du Vexin',d:dPlus(-4),u:'mal',st:'libre',note:'Aucune correspondance. Mandat accepté.',created:dPlus(-4)},{id:uid(),t:'Glaswerk Brenner',d:dPlus(-21),u:'hug',st:'bad',note:'Partie adverse dans le dossier Reprise · Atelier Verrier Saint-Clair. Mandat refusé.',created:dPlus(-21)}];
    /* Bordereaux de pièces. */
    s.gm.pieces=[{id:uid(),t:'Bordereau de communication de pièces n° 2',proj:vasseur.id,dest:'SELARL Morand, liquidateur judiciaire',st:'prep',d:'',created:dPlus(-3),items:[{t:'Extrait Kbis de la société',d:dPlus(-120)},{t:'Procès-verbaux des assemblées 2023 et 2024',d:''},{t:'Rapport du commissaire aux comptes, exercice 2024',d:''},{t:'Échanges avec la banque sur le plan de trésorerie',d:''},{t:'Attestation de l’expert-comptable',d:dPlus(-40)}]}];
    /* Diligences : temps passé facturable au taux horaire. */
    const T=(desc,p,u,d,h,rate,billed)=>({id:uid(),desc,cid:p.cid,proj:p.id,u,d:dPlus(d),h,rate,bill:true,billed:!!billed,created:dPlus(d)});
    s.gm.temps=[T('Note de synthèse pour la réunion des créanciers',meridien,'cam',0,2.5,650),T('Appel avec l’administrateur judiciaire',stclair,'cam',0,1,650),T('Préparation de la réunion des créanciers',meridien,'cam',-1,3.5,650),T('Revue du plan d’affaires révisé',meridien,'ine',-3,5,380),T('Appels avec le pool bancaire',meridien,'cam',-4,2,650),
      T('Rapprochement des créances déclarées',halden,'mal',-1,6,220),T('Note sur la composition des classes',halden,'hug',-2,4,600),
      T('Rédaction de l’offre de reprise',stclair,'cam',-7,6.5,650),T('Audit social et contrats clés',stclair,'ine',-9,7,380),
      T('Conclusions en défense',vasseur,'ine',-6,8,380),T('Analyse du rapport d’étape de l’expert',orsini,'ine',-12,3,380)];
    (s.events=s.events||[]).push(...s.gm.projets.filter(p=>p.end&&p.st!=='done').map(p=>({id:uid(),t:'Échéance dossier · '+p.t,d:p.end,h:'18:00',cid:p.cid,gm:'proj-'+p.id})));
  }
};
