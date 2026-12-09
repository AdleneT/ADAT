/* ----- Personnalisation sans code : objets sur mesure, pipelines, rôles, champs de tâches, rapports ----- */
if(!S.cf.tasks)S.cf.tasks=[];
const NC_TYPES={text:'Texte',textarea:'Texte long',number:'Nombre',money:'Montant (€)',date:'Date',select:'Liste',check:'Case à cocher',client:'Contact',team:'Membre de l’équipe'};
const ncSlug=t=>String(t).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,18)||'x';
/* Les formulaires de ce module sont traités ici, avant le gestionnaire général. */
const NC_FORMS={};
document.addEventListener('submit',e=>{const f=e.target,h=f.dataset&&NC_FORMS[f.dataset.form];if(!h)return;e.preventDefault();e.stopImmediatePropagation();
  if(!can('settings')&&f.dataset.form!=='rep')return toast('Réservé aux administrateurs.');h(Object.fromEntries(new FormData(f)),f)},true);
const NC_CMDS={};
document.addEventListener('click',e=>{const b=e.target.closest('[data-nc]');if(!b)return;const [c,...a]=b.dataset.nc.split('|');if(NC_CMDS[c]){e.preventDefault();e.stopImmediatePropagation();NC_CMDS[c](...a)}},true);

/* 1. Objets sur mesure : l'admin du client crée un objet (Véhicules, Biens, Chantiers…) et ses champs.
   Chaque objet devient une appli (liste, recherche, fiche) grâce au moteur commun des modules, et apparaît dans Tableaux et Rapports. */
const OBJ_ICON='<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>';
const OBJ_COLORS=['#0a84ff','#5e5ce6','#bf5af2','#ff375f','#ff9f0a','#30a14e','#64d2ff','#8e8e93'];
function objReg(o){const k='o_'+o.k;const fields=o.fields.map(f=>({id:f.id,l:f.l,type:f.type,opts:f.type==='select'?f.opts:undefined,empty:f.type==='select'?true:undefined,w:f.type==='textarea'?2:undefined}));
  gmReg(k,{t:o.t,c:o.c,d:'Objet créé par votre administrateur.',for:'Sur mesure',cat:'perso',icon:OBJ_ICON,fields,title:fields[0]?fields[0].id:'nom',cols:fields.filter(f=>f.type!=='textarea').slice(0,5).map(f=>f.id),newL:'Nouveau · '+o.t,empty:'Aucun élément. Cliquez sur « Nouveau » pour commencer.'});
  S.mods[k]=true}
function objsLoad(){(S.objs=S.objs||[]).forEach(objReg)}
objsLoad();
function objSettings(){const L=S.objs||[];return `<p class="hint" style="margin-top:0">Créez les objets propres au métier du client, sans code : véhicules, biens, chantiers, contrats… Chaque objet devient une appli sur le bureau, avec sa liste, sa recherche et sa fiche, et se retrouve dans Tableaux et Rapports.</p>
  ${L.map(o=>`<section class="ncobj"><h4>${appIc('o_'+o.k,o.c)}<span>${esc(o.t)}</span><small>${gmL('o_'+o.k).length} élément${gmL('o_'+o.k).length>1?'s':''}</small><span class="sp"></span>
    <button class="btn sm" type="button" data-cmd="app:o_${esc(o.k)}">Ouvrir</button><button class="btn sm d" type="button" data-nc="objdel|${esc(o.k)}">${UI.ncDel==='o'+o.k?'Confirmer la suppression':'Supprimer l’objet'}</button></h4>
    <div class="lst">${o.fields.map((f,i)=>`<div class="row"><span><b>${esc(f.l)}</b> <small>· ${esc(NC_TYPES[f.type]||f.type)}${f.type==='select'?' : '+esc((f.opts||[]).join(', ')):''}${i===0?' · titre':''}</small></span>${o.fields.length>1?`<button class="btn sm d" type="button" data-nc="objfdel|${esc(o.k)}|${esc(f.id)}">Retirer</button>`:''}</div>`).join('')}</div>
    <form class="form" data-form="obj-field" data-k="${esc(o.k)}"><label class="f">Nouveau champ<input class="in" name="l" required placeholder="Ex. Immatriculation"></label><label class="f">Type<select class="in" name="type">${opt(Object.entries(NC_TYPES),'text')}</select></label><label class="f">Choix (pour une liste)<input class="in" name="opts" placeholder="Séparés par des virgules"></label><div style="display:flex;align-items:end"><button class="btn">Ajouter le champ</button></div></form></section>`).join('')||'<div class="hint">Aucun objet sur mesure pour l’instant.</div>'}
  <h4>Nouvel objet</h4><form class="form" data-form="obj-new"><label class="f">Nom (au pluriel)<input class="in" name="t" required placeholder="Ex. Véhicules"></label><label class="f">Premier champ (titre)<input class="in" name="f1" required placeholder="Ex. Modèle"></label><label class="f">Couleur<input class="in" type="color" name="c" value="${OBJ_COLORS[(S.objs||[]).length%OBJ_COLORS.length]}" style="padding:3px;height:34px"></label><div style="display:flex;align-items:end"><button class="btn p">Créer l’objet</button></div></form>`}
