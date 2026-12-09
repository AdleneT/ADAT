/* ----- Tableaux : vue dense façon tableur de tous les objets (contacts, affaires, tâches, documents, rendez-vous, modules) ----- */
APPS.grid={t:'Tableaux',c:'#3a3a3c'};
P.grid='<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/>';
SIZES.grid=[1120,660];
const GSTAGE=Object.fromEntries(STAGES);
/* Une colonne : id, libellé, type (text, money, number, date, team, client, check, stage, doc), lecture get(r), édition set(r,v) facultative. */
const gCol=(id,l,type,get,set,extra)=>Object.assign({id,l,type,get:get||(r=>r[id]),set:set===undefined?((r,v)=>{r[id]=v}):set},extra||{});
const gCf=kind=>(S.cf[kind]||[]).map(f=>gCol('cf:'+f.id,f.l,f.type==='select'?'select':f.type==='check'?'check':f.type==='number'?'number':f.type==='date'?'date':'text',r=>(r.cf||{})[f.id],(r,v)=>{(r.cf=r.cf||{})[f.id]=v},{opts:f.opts}));
function gObjects(){
  const O={
    c:{t:'Contacts',rows:()=>S.c,open:r=>['contact',r.id],cols:()=>[gCol('soc','Société','text'),gCol('nom','Interlocuteur','text'),gCol('mail','E-mail','text'),gCol('tel','Téléphone','text'),gCol('ville','Ville','text'),
      gCol('nd','Affaires','number',r=>S.deals.filter(d=>d.cid===r.id).length,null),gCol('won','Gagné','money',r=>S.deals.filter(d=>d.cid===r.id&&d.st==='gagne').reduce((a,d)=>a+(+d.m||0),0),null),...gCf('c')]},
    deal:{t:'Affaires',rows:()=>S.deals,open:r=>['deal',r.id],cols:()=>[gCol('t','Intitulé','text'),gCol('cid','Contact','client'),gCol('m','Montant HT','money',null,(r,v)=>{r.m=+v||0}),gCol('st','Étape','stage'),gCol('o','Responsable','team'),...gCf('deal')]},
    tasks:{t:'Tâches',rows:()=>S.tasks,open:()=>['tasks'],cols:()=>[gCol('done','Faite','check'),gCol('t','Tâche','text'),gCol('due','Échéance','date'),gCol('o','Responsable','team')]},
    docs:{t:'Devis et factures',ro:true,rows:()=>S.docs,open:r=>['quote',r.id],cols:()=>[gCol('num','Numéro','text',null,null),gCol('type','Type','text',r=>r.type==='facture'?'Facture':r.type==='avoir'?'Avoir':'Devis',null),gCol('cid','Client','client',null,null),gCol('date','Date','date',null,null),gCol('st','Statut','doc',null,null),gCol('ht','Total HT','money',r=>docTot(r).ht,null)]},
    events:{t:'Rendez-vous',rows:()=>S.events,open:null,cols:()=>[gCol('t','Rendez-vous','text'),gCol('d','Date','date'),gCol('h','Heure','text'),gCol('cid','Contact','client')]}};
  Object.keys(GMOD).filter(k=>S.mods&&S.mods[k]).forEach(k=>{const M=GMOD[k];O['gm:'+k]={t:M.t,rows:()=>gmL(k),open:()=>[k],gm:k,
    cols:()=>M.fields.filter(f=>f.type!=='file'&&f.type!=='textarea').map(f=>gCol(f.id,f.l,f.type==='client'?'client':f.type==='team'?'team':f.type==='money'?'money':f.type==='number'?'number':f.type==='date'?'date':f.type==='check'?'check':f.type==='select'||f.type==='ref'?'gm':'text',null,f.type==='ref'?null:undefined,{gmf:f}))}});
  return O}
const gState=()=>{const p=pref();return p.grid||(p.grid={o:'c',hide:{},sort:{}})};
/* Valeur affichée (texte brut, pour le tri, la recherche et l'export) */
function gText(c,r){const v=c.get(r);if(v==null||v==='')return '';
  switch(c.type){case 'client':{const x=cOf(v);return x?x.soc:''}case 'team':return tm(v).nom;case 'stage':return GSTAGE[v]||v;case 'doc':return (DST[v]||[v])[0];case 'check':return v?'Oui':'Non';
    case 'gm':return gmFmt(c.gmf,v);default:return String(v)}}
