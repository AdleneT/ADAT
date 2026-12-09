/* Démo « Cahn Wilson » : cabinet d'avocats d'affaires spéciales (prévention, procédures collectives, reprises, contentieux).
   Démo de prospection construite sur l'instance YOLOAD (suivi des dossiers par avancement, jalons, feuille de route),
   sans aucune donnée YOLOAD ni Supabase : tout tourne dans le navigateur. Clients, dossiers, équipe et montants sont FICTIFS. */
window.ADAT_PRESET={
  key:'adat-demo-cahn-wilson-v1',
  title:'Cahn Wilson · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Marcellus&display=swap',
  css:`:root{--cw-nuit:#1c2638;--cw-pierre:#e5e1de;--cw-champagne:#e9dcc4}
.lock .lb2,.mb .m.brand{font-family:'Marcellus',Georgia,serif;font-weight:400;letter-spacing:.28em;text-transform:uppercase}.lock .lb2{font-size:22px}.mb .m.brand{font-size:13px}
.ic.app{background:linear-gradient(165deg,color-mix(in srgb,var(--c) 24%,#46536a) 0%,color-mix(in srgb,var(--c) 12%,#1f2a3d) 58%,#121826 100%)!important;box-shadow:inset 0 0 0 .5px rgba(233,220,196,.35),inset 0 1px 0 rgba(255,255,255,.22)!important}
.ic.app svg{stroke:var(--cw-champagne)!important}`,
  team:[{nom:'Antoine',job:'Associé',c:'#1c2638'},{nom:'Claire',job:'Associée',c:'#8a6d45'},{nom:'Julien',job:'Collaborateur',c:'#3d5a80'},{nom:'Margaux',job:'Juriste',c:'#6b7a8f'}],
  walls:{cahnwilson:['Cahn Wilson','url("/assets/cahn-wilson-fond.jpg") center/cover no-repeat,#e5e1de'],
    pierre:['Pierre','radial-gradient(110% 90% at 85% 0%,light-dark(#efebe7,#1c2230) 0%,transparent 60%),radial-gradient(90% 80% at 0% 100%,light-dark(#dcd6d0,#141a26) 0%,transparent 55%),light-dark(#e5e1de,#10141c)']},
  rename:{
    mods:{projets:{t:'Dossiers',newL:'Nouveau dossier',for:'Cabinets d’avocats, conseil, tout travail par dossier',d:'Dossiers par client, jalons procéduraux, échéances, avancement et temps passé.',fieldL:{t:'Intitulé du dossier',tag:'Objet',budget:'Honoraires prévus HT'}},
      temps:{t:'Diligences',newL:'Nouvelle diligence',fieldL:{desc:'Diligence',proj:'Dossier',rate:'Taux horaire HT'}}},
    apps:{pipeline:'Mandats',docs:'Honoraires',inbox:'Correspondance'},
    widgets:{projets:'Avancement des dossiers',pipeline:'Mandats en cours',invoices:'Honoraires à encaisser'},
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
      ['Audience · examen des offres de reprise · Tribunal des activités économiques',9,'14:00',2],['Rendez-vous client · Brasseries du Vexin',3,'11:30',5],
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
    const P=(w)=>DEF_PREFS(Object.assign({wall:'cahnwilson',theme:'light'},w));
    Object.assign(s,{brand:'Cahn Wilson',accent:'#1c2638',c,deals,tasks,events,docs,desk,seq:{devis:20,facture:143},goal:180000,
      prefs:{cam:P({widgets:['projets','agenda','tasks','team'],favs:[c[0].id,c[2].id,c[1].id]}),hug:P({widgets:['projets','agenda','tasks']}),ine:P({widgets:['projets','tasks','agenda']}),mal:P({widgets:['tasks','agenda','invoices']})}});
    const ago=h=>new Date(Date.now()-h*36e5).toISOString();
    s.inbox=[{id:uid(),cid:c[0].id,ch:'mail',subj:'Réunion des créanciers · documents',unread:1,m:[{w:'out',t:'Madame,\n\nVous trouverez ci-joint l’ordre du jour de la réunion de jeudi et le projet de plan d’affaires révisé.\n\nBien à vous,\nAntoine',at:ago(26),by:'cam',st:'read'},{w:'in',t:'Bonjour Maître,\n\nMerci. Le prêteur subordonné demande un appel préalable. Seriez-vous disponible demain à 9 h ?\n\nHélène Garnier',at:ago(2)}]},
      {id:uid(),cid:c[2].id,ch:'mail',subj:'Saint-Clair · amélioration de l’offre',unread:1,m:[{w:'in',t:'Maître,\n\nNous sommes prêts à reprendre 12 salariés de plus. Pouvez-vous nous dire si cela suffit face à l’offre concurrente ?\n\nNicolas Perrin',at:ago(5)}]}];
    return s},
  chat:{grp:{u:1,m:[{w:'hug',t:'Halden : l’administrateur valide le calendrier des classes, vote dans quatre semaines.'},{w:'cam',t:'Parfait. Méridien : réunion des créanciers jeudi, je diffuse la note demain matin.'},{w:'mal',t:'Liste des créances Halden en cours de rapprochement, deux écarts à vérifier.'}]},
    'cam-hug':{u:1,m:[{w:'hug',t:'Tu peux relire l’offre améliorée d’Arcadie avant envoi à l’administrateur ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Dire à l’expert Orsini : premier jet dans le dossier.'}]}},
  after(s,{uid,dPlus}){
    s.mods.projets=true;s.mods.temps=true;
    s.co=Object.assign(s.co||{},{rs:'Cahn Wilson',forme:'Société d’avocats',adr:'19, avenue du Président Wilson',cp:'75116',ville:'Paris',rate:450});
    const c=s.c,J=(t,d,u,done)=>({t,d:d==null?'':dPlus(d),u:u||'',done:!!done,dd:''});
    const P=o=>Object.assign({id:uid(),st:'run',phase:'analyse',budget:0,note:'',created:dPlus(-30),kpis:[]},o);
    const meridien=P({t:'Conciliation · Méridien',cid:c[0].id,tag:'Renégociation de la dette bancaire (38 M€)',u:'cam',phase:'procedure',start:dPlus(-40),end:dPlus(35),budget:85000,
      note:'Procédure confidentielle. Six établissements bancaires et un prêteur subordonné.',
      ms:[J('Ouverture de la conciliation',-38,'cam',1),J('Plan d’affaires révisé et data room',-20,'ine',1),J('Réunion des créanciers',2,'cam'),J('Term sheet bancaire signé',12,'cam'),J('Homologation de l’accord',35,'cam')],
      kpis:[{l:'Créanciers favorables',v:4,g:7},{l:'Dette rééchelonnée',v:23,g:38,u:'M€'}]});
    const halden=P({t:'Sauvegarde accélérée · Halden',cid:c[1].id,tag:'Plan de sauvegarde, 420 salariés',u:'hug',phase:'procedure',start:dPlus(-70),end:dPlus(60),budget:120000,
      note:'Classes de parties affectées : banques, crédit-bailleurs, fournisseurs stratégiques.',
      ms:[J('Jugement d’ouverture',-68,'hug',1),J('Vérification des créances déclarées',-2,'mal'),J('Constitution des classes de parties affectées',6,'hug'),J('Vote des classes',28,'hug'),J('Arrêté du plan par le tribunal',60,'hug')],
      kpis:[{l:'Créances vérifiées',v:214,g:310}]});
    const stclair=P({t:'Reprise · Atelier Verrier Saint-Clair',cid:c[2].id,tag:'Offre de reprise en redressement judiciaire',u:'cam',phase:'audience',start:dPlus(-25),end:dPlus(9),budget:64000,
      note:'Concurrence d’un industriel allemand. Enjeu : nombre d’emplois repris et prix de cession.',
      ms:[J('Audit d’acquisition',-18,'ine',1),J('Offre déposée auprès de l’administrateur',-6,'cam',1),J('Offre améliorée',4,'hug'),J('Audience d’examen des offres',9,'cam')],
      kpis:[{l:'Emplois repris',v:86,g:110}]});
    const vasseur=P({t:'Insuffisance d’actif · M. Vasseur',cid:c[3].id,tag:'Défense de l’ancien dirigeant, assureur RC des dirigeants',u:'ine',phase:'analyse',start:dPlus(-120),end:dPlus(48),budget:36000,
      ms:[J('Conclusions en défense',-6,'ine',1),J('Analyse des pièces du liquidateur',-1,'ine',1),J('Conclusions récapitulatives',14,'ine'),J('Plaidoiries',48,'cam')]});
    const orsini=P({t:'Contentieux · Galerie Orsini',cid:c[4].id,tag:'Authenticité d’une œuvre, nullité de la vente',u:'ine',phase:'analyse',start:dPlus(-200),end:dPlus(110),budget:42000,
      ms:[J('Assignation',-190,'ine',1),J('Expertise judiciaire ordonnée',-90,'ine',1),J('Dire à l’expert',4,'ine'),J('Rapport d’expertise',80),J('Audience de plaidoiries',110,'cam')]});
    const vexin=P({t:'Mandat ad hoc · Brasseries du Vexin',cid:c[5].id,tag:'Prévention confidentielle, renégociation fournisseurs',u:'hug',st:'todo',phase:'ouverture',start:dPlus(5),end:dPlus(95),budget:28000,
      ms:[J('Lettre de mission',3,'hug'),J('Requête au président du tribunal',8,'hug'),J('Désignation du mandataire ad hoc',15)]});
    const valmont=P({t:'Pacte d’associés · Holding Valmont',cid:c[6].id,tag:'Corporate et contrats',u:'hug',st:'done',phase:'cloture',start:dPlus(-90),end:dPlus(-30),budget:18500,
      ms:[J('Négociation du pacte',-60,'hug',1),J('Signature',-30,'hug',1)]});
    s.gm.projets=[meridien,stclair,halden,vasseur,orsini,vexin,valmont];
    /* Diligences : temps passé facturable au taux horaire. */
    const T=(desc,p,u,d,h,rate,billed)=>({id:uid(),desc,cid:p.cid,proj:p.id,u,d:dPlus(d),h,rate,bill:true,billed:!!billed,created:dPlus(d)});
    s.gm.temps=[T('Préparation de la réunion des créanciers',meridien,'cam',-1,3.5,650),T('Revue du plan d’affaires révisé',meridien,'ine',-3,5,380),T('Appels avec le pool bancaire',meridien,'cam',-4,2,650),
      T('Rapprochement des créances déclarées',halden,'mal',-1,6,220),T('Note sur la composition des classes',halden,'hug',-2,4,600),
      T('Rédaction de l’offre de reprise',stclair,'cam',-7,6.5,650),T('Audit social et contrats clés',stclair,'ine',-9,7,380),
      T('Conclusions en défense',vasseur,'ine',-6,8,380),T('Analyse du rapport d’étape de l’expert',orsini,'ine',-12,3,380)];
    (s.events=s.events||[]).push(...s.gm.projets.filter(p=>p.end&&p.st!=='done').map(p=>({id:uid(),t:'Échéance dossier · '+p.t,d:p.end,h:'18:00',cid:p.cid,gm:'proj-'+p.id})));
  }
};