NC_FORMS['obj-new']=v=>{const t=v.t.trim();if(!t)return;let k=ncSlug(t);while((S.objs||[]).some(o=>o.k===k)||GMOD['o_'+k])k+='2';
  const o={k,t,c:v.c||OBJ_COLORS[0],fields:[{id:'nom',l:v.f1.trim()||'Nom',type:'text'}]};commit('Créer l’objet « '+t+' »',s=>{(s.objs=s.objs||[]).push(o);s.gm=s.gm||{};s.gm['o_'+k]=[]});objReg(o);render();toast('Objet « '+t+' » créé : il est sur le bureau.')};
NC_FORMS['obj-field']=(v,f)=>{const o=(S.objs||[]).find(x=>x.k===f.dataset.k);if(!o||!v.l.trim())return;let id=ncSlug(v.l);while(o.fields.some(x=>x.id===id))id+='2';
  const fd={id,l:v.l.trim(),type:v.type};if(v.type==='select'){fd.opts=String(v.opts||'').split(',').map(x=>x.trim()).filter(Boolean);if(!fd.opts.length)return toast('Indiquez les choix de la liste, séparés par des virgules.')}
  commit('Ajouter le champ « '+fd.l+' »',()=>o.fields.push(fd));objReg(o);render()};
NC_CMDS.objfdel=(k,id)=>{const o=(S.objs||[]).find(x=>x.k===k);if(!o||o.fields.length<2)return;commit('Retirer un champ',()=>{o.fields=o.fields.filter(f=>f.id!==id)});objReg(o);render()};
NC_CMDS.objdel=k=>{if(UI.ncDel!=='o'+k){UI.ncDel='o'+k;return render()}UI.ncDel=null;const key='o_'+k;
  commit('Supprimer un objet',s=>{s.objs=s.objs.filter(o=>o.k!==k);if(s.gm)delete s.gm[key];delete s.mods[key]});delete GMOD[key];delete MODS[key];UI.wins=UI.wins.filter(w=>w.app!==key);render()};

