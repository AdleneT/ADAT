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
    docs:{t:'Devis et factures',rows:()=>S.docs,open:r=>['quote',r.id],cols:()=>[gCol('num','Numéro','text',null,null),gCol('type','Type','text',r=>r.type==='facture'?'Facture':r.type==='avoir'?'Avoir':'Devis',null),gCol('cid','Client','client',null,null),gCol('date','Date','date',null,null),gCol('st','Statut','doc',null,null),gCol('ht','Total HT','money',r=>docTot(r).ht,null)]},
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
function gridView(){const O=gObjects(),st=gState();if(!O[st.o])st.o='c';const o=st.o,D=O[o],cols=D.cols(),hide=st.hide[o]||[],vis=cols.filter(c=>!hide.includes(c.id)),rows=gSorted(o,D),s=(st.sort[o]||'').split(':');
  const sums=vis.map(c=>c.type==='money'?eur(rows.reduce((a,r)=>a+(+c.get(r)||0),0)):'');
  return `<div class="gtool"><div class="gseg" role="tablist" aria-label="Objet">${Object.entries(O).map(([k,x])=>`<button type="button" role="tab" aria-selected="${k===o}" data-gobj="${esc(k)}">${esc(x.t)} <small>${x.rows().length}</small></button>`).join('')}</div>
    <div class="gtool2"><input class="in" id="gq" type="search" placeholder="Filtrer ${esc(D.t.toLowerCase())}" value="${esc(UI.gq||'')}" aria-label="Filtrer">
    <details class="gcols"${UI.gcols?' open':''}><summary class="btn sm">Colonnes</summary><div class="gpop">${cols.map(c=>`<label><input type="checkbox" data-gcol="${esc(c.id)}" ${hide.includes(c.id)?'':'checked'}> ${esc(c.l)}</label>`).join('')}</div></details>
    <button class="btn sm" type="button" data-gcsv>Exporter CSV</button></div></div>
  <div class="gwrap"><table class="grid" aria-rowcount="${rows.length}"><thead><tr>${vis.map(c=>{const on=s[0]===c.id;return `<th scope="col" class="${['money','number'].includes(c.type)?'n':''}" aria-sort="${on?(s[1]==='d'?'descending':'ascending'):'none'}"><button type="button" data-gsort="${esc(c.id)}">${esc(c.l)}<span class="gar" aria-hidden="true">${on?(s[1]==='d'?'↓':'↑'):''}</span></button></th>`}).join('')}</tr></thead>
  <tbody>${rows.map(r=>`<tr data-grow="${esc(r.id)}" tabindex="-1">${vis.map(c=>`<td class="${['money','number'].includes(c.type)?'n':''}" data-gc="${esc(c.id)}">${gCell(c,r)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${vis.length}" class="empty">Aucune ligne${UI.gq?' pour ce filtre':''}.</td></tr>`}</tbody>
  <tfoot><tr>${vis.map((c,i)=>`<td class="${c.type==='money'?'n':''}">${i===0?`${rows.length} ligne${rows.length>1?'s':''}`:esc(sums[i])}</td>`).join('')}</tr></tfoot></table></div>`}
VIEWS.grid=gridView;
function gCsv(){const O=gObjects(),st=gState(),D=O[st.o],hide=st.hide[st.o]||[],vis=D.cols().filter(c=>!hide.includes(c.id)),rows=gSorted(st.o,D);
  const q=v=>/[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;
  const csv='﻿'+[vis.map(c=>q(c.l)).join(';'),...rows.map(r=>vis.map(c=>q(c.type==='money'||c.type==='number'?String(c.get(r)??''):gText(c,r))).join(';'))].join('\n');
  saveFile(D.t.toLowerCase().replace(/\s+/g,'-')+'.csv',new Blob([csv],{type:'text/csv;charset=utf-8'}))}
document.addEventListener('click',e=>{if(!e.target.closest('.win'))return;
  const ob=e.target.closest('[data-gobj]');if(ob){gState().o=ob.dataset.gobj;UI.gq='';save();return render()}
  const so=e.target.closest('[data-gsort]');if(so){const st=gState(),o=st.o,id=so.dataset.gsort,cur=st.sort[o]||'';st.sort[o]=cur===id+':a'?id+':d':cur===id+':d'?'':id+':a';save();return render()}
  if(e.target.closest('[data-gcsv]'))return gCsv();
  const sm=e.target.closest('.gcols>summary');if(sm){e.preventDefault();UI.gcols=!UI.gcols;return render()}
  if(e.target.closest('input,select,button,a,label,textarea,.gsel'))return;
  const tr=e.target.closest('tr[data-grow]');if(tr&&!UI.gedit){const D=gObjects()[gState().o],r=D.rows().find(x=>x.id===tr.dataset.grow);if(D.open&&r){const [a,arg]=D.open(r);openWin(a,arg)}}});
document.addEventListener('change',e=>{const cb=e.target.closest('[data-gcol]');if(!cb)return;const st=gState(),h=st.hide[st.o]||(st.hide[st.o]=[]),id=cb.dataset.gcol;
  if(cb.checked)st.hide[st.o]=h.filter(x=>x!==id);else if(!h.includes(id))h.push(id);save();render()});
document.addEventListener('input',e=>{if(e.target.id!=='gq')return;UI.gq=e.target.value;render()});
