{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,10);
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dPlus=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const pd=s=>{if(!s)return null;const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const eur=n=>(Math.round((+n||0)*100)/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const eur2=n=>(+n||0).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const fday=s=>{const d=pd(s);return d?d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'—'};
const dayLabel=s=>s===dPlus(0)?'Aujourd’hui':s===dPlus(1)?'Demain':pd(s).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
const fsize=n=>n<1024?n+' o':n<1048576?Math.round(n/1024)+' Ko':(n/1048576).toFixed(1).replace('.',',')+' Mo';
const TEAM=[{id:'cam',nom:'Camille',c:'#0a64d6'},{id:'hug',nom:'Hugo',c:'#30a14e'},{id:'ine',nom:'Inès',c:'#d9622b'},{id:'mal',nom:'Malik',c:'#0f8a9d'}];
const tm=id=>TEAM.find(t=>t.id===id)||TEAM[0];
/* Fond d'avatar assombri juste assez pour que les initiales blanches restent lisibles (contraste AA ≥ 4,5:1). */
const AVBG={};function avBg(c){if(AVBG[c])return AVBG[c];const m=/^#?([0-9a-f]{6})$/i.exec(c||'');if(!m)return c;let [r,g,b]=[0,2,4].map(i=>parseInt(m[1].substr(i,2),16));
  const L=(r,g,b)=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
  for(let i=0;i<20&&1.05/(L(r,g,b)+.05)<4.6;i++){r*=.93;g*=.93;b*=.93}return AVBG[c]=`rgb(${r|0},${g|0},${b|0})`}
const av=id=>{const t=tm(id);return `<span class="av" style="background:${avBg(t.c)}" title="${esc(t.nom)}">${esc(t.nom.slice(0,2))}</span>`};
const STAGES=[['nouveau','Nouveau'],['qualifie','Qualifié'],['proposition','Proposition'],['nego','Négociation'],['gagne','Gagné'],['perdu','Perdu']];
const DST={brouillon:['Brouillon','var(--ink2)'],envoye:['Envoyé','var(--warn)'],accepte:['Accepté','var(--ok)'],refuse:['Refusé','var(--bad)'],paye:['Payée','var(--ok)'],attente:['À encaisser','var(--warn)'],emise:['Émis','var(--ok)']};
const WALLS={
  brume:['Brume','radial-gradient(120% 90% at 85% 0%,light-dark(#e6eefb,#1c2533) 0%,transparent 60%),radial-gradient(90% 80% at 0% 100%,light-dark(#f3ece6,#211c1b) 0%,transparent 55%),light-dark(#eef0f4,#121316)'],
  sable:['Sable','radial-gradient(110% 90% at 80% 10%,light-dark(#fbf3e7,#2a2219) 0%,transparent 60%),radial-gradient(90% 80% at 10% 100%,light-dark(#efe2d3,#1d1712) 0%,transparent 60%),light-dark(#f4ede4,#151210)'],
  lagune:['Lagune','radial-gradient(110% 90% at 90% 0%,light-dark(#d9f0f2,#0f2a2e) 0%,transparent 60%),radial-gradient(100% 90% at 0% 100%,light-dark(#dfe7fa,#121a2e) 0%,transparent 60%),light-dark(#e9f1f4,#0d1418)'],
  aurore:['Aurore','radial-gradient(90% 80% at 85% 5%,light-dark(#fbe3ec,#2e1a24) 0%,transparent 60%),radial-gradient(90% 80% at 10% 95%,light-dark(#e3e4fb,#1a1b33) 0%,transparent 60%),radial-gradient(60% 60% at 50% 50%,light-dark(#f1ecfb,#1d1828) 0%,transparent 70%),light-dark(#f3f0f6,#141218)'],
  graphite:['Graphite','radial-gradient(110% 90% at 80% 0%,light-dark(#e4e5e8,#26272b) 0%,transparent 60%),light-dark(#d9dade,#18191b)'],
  meta:['Méta','radial-gradient(70% 60% at 12% 8%,light-dark(#c9dcff,#1b2a6b) 0%,transparent 62%),radial-gradient(60% 55% at 92% 12%,light-dark(#f3d2ff,#3d1a5c) 0%,transparent 60%),radial-gradient(70% 60% at 80% 95%,light-dark(#ffd9e6,#4a1734) 0%,transparent 62%),radial-gradient(60% 60% at 8% 92%,light-dark(#c8f1ff,#0f3346) 0%,transparent 60%),light-dark(#eef1fb,#0d0f1c)'],
  uni:['Uni','light-dark(#f2f2f4,#161618)']};
const PCOL={jaune:'#fbf0a8',rose:'#f9d7e1',vert:'#d3efd8',bleu:'#d6e6fa',lilas:'#e5ddf8'};
const AUTOS={clientFolder:['Créer un dossier client à chaque nouveau contact','Le dossier affiche tout seul ses devis, factures, affaires et rendez-vous.'],quoteFollow:['Programmer une relance quand un devis est envoyé','Une tâche « Relancer » est créée pour dans 7 jours.'],wonOnAccept:['Passer l’affaire en Gagné quand le devis est accepté','L’affaire du client avance seule dans le pipeline.']};
const DEF_PREFS=o=>Object.assign({wall:'brume',wallImg:false,theme:'auto',accent:'',icon:'m',dock:true,widgets:['agenda','pipeline'],appPos:{},favs:[],qnote:'',autolock:15},o);

function seed(){
  const c=[['Atelier Morel','Julie Morel','julie@ateliermorel.fr','06 12 45 78 90','Lyon'],['Groupe Verlaine','Paul Ducret','p.ducret@verlaine.fr','06 22 31 40 11','Paris'],['Studio Nord','Léa Fontaine','lea@studionord.fr','07 61 02 33 48','Lille'],['Maison Caradec','Yann Caradec','yann@caradec.bzh','06 70 18 26 54','Rennes'],['Clinique du Parc','Dr Sarah Benali','direction@cliniqueduparc.fr','04 72 11 09 80','Lyon'],['Transports Rives','Marc Olivier','m.olivier@rives.fr','06 45 90 12 37','Marseille']].map(([soc,nom,mail,tel,ville])=>({id:uid(),soc,nom,mail,tel,ville}));
  const deals=[['Refonte du site',0,8400,'proposition','cam'],['Contrat de maintenance',1,14200,'nego','hug'],['Identité visuelle',2,5600,'qualifie','ine'],['Formation équipe',3,3200,'nouveau','mal'],['Logiciel de prise de rendez-vous',4,22800,'gagne','cam'],['Audit logistique',5,6900,'nouveau','hug'],['Campagne printemps',2,4100,'perdu','ine']].map(([t,ci,m,st,o])=>({id:uid(),t,cid:c[ci].id,m,st,o}));
  const tasks=[['Relancer Paul Ducret sur le devis',0,'hug',false],['Préparer la démo pour la clinique',1,'cam',false],['Envoyer la facture d’acompte',-1,'mal',false],['Appeler Léa pour le brief',2,'ine',false],['Mettre à jour les tarifs 2027',5,'cam',false],['Confirmer la date de formation',-3,'mal',true]].map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
  const events=[['Rendez-vous Atelier Morel',0,'10:00',0],['Point d’équipe hebdo',1,'09:30',null],['Démo Clinique du Parc',2,'14:00',4],['Déjeuner Groupe Verlaine',4,'12:30',1],['Atelier de cadrage Studio Nord',6,'15:00',2]].map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
  const docs=[{id:uid(),type:'devis',num:'D-2026-014',cid:c[0].id,deal:deals[0].id,date:dPlus(-6),st:'envoye',lines:[{id:uid(),d:'Maquettes et design',q:1,p:3200},{id:uid(),d:'Intégration et développement',q:12,p:400}]},
    {id:uid(),type:'facture',num:'F-2026-031',cid:c[4].id,date:dPlus(-3),st:'attente',lines:[{id:uid(),d:'Licence annuelle',q:1,p:9600},{id:uid(),d:'Paramétrage',q:3,p:650}]},
    {id:uid(),type:'facture',num:'F-2026-030',cid:c[3].id,date:dPlus(-30),st:'paye',lines:[{id:uid(),d:'Formation sur site (jour)',q:2,p:1200}]}];
  const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
  const f1=F({type:'folder',name:'Atelier Morel',cid:c[0].id});
  F({type:'note',name:'Brief Atelier Morel',text:'Site vitrine + prise de commande.\nLivraison souhaitée avant mars.',parent:f1.id});
  F({type:'folder',name:'Clinique du Parc',cid:c[4].id});
  F({type:'smart',name:'Factures à encaisser',rule:'unpaid'});
  F({type:'smart',name:'Tâches en retard',rule:'late'});
  F({type:'folder',name:'Modèles'});
  F({type:'note',name:'Idées de relance',text:'Proposer un appel de suivi 30 jours après chaque livraison.\nEnvoyer les vœux clients avant le 15 janvier.'});
  F({type:'postit',name:'Post-it',text:'Appeler Paul Ducret avant 11 h',color:'jaune'});
  F({type:'postit',name:'Post-it',text:'Tarifs 2027 à valider avec Hugo',color:'rose'});
  TEAM.slice(1).forEach(t=>F({type:'postit',name:'Post-it',owner:t.id,text:'Bienvenue '+t.nom+' ! Ce bureau est le vôtre : fond, couleurs, widgets et rangement se règlent dans Réglages.',color:'bleu'}));
  return {v:2,brand:'Votre entreprise',accent:'#0a64d6',me:'cam',c,deals,tasks,events,docs,seq:{devis:15,facture:32},desk,
    prefs:{cam:DEF_PREFS({widgets:['agenda','next','goal','pipeline'],favs:[c[0].id,c[1].id,c[4].id]}),hug:DEF_PREFS({wall:'lagune',widgets:['agenda','tasks']}),ine:DEF_PREFS({wall:'aurore',accent:'#bf5af2',widgets:['clock','agenda']}),mal:DEF_PREFS({wall:'graphite',theme:'dark',widgets:['agenda','invoices']})},
    goal:30000,sync:{google:null,outlook:null},auto:{clientFolder:true,quoteFollow:true,wonOnAccept:true}};
}
/* Déclinaison client : un fichier de préréglage (window.ADAT_PRESET) change la charte, l'équipe et les données de départ sans toucher au socle. */
const PRE=window.ADAT_PRESET||null;
if(PRE){if(PRE.team)PRE.team.forEach((t,i)=>{if(TEAM[i])Object.assign(TEAM[i],t)});if(PRE.walls)Object.assign(WALLS,PRE.walls);if(PRE.title)document.title=PRE.title}
/* Réglages imposés par la marque (PRE.fixed : {theme, wall, accent}) : retirés des Réglages et appliqués à tous. */
const FX=(PRE&&PRE.fixed)||{};
const KEY=PRE?PRE.key:'crmos-master-v2',CKEY=PRE?PRE.key+'-chat':'crmos-master-chat-v3';
let S,FRESH=false;try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!S||S.v!==2){S=seed();FRESH=true;if(PRE&&PRE.seed)S=PRE.seed(S,{uid,dPlus,DEF_PREFS,TEAM})||S}
if(S.goal==null)S.goal=30000;if(!S.sync)S.sync={google:null,outlook:null};
let CHAT;try{CHAT=JSON.parse(localStorage.getItem(CKEY))}catch(e){}
if((!CHAT||Array.isArray(CHAT))&&PRE&&PRE.chat)CHAT=PRE.chat;
if(!CHAT||Array.isArray(CHAT))CHAT={grp:{u:1,m:[{w:'hug',t:'Le Groupe Verlaine veut revoir le volume horaire avant de signer.'},{w:'cam',t:'Ok, je regarde le devis cet après-midi.'},{w:'ine',t:'Studio Nord a validé le brief, je lance les pistes.'}]},'cam-hug':{u:1,m:[{w:'hug',t:'Tu as deux minutes pour le dossier Verlaine ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Les maquettes Studio Nord sont dans le dossier partagé.'},{w:'cam',t:'Merci, je regarde ce soir.'}]}};
let tt;function toast(m){if(/^Automatisation/.test(m)&&S&&S.notifs&&!/^Automatisation : (tâche|notification|message|affaire déplacée)/.test(m)){S.notifs.push({id:uid(),u:S.me,t:'Automatisation',s:m.replace(/^Automatisation : /,''),at:new Date().toISOString(),read:false});save()}let t=$('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=m;clearTimeout(tt);tt=setTimeout(()=>t.remove(),2600)}
let CLOUD=null;/* rempli plus bas si l'instance est reliée au cloud ADAT */
const saveLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));localStorage.setItem(CKEY,JSON.stringify(CHAT))}catch(e){}};
const save=()=>{saveLocal();if(CLOUD)CLOUD.dirty()};
const PKEY=PRE?PRE.key+'-pins':'crmos-master-pins';let PINS;try{PINS=JSON.parse(localStorage.getItem(PKEY))}catch(e){}
/* Codes PIN de démonstration : seulement dans les démos sans cloud. Une vraie instance (préréglage cloud ou demo:false)
   n'a aucun code par défaut : chaque membre choisit le sien au premier déverrouillage. */
const DEMO=!(PRE&&(PRE.cloud||PRE.demo===false)),DEMO_PINS={cam:'1111',hug:'2222',ine:'3333',mal:'4444'};
if(!PINS||typeof PINS!=='object')PINS=DEMO?{...DEMO_PINS}:{};
if(!DEMO)for(const k in PINS)if(PINS[k]===DEMO_PINS[k])delete PINS[k];
const savePins=()=>{try{localStorage.setItem(PKEY,JSON.stringify(PINS))}catch(e){}};
const UI={locked:true,lockUser:null,pin:'',lerr:'',last:Date.now(),wins:[],z:10,sel:null,menu:null,q:'',pal:null,clist:false,open:[],dealForm:false,cForm:false,evForm:false,calM:0,calD:dPlus(0),setTab:'bureau',pick:null,showW:false,desk:0,nc:false};
const pref=()=>S.prefs[S.me]||(S.prefs[S.me]=DEF_PREFS());
const mine=()=>S.desk.filter(d=>d.owner===S.me);
const onDesk=()=>mine().filter(d=>(d.ds||0)===(UI.desk||0));