/* 2. Plusieurs pipelines : chaque pipeline a ses étapes ; Gagné et Perdu sont communs à tous (statistiques et automatisations). */
if(!S.pipes)S.pipes=[{id:'main',t:'Ventes',st:STAGES.map(x=>x[0])}];
const STAGE_BASE=new Set(STAGES.map(x=>x[0]));
function pipesLoad(){(S.pipes||[]).forEach(p=>(p.lab||[]).forEach(([k,l])=>{if(!STAGES.some(x=>x[0]===k))STAGES.splice(STAGES.length-2,0,[k,l])}))}
pipesLoad();
const stagesOf=pid=>{const p=(S.pipes||[]).find(x=>x.id===(pid||'main'))||S.pipes[0];return p.st.map(k=>STAGES.find(x=>x[0]===k)||[k,k])};
function pipeTabs(){if((S.pipes||[]).length<2)return '';const cur=UI.pipe||'main';return `<div class="gseg pseg" role="tablist" aria-label="Pipeline">${S.pipes.map(p=>`<button type="button" role="tab" aria-selected="${p.id===cur}" data-nc="pipe|${esc(p.id)}">${esc(p.t)} <small>${S.deals.filter(d=>(d.pipe||'main')===p.id&&d.st!=='gagne'&&d.st!=='perdu').length}</small></button>`).join('')}</div>`}
NC_CMDS.pipe=id=>{UI.pipe=id;render()};
function pipeSettings(){return `<p class="hint" style="margin-top:0">Un pipeline par activité : ventes, recrutement, partenariats, location… Chacun a ses étapes. « Gagné » et « Perdu » terminent chaque pipeline pour que les chiffres restent comparables.</p>
  <div class="lst">${S.pipes.map(p=>`<div class="row"><span><b>${esc(p.t)}</b> <small>· ${stagesOf(p.id).map(x=>esc(x[1])).join(' → ')} · ${S.deals.filter(d=>(d.pipe||'main')===p.id).length} affaire(s)</small></span>${p.id==='main'?'<small>Principal</small>':`<button class="btn sm d" type="button" data-nc="pipedel|${esc(p.id)}">${UI.ncDel==='p'+p.id?'Confirmer':'Supprimer'}</button>`}</div>`).join('')}</div>
  <h4>Nouveau pipeline</h4><form class="form" data-form="pipe-new"><label class="f">Nom<input class="in" name="t" required placeholder="Ex. Recrutement"></label><label class="f" style="grid-column:span 2">Étapes, dans l’ordre<input class="in" name="st" required placeholder="Ex. Candidature, Entretien, Offre"></label><div style="display:flex;align-items:end"><button class="btn p">Créer le pipeline</button></div></form>
  <p class="hint">Supprimer un pipeline ramène ses affaires dans « ${esc(S.pipes[0].t)} », à la première étape.</p>`}
NC_FORMS['pipe-new']=v=>{const t=v.t.trim(),names=String(v.st||'').split(',').map(x=>x.trim()).filter(Boolean);if(!t||!names.length)return toast('Donnez un nom et au moins une étape.');
  let id=ncSlug(t);while(S.pipes.some(p=>p.id===id))id+='2';const lab=names.map((n,i)=>[id+'_'+(i+1),n]);
  commit('Créer le pipeline « '+t+' »',s=>{s.pipes.push({id,t,st:[...lab.map(x=>x[0]),'gagne','perdu'],lab})});pipesLoad();UI.pipe=id;render();toast('Pipeline « '+t+' » créé.')};
NC_CMDS.pipedel=id=>{if(UI.ncDel!=='p'+id){UI.ncDel='p'+id;return render()}UI.ncDel=null;const first=stagesOf('main')[0][0];
  commit('Supprimer un pipeline',s=>{s.pipes=s.pipes.filter(p=>p.id!==id);s.deals.forEach(d=>{if(d.pipe===id){d.pipe='main';if(!STAGE_BASE.has(d.st))d.st=first}})});if(UI.pipe===id)UI.pipe='main';render()};

/* 3. Rôles sur mesure : en plus des 4 rôles de base, l'admin crée les siens (droits copiés d'un rôle existant, puis ajustés). */
const ROLE_BASE=new Set(Object.keys(ROLE_N));
function rolesLoad(){Object.entries(S.roleN||{}).forEach(([k,l])=>{ROLE_N[k]=l})}
rolesLoad();
const _teamSettings=teamSettings;
teamSettings=function(){return _teamSettings()+`<h4>Rôles sur mesure</h4><div class="lst">${Object.keys(S.roleN||{}).map(k=>`<div class="row"><span><b>${esc(ROLE_N[k])}</b> <small>· ${TEAM.filter(t=>roleOf(t.id)===k).map(t=>esc(t.nom)).join(', ')||'aucun membre'}</small></span><button class="btn sm d" type="button" data-nc="roledel|${esc(k)}">Supprimer</button></div>`).join('')||'<div class="hint">Aucun rôle sur mesure.</div>'}</div>
  <form class="form" data-form="role-new"><label class="f">Nom du rôle<input class="in" name="l" required placeholder="Ex. Comptable"></label><label class="f">Partir des droits de<select class="in" name="from">${opt(Object.entries(ROLE_N),'lecture')}</select></label><div style="display:flex;align-items:end"><button class="btn p">Créer le rôle</button></div></form>`};
