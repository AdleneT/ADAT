/* ----- Cabinets d'avocats : délais de procédure, conflits d'intérêts, bordereaux de pièces, widgets du cabinet ----- */
/* Calcul des délais selon les art. 640 à 642 du code de procédure civile : le jour de l'acte ne compte pas, un délai en mois
   expire le jour du dernier mois qui porte le même quantième (ou le dernier jour du mois), et un délai qui expire un samedi,
   un dimanche ou un jour férié est prorogé au premier jour ouvrable suivant. Calcul indicatif : l'avocat reste seul juge. */
const AV_DELAIS=[
  ['appel','Appel (matière contentieuse)','signification du jugement',{m:1},'art. 538 CPC'],
  ['appelpc','Appel en procédure collective','notification du jugement',{d:10},'art. R. 661-3 C. com.'],
  ['cass','Pourvoi en cassation','signification de la décision',{m:2},'art. 612 CPC'],
  ['conclapp','Conclusions de l’appelant','déclaration d’appel',{m:3},'art. 908 CPC'],
  ['conclint','Conclusions de l’intimé','notification des conclusions de l’appelant',{m:3},'art. 909 CPC'],
  ['creances','Déclaration des créances','publication du jugement d’ouverture au BODACC',{m:2},'art. R. 622-24 C. com.'],
  ['revend','Action en revendication','publication du jugement d’ouverture au BODACC',{m:3},'art. L. 624-9 C. com.'],
  ['forclusion','Relevé de forclusion','publication du jugement d’ouverture au BODACC',{m:6},'art. L. 622-26 C. com.'],
  ['ip','Opposition à injonction de payer','signification de l’ordonnance',{m:1},'art. 1416 CPC'],
  ['concil','Fin de la conciliation','ouverture de la conciliation',{m:4,duree:1},'art. L. 611-6 C. com., prorogeable d’un mois'],
  ['sa','Fin de la sauvegarde accélérée','jugement d’ouverture',{m:2,duree:1},'art. L. 628-8 C. com., prorogeable de deux mois'],
  ['libre','Délai en jours','point de départ',{d:0},'']];
const avDef=k=>AV_DELAIS.find(x=>x[0]===k)||AV_DELAIS[AV_DELAIS.length-1];
const AV_FERIES={};
function avFeries(y){if(AV_FERIES[y])return AV_FERIES[y];const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;
  const P=new Date(y,mo-1,da),pl=n=>{const x=new Date(P);x.setDate(x.getDate()+n);return ymd(x)};
  return AV_FERIES[y]=new Set([`${y}-01-01`,pl(1),`${y}-05-01`,`${y}-05-08`,pl(39),pl(50),`${y}-07-14`,`${y}-08-15`,`${y}-11-01`,`${y}-11-11`,`${y}-12-25`])}
const avOuvrable=d=>d.getDay()!==0&&d.getDay()!==6&&!avFeries(d.getFullYear()).has(ymd(d));
function avEcheance(type,dep,n){const D=avDef(type),r=D[3];const x=pd(dep);if(!x)return {due:'',pro:false};
  if(r.m){const day=x.getDate();x.setDate(1);x.setMonth(x.getMonth()+r.m);const last=new Date(x.getFullYear(),x.getMonth()+1,0).getDate();x.setDate(Math.min(day,last))}
  else x.setDate(x.getDate()+(type==='libre'?(+n||0):r.d));
  let pro=false;if(!r.duree)while(!avOuvrable(x)){x.setDate(x.getDate()+1);pro=true}
  return {due:ymd(x),pro}}
const avJ=d=>{const n=Math.round((pd(d)-pd(dPlus(0)))/864e5);return n<0?'Dépassé de '+(-n)+' j':n===0?'Aujourd’hui':n===1?'Demain':'J – '+n};
const avProj=id=>(S.gm.projets||[]).find(p=>p.id===id);
function avDelaiSync(r,s){const e=avEcheance(r.type,r.dep,r.n);r.due=e.due;r.pro=e.pro;const D=avDef(r.type),p=(s.gm.projets||[]).find(x=>x.id===r.proj);
  r.t=D[1]+(p?' · '+p.t:'');toEvent(s,'delai-'+r.id,r.st==='fait'?'':'Délai · '+r.t,r.st==='fait'?'':r.due,'09:00',p?p.cid:'')}