function gCell(c,r){const v=c.get(r);if(v==null||v==='')return '<span class="gnil">—</span>';
  switch(c.type){case 'money':return esc(eur(v));case 'number':return esc((+v).toLocaleString('fr-FR'));case 'date':return esc(fday(v));case 'team':return `${av(v)} ${esc(tm(v).nom)}`;
    case 'check':return v?'<span class="gok" aria-label="Oui">✓</span>':'<span class="gnil">—</span>';
    case 'stage':return `<span class="chip st-${esc(v)}"><i></i>${esc(GSTAGE[v]||v)}</span>`;case 'doc':{const d=DST[v]||[v,'var(--ink2)'];return `<span class="chip" style="color:${d[1]}"><i></i>${esc(d[0])}</span>`}
    default:return esc(gText(c,r))}}
function gSorted(o,O){const st=gState(),s=st.sort[o],q=(UI.gq||'').toLowerCase().trim(),cols=O.cols();let rows=O.rows().slice();
  if(q)rows=rows.filter(r=>cols.some(c=>gText(c,r).toLowerCase().includes(q)));
  if(s){const [id,dir]=s.split(':'),c=cols.find(x=>x.id===id);if(c){const num=['money','number'].includes(c.type),k=r=>num?(+c.get(r)||0):c.type==='date'?(c.get(r)||''):gText(c,r).toLowerCase();
    rows.sort((a,b)=>{const x=k(a),y=k(b);return (x<y?-1:x>y?1:0)*(dir==='d'?-1:1)})}}
  return rows}
const gNum=c=>['money','number'].includes(c.type);
const gEditable=(D,c)=>!!c.set&&!D.ro;
/* Éditeur en place : champ adapté au type de la colonne */
function gEditor(c,r){const v=c.get(r),a=`class="gin" data-gin aria-label="${esc(c.l)}"`;
  switch(c.type){case 'team':return `<select ${a}>${tOpts(v||S.me)}</select>`;case 'client':return `<select ${a}>${cOpts(v||'')}</select>`;case 'stage':return `<select ${a}>${opt(stagesOf(r.pipe),v)}</select>`;
    case 'select':return `<select ${a}><option value=""></option>${(c.opts||[]).map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('')}</select>`;
    case 'gm':{const f=c.gmf;if(f.type==='select'){const o=f.opts.map(x=>Array.isArray(x)?x:[x,x]);return `<select ${a}>${f.empty?'<option value=""></option>':''}${opt(o,v)}</select>`}return `<input ${a} value="${esc(v??'')}">`}
    case 'date':return `<input ${a} type="date" value="${esc(v||'')}">`;case 'money':case 'number':return `<input ${a} type="number" step="any" value="${esc(v??'')}">`;
    default:return `<input ${a} value="${esc(v??'')}">`}}