NC_FORMS['role-new']=v=>{const l=v.l.trim();if(!l)return;let k='r_'+ncSlug(l);while(ROLE_N[k])k+='2';
  commit('Créer le rôle « '+l+' »',s=>{(s.roleN=s.roleN||{})[k]=l;s.roleDefs[k]=Object.assign({},s.roleDefs[v.from]||s.roleDefs.lecture,{})});ROLE_N[k]=l;render()};
NC_CMDS.roledel=k=>{if(ROLE_BASE.has(k))return;commit('Supprimer un rôle',s=>{delete s.roleN[k];delete s.roleDefs[k];Object.keys(s.roles).forEach(u=>{if(s.roles[u]===k)s.roles[u]='lecture'})});delete ROLE_N[k];render()};

/* 4. Champs personnalisés des tâches (en plus des contacts et des affaires) */
const _cfSettings=cfSettings;
cfSettings=function(){const html=_cfSettings();const T={text:'Texte',number:'Nombre',date:'Date',select:'Liste',check:'Case à cocher'};
  return html+`<h4>Tâches</h4><div class="lst">${(S.cf.tasks||[]).map(f=>`<div class="row"><span><b>${esc(f.l)}</b> <small>· ${T[f.type]}</small></span><button class="btn sm d" data-cmd="cf-del" data-id="tasks|${f.id}">Supprimer</button></div>`).join('')||'<div class="hint">Aucun champ. Ils apparaissent dans Tableaux, modifiables en place.</div>'}</div>
  <form class="form" data-form="cf" data-kind="tasks" style="margin-top:8px"><label class="f">Nom du champ<input class="in" name="l" required placeholder="Ex. Priorité"></label><label class="f">Type<select class="in" name="type">${opt(Object.entries(T),'text')}</select></label><label class="f">Choix (pour une liste)<input class="in" name="opts" placeholder="Séparés par des virgules"></label><div style="display:flex;align-items:end"><button class="btn">Ajouter</button></div></form>`};

/* 5. Rapports et tableaux de bord à composer : objet, mesure (nombre ou somme), regroupement, filtre, forme.
   Barres horizontales d'une seule teinte (la grandeur se lit à la longueur), chiffre clé, ou tableau. Chaque rapport peut devenir un widget du bureau. */
APPS.reports={t:'Rapports',c:'#0f8a7a'};
P.reports='<path d="M4 20h16"/><rect x="5" y="11" width="3" height="6" rx="1"/><rect x="10.5" y="7" width="3" height="10" rx="1"/><rect x="16" y="4" width="3" height="13" rx="1"/>';
SIZES.reports=[1040,700];SIZES.settings=[800,640];
if(!S.reports)S.reports=[
  {id:uid(),t:'Pipeline par étape',o:'deal',m:'sum:m',by:'st',viz:'bar',fc:'',fv:''},
  {id:uid(),t:'Chiffre gagné par responsable',o:'deal',m:'sum:m',by:'o',viz:'bar',fc:'st',fv:'gagne'},
  {id:uid(),t:'Tâches ouvertes',o:'tasks',m:'count',by:'',viz:'kpi',fc:'done',fv:''},
  {id:uid(),t:'Contacts par ville',o:'c',m:'count',by:'ville',viz:'table',fc:'',fv:''}];
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
/* Calcule les lignes [libellé, valeur, nombre] d'un rapport à partir des mêmes objets et colonnes que Tableaux. */
function repData(r){const O=gObjects(),D=O[r.o];if(!D)return null;const cols=D.cols(),C=id=>cols.find(c=>c.id===id);
  let rows=D.rows().slice();if(r.fc){const c=C(r.fc);if(c)rows=rows.filter(x=>c.type==='check'?(!!c.get(x))===(r.fv==='1'):String(c.get(x)??'')===String(r.fv))}
  const [mk,mid]=r.m.split(':'),mc=mid&&C(mid),val=x=>mk==='sum'&&mc?(+mc.get(x)||0):1;
  const total=rows.reduce((a,x)=>a+val(x),0);if(!r.by)return {D,total,n:rows.length,groups:[],money:!!(mc&&mc.type==='money')};
  const [bm,bid]=r.by.startsWith('month:')?['month',r.by.slice(6)]:['col',r.by],bc=C(bid);if(!bc)return {D,total,n:rows.length,groups:[]};
  const G=new Map();rows.forEach(x=>{let k,l;if(bm==='month'){const v=bc.get(x)||'';k=String(v).slice(0,7);l=k?MOIS[+k.slice(5,7)-1]+' '+k.slice(0,4):'Sans date'}else{k=String(bc.get(x)??'');l=gText(bc,x)||'Non renseigné'}
    const g=G.get(k)||{l,v:0,n:0};g.v+=val(x);g.n++;G.set(k,g)});
  let groups=[...G.entries()];if(bm==='month')groups.sort((a,b)=>a[0].localeCompare(b[0]));else if(bc.type==='stage'){const ord=STAGES.map(s=>s[0]);groups.sort((a,b)=>ord.indexOf(a[0])-ord.indexOf(b[0]))}else groups.sort((a,b)=>b[1].v-a[1].v);
  return {D,total,n:rows.length,groups:groups.map(([k,g])=>g),money:!!(mc&&mc.type==='money')}}