gmReg('delais',{t:'Délais de procédure',c:'#8a6d45',cat:'metier',for:'Avocats, juristes, mandataires',d:'Échéancier des délais calculés selon le code de procédure civile : délais en mois, jours fériés, prorogation au premier jour ouvrable. Chaque échéance part dans l’agenda.',
  icon:'<path d="M6.5 3h11M6.5 21h11M7.5 3c0 4.5 4.5 5.5 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 5.5-4.5 9s4.5 4.5 4.5 9"/><path d="M9.5 18.5h5"/>',size:[1000,680],title:'t',newL:'Nouveau délai',empty:'Aucun délai suivi.',
  st:{avenir:['À tenir','var(--accent)'],fait:['Accompli','var(--ok)']},
  fields:[{id:'type',l:'Délai',type:'select',w:2,opts:AV_DELAIS.map(x=>[x[0],x[1]]),def:'appel'},{id:'proj',l:'Dossier',type:'ref',mod:'projets'},{id:'dep',l:'Point de départ',type:'date',def:()=>dPlus(0)},{id:'n',l:'Nombre de jours (délai en jours)',type:'number',def:15},{id:'u',l:'Responsable',type:'team',def:()=>S.me},{id:'st',l:'Statut',type:'select',opts:[['avenir','À tenir'],['fait','Accompli']],def:'avenir'},{id:'note',l:'Note',type:'textarea',w:3,def:''},{id:'t',l:'Intitulé',type:'text',hide:1,def:''}],
  sort:(a,b)=>String(a.due||'9').localeCompare(String(b.due||'9')),
  summary(L){const o=L.filter(r=>r.st!=='fait'),t=dPlus(0),late=o.filter(r=>r.due&&r.due<t),wk=o.filter(r=>r.due&&r.due>=t&&r.due<=dPlus(7));
    return kpi('Délais à tenir',o.length,late.length?late.length+' dépassé'+(late.length>1?'s':''):'Aucun dépassé')+kpi('Sous 7 jours',wk.length,wk.slice(0,2).map(r=>avDef(r.type)[1]).join(', ')||'Rien d’urgent')+kpi('Prochaine échéance',o[0]&&o[0].due?fday(o[0].due):'—',o[0]?avJ(o[0].due):'')},
  custom(list,sel){if(!list.length)return null;const t=dPlus(0);const G=[['Dépassés',r=>r.st!=='fait'&&r.due<t],['Cette semaine',r=>r.st!=='fait'&&r.due>=t&&r.due<=dPlus(7)],['Ce mois-ci',r=>r.st!=='fait'&&r.due>dPlus(7)&&r.due<=dPlus(31)],['Plus tard',r=>r.st!=='fait'&&r.due>dPlus(31)],['Accomplis',r=>r.st==='fait']];
    return `<div class="avech">${G.map(([h,f])=>{const l=list.filter(f);return l.length?`<section><h5>${h}<small>${l.length}</small></h5>${l.map(r=>{const D=avDef(r.type),p=avProj(r.proj),n=Math.round((pd(r.due)-pd(t))/864e5);
      return `<div class="avd${sel&&sel.id===r.id?' on':''}${r.st==='fait'?' ok':n<0?' late':n<=7?' soon':''}" data-cmd="gm-sel" data-id="delais|${r.id}"><div class="avdj"><b>${pd(r.due).getDate()}</b><span>${pd(r.due).toLocaleDateString('fr-FR',{month:'short'})}</span></div><div><b>${esc(D[1])}</b><small>${esc(p?p.t:'Sans dossier')} · à compter de la ${esc(D[2])}${D[4]?' · '+esc(D[4]):''}${r.pro?' · prorogé (jour non ouvrable)':''}</small></div><span class="avc">${r.st==='fait'?'Accompli':avJ(r.due)}</span>${r.u?av(r.u):''}</div>`}).join('')}</section>`:''}).join('')}</div>`},
  detail(r){const D=avDef(r.type);return `<div class="avcalc"><div><small>Échéance calculée</small><b>${r.due?fdate(r.due):'—'}</b><span>${r.due?avJ(r.due):''}</span></div><p class="hint">${D[3].m?D[3].m+' mois':(r.type==='libre'?(+r.n||0):D[3].d)+' jours'} à compter de la ${esc(D[2])}${D[4]?' ('+esc(D[4])+')':''}. ${D[3].duree?'Durée de procédure : pas de prorogation au jour ouvrable.':'Le jour de l’acte ne compte pas ; un samedi, un dimanche ou un jour férié reporte l’échéance au premier jour ouvrable suivant (art. 642 CPC).'}${r.pro?' <b>Échéance prorogée.</b>':''} Calcul indicatif, à vérifier selon les circonstances du dossier.</p></div>`},
  onNew(r,s){avDelaiSync(r,s)},onSet(r,f,old,s){avDelaiSync(r,s);if(f==='st'&&r.st==='fait')return 'Délai accompli : retiré de l’agenda.'},onDel(id,s){s.events=s.events.filter(e=>e.gm!=='delai-'+id)}});