function gridView(){const O=gObjects(),st=gState();if(!O[st.o])st.o='c';const o=st.o,D=O[o],cols=D.cols(),hide=st.hide[o]||[],vis=cols.filter(c=>!hide.includes(c.id)),rows=gSorted(o,D),s=(st.sort[o]||'').split(':');
  const sums=vis.map(c=>c.type==='money'?eur(rows.reduce((a,r)=>a+(+c.get(r)||0),0)):'');const sel=UI.gsel||(UI.gsel=new Set());[...sel].forEach(id=>{if(!rows.some(r=>r.id===id))sel.delete(id)});
  const all=rows.length&&rows.every(r=>sel.has(r.id)),F=UI.gfocus||{},E=UI.gedit||{};
  const bulk=sel.size?`<div class="gbulk" role="toolbar" aria-label="Actions sur la sélection"><b>${sel.size} sélectionné${sel.size>1?'s':''}</b>
    ${vis.some(c=>c.type==='team'&&c.set)||D.cols().some(c=>c.id==='o'&&c.set)?`<select class="in" data-gbulk="o" aria-label="Changer le responsable"><option value="">Responsable…</option>${tOpts('')}</select>`:''}
    ${o==='deal'?`<select class="in" data-gbulk="st" aria-label="Changer l'étape"><option value="">Étape…</option>${opt(STAGES,'')}</select>`:''}
    ${o==='tasks'?`<button class="btn sm" type="button" data-gbulkdo="done">Marquer faites</button>`:''}
    <button class="btn sm" type="button" data-gcsv>Exporter</button>
    ${D.ro?'':`<button class="btn sm d" type="button" data-gbulkdo="del">${UI.gdel?`Confirmer la suppression (${sel.size})`:'Supprimer'}</button>`}
    <button class="btn sm" type="button" data-gbulkdo="none">Désélectionner</button></div>`:'';
  return `<div class="gtool"><div class="gseg" role="tablist" aria-label="Objet">${Object.entries(O).map(([k,x])=>`<button type="button" role="tab" aria-selected="${k===o}" data-gobj="${esc(k)}">${esc(x.t)} <small>${x.rows().length}</small></button>`).join('')}</div>
    ${bulk||`<div class="gtool2"><input class="in" id="gq" type="search" placeholder="Filtrer ${esc(D.t.toLowerCase())}" value="${esc(UI.gq||'')}" aria-label="Filtrer">
    <details class="gcols"${UI.gcols?' open':''}><summary class="btn sm">Colonnes</summary><div class="gpop">${cols.map(c=>`<label><input type="checkbox" data-gcol="${esc(c.id)}" ${hide.includes(c.id)?'':'checked'}> ${esc(c.l)}</label>`).join('')}</div></details>
    <button class="btn sm" type="button" data-gcsv>Exporter CSV</button></div>`}</div>
  <div class="gwrap"><table class="grid" role="grid" aria-rowcount="${rows.length}" aria-label="${esc(D.t)}"><thead><tr><th class="gck" scope="col"><input type="checkbox" data-gselall ${all?'checked':''} aria-label="Tout sélectionner"></th>${vis.map(c=>{const on=s[0]===c.id;return `<th scope="col" class="${gNum(c)?'n':''}" aria-sort="${on?(s[1]==='d'?'descending':'ascending'):'none'}"><button type="button" data-gsort="${esc(c.id)}">${esc(c.l)}<span class="gar" aria-hidden="true">${on?(s[1]==='d'?'↓':'↑'):''}</span></button></th>`}).join('')}</tr></thead>
  <tbody>${rows.map((r,ri)=>`<tr data-grow="${esc(r.id)}" class="${sel.has(r.id)?'gsel':''}" aria-selected="${sel.has(r.id)}"><td class="gck"><input type="checkbox" data-gsel="${esc(r.id)}" ${sel.has(r.id)?'checked':''} aria-label="Sélectionner la ligne ${ri+1}"></td>${vis.map((c,ci)=>{const ed=E.id===r.id&&E.c===c.id,fo=F.r===ri&&F.c===ci;
    return `<td class="${gNum(c)?'n':''}${ed?' ged':''}${gEditable(D,c)?' gedit':''}" data-gc="${esc(c.id)}" data-gcell="${ri}:${ci}" role="gridcell" tabindex="${fo||(!F.r&&F.r!==0&&ri===0&&ci===0)?0:-1}">${ed?gEditor(c,r):gCell(c,r)}</td>`}).join('')}</tr>`).join('')||`<tr><td colspan="${vis.length+1}" class="empty">Aucune ligne${UI.gq?' pour ce filtre':''}.</td></tr>`}</tbody>
  <tfoot><tr><td class="gck"></td>${vis.map((c,i)=>`<td class="${c.type==='money'?'n':''}">${i===0?`${rows.length} ligne${rows.length>1?'s':''}`:esc(sums[i])}</td>`).join('')}</tr></tfoot></table></div>
  <p class="ghint">Double-clic ou Entrée pour modifier une cellule · flèches pour se déplacer · Espace pour sélectionner · Échap pour annuler</p>`}