const repFmt=(d,v)=>d.money?eur(v):(+v).toLocaleString('fr-FR');
function repBody(r){const d=repData(r);if(!d)return '<div class="empty">Objet introuvable.</div>';
  if(r.viz==='kpi'||!d.groups.length)return `<div class="rkpi"><b>${esc(repFmt(d,d.total))}</b><small>${d.n} ${esc(d.D.t.toLowerCase())}</small></div>`;
  if(r.viz==='table')return `<table class="rtab"><thead><tr><th scope="col">Groupe</th><th scope="col" class="n">${r.m==='count'?'Nombre':'Total'}</th>${r.m!=='count'?'<th scope="col" class="n">Nombre</th>':''}</tr></thead><tbody>${d.groups.map(g=>`<tr><td>${esc(g.l)}</td><td class="n">${esc(repFmt(d,g.v))}</td>${r.m!=='count'?`<td class="n">${g.n}</td>`:''}</tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td class="n">${esc(repFmt(d,d.total))}</td>${r.m!=='count'?`<td class="n">${d.n}</td>`:''}</tr></tfoot></table>`;
  const max=Math.max(...d.groups.map(g=>g.v),1);
  return `<ul class="rbars" role="list">${d.groups.slice(0,12).map(g=>`<li title="${esc(g.l)} : ${esc(repFmt(d,g.v))} (${g.n})"><span class="rl">${esc(g.l)}</span><span class="rt"><i style="width:${Math.max(1,g.v/max*100).toFixed(1)}%"></i></span><span class="rv">${esc(repFmt(d,g.v))}</span></li>`).join('')}</ul>${d.groups.length>12?`<small class="hint">${d.groups.length-12} groupe(s) de plus : passez en tableau pour tout voir.</small>`:''}<div class="rtot">Total ${esc(repFmt(d,d.total))}</div>`}
function repForm(r){const O=gObjects(),o=r.o||'deal',D=O[o]||O.deal,cols=D.cols();
  const meas=[['count','Nombre de lignes'],...cols.filter(c=>['money','number'].includes(c.type)).map(c=>['sum:'+c.id,'Somme : '+c.l])];
  const by=[['','Aucun (un seul chiffre)'],...cols.filter(c=>!['money','number'].includes(c.type)&&c.id!=='mail'&&c.id!=='tel').map(c=>[c.id,c.l]),...cols.filter(c=>c.type==='date').map(c=>['month:'+c.id,'Mois de « '+c.l+' »'])];
  const fcs=[['','Aucun filtre'],...cols.filter(c=>['stage','team','check','select','client','text','gm','doc'].includes(c.type)&&c.get).map(c=>[c.id,c.l])];const fc=cols.find(c=>c.id===r.fc);
  const fvs=fc?(fc.type==='check'?[['1','Oui'],['','Non']]:[...new Map(D.rows().map(x=>[String(fc.get(x)??''),gText(fc,x)||'Non renseigné'])).entries()]):[];
  return `<form class="form repf" data-form="rep" data-id="${esc(r.id||'')}"><label class="f">Titre<input class="in" name="t" value="${esc(r.t||'')}" required placeholder="Ex. Chiffre par mois"></label>
    <label class="f">Objet<select class="in" name="o" data-repo>${opt(Object.entries(O).map(([k,x])=>[k,x.t]),o)}</select></label>
    <label class="f">Mesure<select class="in" name="m">${opt(meas,r.m||'count')}</select></label><label class="f">Regrouper par<select class="in" name="by">${opt(by,r.by||'')}</select></label>
    <label class="f">Filtre<select class="in" name="fc" data-repfc>${opt(fcs,r.fc||'')}</select></label>${fc?`<label class="f">Valeur<select class="in" name="fv">${opt(fvs,r.fv||'')}</select></label>`:''}
    <label class="f">Forme<select class="in" name="viz">${opt([['bar','Barres'],['table','Tableau'],['kpi','Chiffre clé']],r.viz||'bar')}</select></label>
    <div style="display:flex;gap:8px;align-items:end"><button class="btn p">${r.id?'Enregistrer':'Ajouter au tableau de bord'}</button><button class="btn" type="button" data-nc="repcancel">Annuler</button></div></form>`}
VIEWS.reports=()=>{const ed=UI.repEdit,ws=pref().widgets;
  return `<div class="tool"><button class="btn p" type="button" data-nc="repnew">Nouveau rapport</button><span class="hint">Composez vos indicateurs sans code. Épinglez-les sur le bureau comme widgets.</span></div>
  ${ed?repForm(ed):''}<div class="rgrid">${S.reports.map(r=>`<section class="rcard" aria-label="${esc(r.t)}"><header><h3>${esc(r.t)}</h3><span class="sp"></span>
    <button class="ib" type="button" data-nc="reppin|${r.id}" aria-pressed="${ws.includes('rep-'+r.id)}">${ws.includes('rep-'+r.id)?'Sur le bureau':'Épingler'}</button><button class="ib" type="button" data-nc="repedit|${r.id}">Modifier</button><button class="ib d" type="button" data-nc="repdel|${r.id}" aria-label="Supprimer le rapport ${esc(r.t)}">✕</button></header>${repBody(r)}</section>`).join('')||'<div class="empty">Aucun rapport. Créez le premier.</div>'}</div>`};
function repWidgets(){Object.keys(WIDGETS).filter(k=>k.startsWith('rep-')).forEach(k=>delete WIDGETS[k]);S.reports.forEach(r=>{WIDGETS['rep-'+r.id]={t:r.t,h:()=>`<header><h3>${esc(r.t)}</h3></header>${repBody(r)}`}})}
repWidgets();
NC_CMDS.repnew=()=>{UI.repEdit={o:'deal',m:'count',by:'st',viz:'bar'};render()};
NC_CMDS.repcancel=()=>{UI.repEdit=null;render()};
NC_CMDS.repedit=id=>{UI.repEdit=Object.assign({},S.reports.find(r=>r.id===id));render()};
NC_CMDS.repdel=id=>{commit('Supprimer un rapport',s=>{s.reports=s.reports.filter(r=>r.id!==id);Object.values(s.prefs).forEach(p=>{p.widgets=(p.widgets||[]).filter(w=>w!=='rep-'+id)})});repWidgets();render()};
NC_CMDS.reppin=id=>{const k='rep-'+id;commit('Widget',()=>{const p=pref();p.widgets=p.widgets.includes(k)?p.widgets.filter(w=>w!==k):[...p.widgets,k]});toast(pref().widgets.includes(k)?'Rapport épinglé sur le bureau.':'Rapport retiré du bureau.')};
NC_FORMS.rep=(v,f)=>{const id=f.dataset.id,r={id:id||uid(),t:v.t.trim(),o:v.o,m:v.m,by:v.by,viz:v.viz,fc:v.fc||'',fv:v.fv??''};
  commit(id?'Modifier un rapport':'Nouveau rapport',s=>{if(id)s.reports=s.reports.map(x=>x.id===id?r:x);else s.reports.push(r)});UI.repEdit=null;repWidgets();render()};
/* Changer d'objet ou de filtre recompose le formulaire (mesures et regroupements possibles). */
document.addEventListener('change',e=>{const t=e.target;if(!t.closest||!t.closest('.repf'))return;if(!t.matches('[data-repo],[data-repfc]'))return;
  const v=Object.fromEntries(new FormData(t.form));UI.repEdit=Object.assign({},UI.repEdit,v,t.matches('[data-repo]')?{m:'count',by:'',fc:'',fv:''}:{fv:''});render()},true);