/* Conflits d'intérêts : un nom est cherché parmi les clients, les contacts et les parties adverses de tous les dossiers. */
const avNorm=v=>String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function avConflits(q){const n=avNorm(q);if(n.length<3)return [];const hit=v=>{const x=avNorm(v);return x&&(x.includes(n)||n.includes(x)&&x.length>3)};const R=[];
  S.c.forEach(c=>{if(hit(c.soc)||hit(c.nom))R.push({lvl:'att',who:c.soc,rel:'Déjà client du cabinet'+(c.nom?' ('+c.nom+')':'')})});
  (S.gm.projets||[]).forEach(p=>String(p.adv||'').split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean).forEach(a=>{if(hit(a))R.push({lvl:'bad',who:a,rel:'Partie adverse dans le dossier « '+p.t+' »'})}));
  return R}
gmReg('conflits',{t:'Conflits d’intérêts',c:'#3d5a80',cat:'metier',for:'Avocats, conseils, experts',d:'Vérification avant chaque nouveau mandat : le nom est comparé aux clients, contacts et parties adverses de tous les dossiers. Chaque vérification est tracée.',
  icon:'<path d="M12 3v18M7 21h10M4 7h16"/><path d="M6.5 7 3.5 14a3 3 0 0 0 6 0zM17.5 7l-3 7a3 3 0 0 0 6 0z"/>',size:[900,640],title:'t',newL:'Nouvelle vérification',empty:'Aucune vérification pour l’instant.',cols:['t','d','u','st'],
  st:{libre:['Aucun conflit','var(--ok)'],att:['À examiner','var(--warn)'],bad:['Conflit','var(--bad)']},
  fields:[{id:'t',l:'Personne ou société vérifiée',type:'text',w:2,def:''},{id:'d',l:'Date',type:'date',def:()=>dPlus(0)},{id:'u',l:'Vérifié par',type:'team',def:()=>S.me},{id:'st',l:'Résultat',type:'select',opts:[['libre','Aucun conflit'],['att','À examiner'],['bad','Conflit']],def:'libre'},{id:'note',l:'Décision',type:'textarea',w:3,def:''}],
  top(){const q=UI.avQ||'',R=q?avConflits(q):null;return `<form class="avck" data-avf="conflit"><input class="in" name="q" value="${esc(q)}" placeholder="Nom d’une société, d’un dirigeant, d’une partie adverse…" aria-label="Nom à vérifier" required minlength="3"><button class="btn p">Vérifier</button></form>
    ${R?`<div class="avres ${R.some(x=>x.lvl==='bad')?'bad':R.length?'att':'ok'}"><b>${R.some(x=>x.lvl==='bad')?'Conflit possible':R.length?'Correspondances à examiner':'Aucun conflit trouvé'}</b><span>« ${esc(q)} » comparé à ${S.c.length} contacts et aux parties adverses de ${(S.gm.projets||[]).length} dossiers.</span>${R.map(x=>`<div class="row"><span>${esc(x.who)}</span><small>${esc(x.rel)}</small></div>`).join('')}<button class="btn sm" type="button" data-avc="conf-save">Tracer cette vérification</button></div>`:''}`}});