VIEWS.grid=gridView;
function gCsv(){const O=gObjects(),st=gState(),D=O[st.o],hide=st.hide[st.o]||[],vis=D.cols().filter(c=>!hide.includes(c.id)),rows=gSorted(st.o,D);
  const q=v=>/[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
  const csv='﻿'+[vis.map(c=>q(c.l)).join(';'),...rows.map(r=>vis.map(c=>q(c.type==='money'||c.type==='number'?String(c.get(r)??''):gText(c,r))).join(';'))].join('\n');
  saveFile(D.t.toLowerCase().replace(/\s+/g,'-')+'.csv',new Blob([csv],{type:'text/csv;charset=utf-8'}))}
/* Contexte courant du tableau */
const gCtx=()=>{const O=gObjects(),st=gState(),D=O[st.o],hide=st.hide[st.o]||[];return {O,st,D,vis:D.cols().filter(c=>!hide.includes(c.id)),rows:gSorted(st.o,D)}};
function gRefocus(){const F=UI.gfocus;if(!F)return;const td=document.querySelector(`.grid [data-gcell="${F.r}:${F.c}"]`);if(!td)return;const ed=td.querySelector('[data-gin]');(ed||td).focus();if(ed&&ed.select&&ed.type!=='date')try{ed.select()}catch(e){}}
function gStartEdit(ri,ci){const {D,vis,rows}=gCtx(),c=vis[ci],r=rows[ri];if(!c||!r||!gEditable(D,c))return;
  if(c.type==='check')return gSave(r,c,!c.get(r));UI.gedit={id:r.id,c:c.id};UI.gfocus={r:ri,c:ci};render();gRefocus()}
function gSave(r,c,raw){const {D}=gCtx();let v=raw;if(gNum(c))v=raw===''?'':+raw;if(c.type==='gm'&&c.gmf&&['number','money'].includes(c.gmf.type))v=+raw||0;
  UI.gedit=null;if(String(c.get(r)??'')===String(v??'')){render();return gRefocus()}
  if(D.gm){gmSet(D.gm,r.id,c.id,c.type==='check'?!!raw:raw);return gRefocus()}/* les modules gardent leurs règles (calculs, statuts) */
  commit('Modifier '+c.l.toLowerCase(),()=>c.set(r,v));
  if(c.id==='t'&&typeof mentionAssign==='function')mentionAssign(r,v);gRefocus()}
function gBulk(kind,val){const {st,D,rows}=gCtx(),ids=UI.gsel||new Set(),pick=rows.filter(r=>ids.has(r.id));if(!pick.length)return;
  if(kind==='del'){if(!UI.gdel){UI.gdel=true;return render()}UI.gdel=false;const n=pick.length;
    commit(`Supprimer ${n} ligne${n>1?'s':''}`,s=>{const del=new Set(pick.map(r=>r.id));const f=a=>a.filter(x=>!del.has(x.id));
      if(st.o==='c')s.c=f(s.c);else if(st.o==='deal')s.deals=f(s.deals);else if(st.o==='tasks')s.tasks=f(s.tasks);else if(st.o==='events')s.events=f(s.events);else if(D.gm)s.gm[D.gm]=f(gmL(D.gm))});
    ids.clear();return toast(`${n} ligne${n>1?'s':''} supprimée${n>1?'s':''}. ⌘Z pour annuler.`)}
  if(kind==='none'){ids.clear();UI.gdel=false;return render()}
  if(kind==='done')return commit('Marquer faites',()=>pick.forEach(r=>{r.done=true}));
  if(kind==='o'||kind==='st'){if(!val)return;commit(kind==='o'?'Changer le responsable':'Changer l’étape',()=>pick.forEach(r=>{r[kind]=val}));toast(`${pick.length} ligne${pick.length>1?'s':''} mise${pick.length>1?'s':''} à jour.`)}}
document.addEventListener('click',e=>{if(!e.target.closest('.win'))return;
  const ob=e.target.closest('[data-gobj]');if(ob){gState().o=ob.dataset.gobj;UI.gq='';UI.gsel=new Set();UI.gedit=null;UI.gfocus=null;UI.gdel=false;save();return render()}
  const so=e.target.closest('[data-gsort]');if(so){const st=gState(),o=st.o,id=so.dataset.gsort,cur=st.sort[o]||'';st.sort[o]=cur===id+':a'?id+':d':cur===id+':d'?'':id+':a';save();return render()}
  if(e.target.closest('[data-gcsv]'))return gCsv();
  const bd=e.target.closest('[data-gbulkdo]');if(bd)return gBulk(bd.dataset.gbulkdo);
  const sm=e.target.closest('.gcols>summary');if(sm){e.preventDefault();UI.gcols=!UI.gcols;return render()}
  const sa=e.target.closest('[data-gselall]');if(sa){const {rows}=gCtx();UI.gsel=new Set(sa.checked?rows.map(r=>r.id):[]);UI.gdel=false;return render()}
  const sl=e.target.closest('[data-gsel]');if(sl){const sel=UI.gsel||(UI.gsel=new Set()),id=sl.dataset.gsel;
    if(e.shiftKey&&UI.glast){const {rows}=gCtx(),a=rows.findIndex(r=>r.id===UI.glast),b=rows.findIndex(r=>r.id===id);rows.slice(Math.min(a,b),Math.max(a,b)+1).forEach(r=>sel.add(r.id))}
    else if(sl.checked)sel.add(id);else sel.delete(id);UI.glast=id;UI.gdel=false;return render()}
  if(e.target.closest('input,select,button,a,label,textarea,[data-gin]'))return;
  const td=e.target.closest('td[data-gcell]');if(td){const [r,c]=td.dataset.gcell.split(':').map(Number);UI.gfocus={r,c};td.focus()}
  if(e.detail>1)return;/* le double-clic édite */
  const tr=e.target.closest('tr[data-grow]');if(tr&&!UI.gedit&&td&&+td.dataset.gcell.split(':')[1]===0){const {D}=gCtx(),r=D.rows().find(x=>x.id===tr.dataset.grow);if(D.open&&r){const [a,arg]=D.open(r);openWin(a,arg)}}});
document.addEventListener('dblclick',e=>{const td=e.target.closest('.grid td[data-gcell]');if(!td||e.target.closest('[data-gin]'))return;const [r,c]=td.dataset.gcell.split(':').map(Number);gStartEdit(r,c)});
document.addEventListener('change',e=>{const cb=e.target.closest('[data-gcol]');if(cb){const st=gState(),h=st.hide[st.o]||(st.hide[st.o]=[]),id=cb.dataset.gcol;
    if(cb.checked)st.hide[st.o]=h.filter(x=>x!==id);else if(!h.includes(id))h.push(id);save();return render()}
  const b=e.target.closest('[data-gbulk]');if(b)return gBulk(b.dataset.gbulk,b.value);
  const ed=e.target.closest('[data-gin]');if(ed&&ed.tagName==='SELECT'){const {vis,rows}=gCtx(),E=UI.gedit;if(!E)return;const r=rows.find(x=>x.id===E.id),c=vis.find(x=>x.id===E.c);if(r&&c)gSave(r,c,ed.value)}});
document.addEventListener('focusout',e=>{const ed=e.target.closest&&e.target.closest('input[data-gin]');if(!ed||!UI.gedit)return;setTimeout(()=>{if(!UI.gedit||document.activeElement===ed)return;const {vis,rows}=gCtx(),E=UI.gedit,r=rows.find(x=>x.id===E.id),c=vis.find(x=>x.id===E.c);if(r&&c)gSave(r,c,ed.value)},0)});
document.addEventListener('input',e=>{if(e.target.id!=='gq')return;UI.gq=e.target.value;UI.gfocus=null;render()});
/* Clavier dans le tableau : flèches, Entrée (modifier ou valider), Échap (annuler), Espace (sélectionner), Début/Fin */
document.addEventListener('keydown',e=>{const t=e.target;if(!t.closest||!t.closest('.grid'))return;
  const ed=t.closest('[data-gin]');
  if(ed){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();UI.gedit=null;render();return gRefocus()}
    if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();const {vis,rows}=gCtx(),E=UI.gedit,r=rows.find(x=>x.id===E.id),c=vis.find(x=>x.id===E.c);
      if(e.key==='Tab'&&UI.gfocus)UI.gfocus.c=Math.max(0,Math.min(vis.length-1,UI.gfocus.c+(e.shiftKey?-1:1)));else if(UI.gfocus&&!e.shiftKey)UI.gfocus.r=Math.min(rows.length-1,UI.gfocus.r+1);
      if(r&&c)gSave(r,c,ed.value)}return}
  const td=t.closest('td[data-gcell]');if(!td)return;const [r,c]=td.dataset.gcell.split(':').map(Number),{vis,rows}=gCtx();let nr=r,nc=c;
  switch(e.key){case 'ArrowDown':nr=Math.min(rows.length-1,r+1);break;case 'ArrowUp':nr=Math.max(0,r-1);break;case 'ArrowRight':nc=Math.min(vis.length-1,c+1);break;case 'ArrowLeft':nc=Math.max(0,c-1);break;
    case 'Home':nc=0;if(e.ctrlKey||e.metaKey)nr=0;break;case 'End':nc=vis.length-1;if(e.ctrlKey||e.metaKey)nr=rows.length-1;break;
    case 'Enter':case 'F2':e.preventDefault();return gStartEdit(r,c);
    case ' ':{e.preventDefault();const sel=UI.gsel||(UI.gsel=new Set()),id=rows[r].id;sel.has(id)?sel.delete(id):sel.add(id);UI.gfocus={r,c};render();return gRefocus()}
    case 'o':if(e.metaKey||e.ctrlKey)return;{const {D}=gCtx();if(D.open){e.preventDefault();const [a,arg]=D.open(rows[r]);openWin(a,arg)}}return;
    default:return}
  e.preventDefault();UI.gfocus={r:nr,c:nc};const old=document.querySelector('.grid td[tabindex="0"]');if(old)old.tabIndex=-1;const n=document.querySelector(`.grid [data-gcell="${nr}:${nc}"]`);if(n){n.tabIndex=0;n.focus()}},true);