/* Bordereau de pièces : pièces numérotées par dossier, prêtes à communiquer. */
gmReg('pieces',{t:'Bordereaux de pièces',c:'#6b7a8f',cat:'metier',for:'Avocats, juristes',d:'Pièces numérotées par dossier et bordereau de communication prêt à imprimer.',
  icon:'<path d="M8 3h8l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M15 3v5h5M9.5 13h7M9.5 17h5"/><path d="M4 7v12a3 3 0 0 0 3 3"/>',size:[980,660],title:'t',newL:'Nouveau bordereau',empty:'Aucun bordereau.',cols:['t','proj','dest','st'],
  st:{prep:['En préparation','var(--warn)'],comm:['Communiqué','var(--ok)']},
  fields:[{id:'t',l:'Intitulé',type:'text',w:2,def:'Bordereau de communication de pièces'},{id:'proj',l:'Dossier',type:'ref',mod:'projets'},{id:'dest',l:'Communiqué à',type:'text',def:'',ph:'Ex. Me Durand, avocat adverse'},{id:'st',l:'Statut',type:'select',opts:[['prep','En préparation'],['comm','Communiqué']],def:'prep'},{id:'d',l:'Date de communication',type:'date',def:''}],
  detail(r){const L=r.items||[];return `<h4>Pièces <span class="mute" style="font-weight:400">${L.length}</span></h4><div class="lst avpc">${L.map((x,i)=>`<div class="row"><span><b class="avn">${i+1}</b>${esc(x.t)}${x.d?` <small>· ${fday(x.d)}</small>`:''}</span><button class="ib" data-avc="pc-del" data-id="${r.id}|${i}" aria-label="Retirer la pièce">✕</button></div>`).join('')||'<div class="hint">Aucune pièce.</div>'}</div>
    <form class="form" data-avf="piece" data-id="${r.id}" style="margin-top:6px"><label class="f" style="grid-column:span 3">Pièce n° ${L.length+1}<input class="in" name="t" required placeholder="Ex. Extrait Kbis de la société"></label><label class="f">Date<input class="in" type="date" name="d"></label><div style="display:flex;align-items:end"><button class="btn">Ajouter</button></div></form>`},
  actions:[{id:'print',l:'Imprimer le bordereau',p:true,show:r=>(r.items||[]).length,run:r=>avBordereau(r)}]});
function avBordereau(r){const p=avProj(r.proj),c=p&&cOf(p.cid),co=S.co||{};const h=`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>${esc(r.t)}</title><style>body{font:15px/1.55 Georgia,'Times New Roman',serif;color:#14171f;max-width:720px;margin:56px auto;padding:0 32px}h1{font:600 13px/1 system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;margin:0 0 4px}.m{color:#666;font-size:12.5px;font-family:system-ui,sans-serif}h2{font-size:22px;font-weight:400;margin:40px 0 6px}hr{border:0;border-top:1px solid #c9b58f;margin:18px 0}ol{padding-left:0;list-style:none;counter-reset:p}li{counter-increment:p;display:flex;gap:16px;padding:9px 0;border-bottom:1px solid #eee}li:before{content:"Pièce n° " counter(p);min-width:92px;font-family:system-ui,sans-serif;font-size:12.5px;color:#8a6d45;padding-top:2px}li small{margin-left:auto;color:#888;font-family:system-ui,sans-serif}@media print{body{margin:0 auto}}</style>
<h1>${esc(S.brand)}</h1><div class="m">${esc([co.forme,co.adr,(co.cp||'')+' '+(co.ville||'')].filter(Boolean).join(' · '))}</div><h2>${esc(r.t)}</h2><div class="m">${p?'Dossier : '+esc(p.t):''}${c?' · Client : '+esc(c.soc):''}${r.dest?'<br>Communiqué à : '+esc(r.dest):''}${r.d?' · le '+esc(fdate(r.d)):''}</div><hr><ol>${(r.items||[]).map(x=>`<li><span>${esc(x.t)}</span>${x.d?`<small>${esc(fdate(x.d))}</small>`:''}</li>`).join('')}</ol></html>`;
  const u=URL.createObjectURL(new Blob([h],{type:'text/html'}));const w=window.open(u,'_blank');if(!w)toast('Autorisez les fenêtres pour imprimer le bordereau.');setTimeout(()=>URL.revokeObjectURL(u),60000)}

/* Parties adverses sur les dossiers d'un cabinet (préréglage metier:'avocats'). */
if(PRE&&PRE.metier==='avocats'&&GMOD.projets&&!GMOD.projets.fields.some(f=>f.id==='adv'))GMOD.projets.fields.splice(3,0,{id:'adv',l:'Parties adverses (séparées par des virgules)',type:'text',w:2,def:''});

document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('[data-avf]');if(!f)return;e.preventDefault();e.stopImmediatePropagation();const v=Object.fromEntries(new FormData(f));
  if(f.dataset.avf==='conflit'){UI.avQ=String(v.q||'').trim();return render()}
  if(f.dataset.avf==='piece'){const id=f.dataset.id;return commit('Ajouter une pièce',s=>{const r=s.gm.pieces.find(x=>x.id===id);if(r)(r.items=r.items||[]).push({t:String(v.t).trim(),d:v.d||''})})}},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-avc]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();const c=b.dataset.avc,[id,i]=String(b.dataset.id||'').split('|');
  if(c==='pc-del')return commit('Retirer une pièce',s=>{const r=s.gm.pieces.find(x=>x.id===id);if(r)r.items.splice(+i,1)});
  if(c==='conf-save'){const q=UI.avQ,R=avConflits(q);const st=R.some(x=>x.lvl==='bad')?'bad':R.length?'att':'libre';commit('Tracer une vérification de conflit',s=>{(s.gm.conflits=s.gm.conflits||[]).push({id:uid(),t:q,d:dPlus(0),u:S.me,st,note:R.map(x=>x.who+' : '+x.rel).join('\n'),created:dPlus(0)})});UI.avQ='';return toast('Vérification tracée : '+GMOD.conflits.st[st][0]+'.')}},true);

/* Widgets du cabinet. */
Object.assign(WIDGETS,{
  delais:{t:'Délais à tenir',h(){const L=(S.gm.delais||[]).filter(r=>r.st!=='fait'&&r.due).sort((a,b)=>a.due.localeCompare(b.due)).slice(0,5);if(!S.mods||!S.mods.delais)return `<header><h3>Délais à tenir</h3></header><div class="mute">Installez l’appli Délais de procédure depuis l’App Store.</div>`;
    return `<header><h3>${esc(WIDGETS.delais.t)}</h3><button class="ib" data-open="delais">Ouvrir</button></header>${L.map(r=>{const n=Math.round((pd(r.due)-pd(dPlus(0)))/864e5),p=avProj(r.proj);return `<div class="wav${n<0?' late':n<=7?' soon':''}" data-open="delais"><b>${esc(avDef(r.type)[1])}</b><span>${avJ(r.due)}</span><small>${esc(p?p.t:'')} · ${fday(r.due)}</small></div>`}).join('')||'<div class="mute">Aucun délai en cours.</div>'}`}},
  audiences:{t:'Audiences et réunions',h(){const L=S.events.filter(e=>e.d>=dPlus(0)&&/audience|plaidoirie|comité|réunion des créanciers/i.test(e.t)).sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h)).slice(0,4);
    return `<header><h3>${esc(WIDGETS.audiences.t)}</h3></header>${L.map(e=>`<div class="wau"><div class="avdj"><b>${pd(e.d).getDate()}</b><span>${pd(e.d).toLocaleDateString('fr-FR',{month:'short'})}</span></div><div><b>${esc(e.t.split(' · ')[0])}</b><small>${esc(e.t.split(' · ').slice(1).join(' · '))}${e.h?' · '+esc(e.h.replace(':',' h ')):''}</small></div></div>`).join('')||'<div class="mute">Aucune audience prévue.</div>'}`}},
  monTemps:{t:'Mon temps',h(){const T=(S.gm.temps||[]).filter(t=>t.u===S.me);const day=T.filter(t=>t.d===dPlus(0)).reduce((s,t)=>s+(+t.h||0),0);const wk=T.filter(t=>t.d>=dPlus(-6)).reduce((s,t)=>s+(+t.h||0),0);const val=T.filter(t=>t.d>=dPlus(-6)&&t.bill).reduce((s,t)=>s+(+t.h||0)*(+t.rate||0),0);const g=7;
    return `<header><h3>Mon temps</h3><button class="ib" data-open="temps">Saisir</button></header><div class="wmt"><div><small>Aujourd’hui</small><b>${String(day).replace('.',',')} h</b><div class="bar2"><i style="width:${Math.min(100,day/g*100)}%"></i></div></div><div><small>7 derniers jours</small><b>${String(wk).replace('.',',')} h</b><span>${eur(val)} facturables</span></div></div>`}}});
/* Délais importés ou préremplis sans échéance : calculée au démarrage. */
if(S.gm&&(S.gm.delais||[]).some(r=>!r.due)){S.gm.delais.forEach(r=>{if(!r.due)avDelaiSync(r,S)});save()}
