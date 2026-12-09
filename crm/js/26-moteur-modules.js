/* ----- Moteur commun des modules de l'App Store ----- */
const GMOD={};
const gmL=k=>(S.gm=S.gm||{})[k]||(S.gm[k]=[]);
function gmReg(k,def){GMOD[k]=def;MODS[k]={t:def.t,c:def.c,d:def.d,for:def.for,cat:def.cat};P[k]=def.icon;VIEWS[k]=w=>gmView(k,w);SIZES[k]=def.size||[980,640]}
const gmFmt=(f,v)=>{if(v==null||v==='')return '—';if(f.type==='client'){const c=cOf(v);return c?c.soc:'—'}if(f.type==='team')return tm(v).nom;if(f.type==='money')return eur2(v);if(f.type==='date')return fday(v);if(f.type==='check')return v?'Oui':'Non';if(f.type==='select'&&f.opts&&Array.isArray(f.opts[0])){const o=f.opts.find(x=>x[0]===v);return o?o[1]:v}if(f.type==='file')return v&&v.name?'📎 '+v.name:'—';if(f.type==='ref'){const r=gmL(f.mod).find(x=>x.id===v);return r?r[GMOD[f.mod].title]:'—'}return String(v)};
function gmInput(k,r,f){const a=`data-gmf="${k}|${r.id}|${f.id}" aria-label="${esc(f.l)}"`,v=r[f.id];
  if(f.type==='client')return `<select class="in" ${a}><option value=""></option>${cOpts(v||'')}</select>`;
  if(f.type==='team')return `<select class="in" ${a}>${tOpts(v||S.me)}</select>`;
  if(f.type==='ref'){const L=gmL(f.mod);return `<select class="in" ${a}><option value="">—</option>${L.map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${esc(x[GMOD[f.mod].title]||'')}</option>`).join('')}</select>`}
  if(f.type==='select'){const o=f.opts.map(x=>Array.isArray(x)?x:[x,x]);return `<select class="in" ${a}>${f.empty?'<option value=""></option>':''}${opt(o,v)}</select>`}
  if(f.type==='textarea')return `<textarea class="in" rows="3" ${a}>${esc(v||'')}</textarea>`;
  if(f.type==='check')return `<input type="checkbox" ${a} ${v?'checked':''} style="width:20px;height:20px">`;
  if(f.type==='file')return `${v&&v.fid?(/^image\//.test(v.mime||'')?`<img class="gmthumb" data-thumb="${v.fid}" alt="${esc(v.name)}">`:`<span class="chip"><i></i><span>${esc(v.name)}</span></span>`):''}<button class="btn sm" type="button" data-cmd="gm-file" data-id="${k}|${r.id}|${f.id}">${v&&v.fid?'Remplacer':'Ajouter'} ${esc(f.btn||'un fichier')}</button>`;
  const ty=f.type==='money'||f.type==='number'?'number':f.type==='date'?'date':f.type==='time'?'time':'text';return `<input class="in" type="${ty}" ${ty==='number'?'step="any"':''} value="${esc(v==null?'':v)}" ${a} ${f.ph?`placeholder="${esc(f.ph)}"`:''}>`}
function gmNew(k,pre){const M=GMOD[k];const r={id:uid(),created:dPlus(0)};M.fields.forEach(f=>{if(f.def!==undefined)r[f.id]=typeof f.def==='function'?f.def():f.def});Object.assign(r,pre||{});let msg='';
  commit('Nouveau · '+M.t,s=>{gmL(k).push(r);if(M.onNew)msg=M.onNew(r,s)||''});UI.gmSel=UI.gmSel||{};UI.gmSel[k]=r.id;render();if(msg)toast(msg);return r}
function gmView(k){const M=GMOD[k];const L=gmL(k);UI.gmSel=UI.gmSel||{};UI.gmQ=UI.gmQ||{};UI.gmF=UI.gmF||{};const q=(UI.gmQ[k]||'').toLowerCase(),fs=UI.gmF[k]||'';
  const list=L.filter(r=>(!fs||r.st===fs)&&(!q||M.fields.some(f=>String(gmFmt(f,r[f.id])).toLowerCase().includes(q)))).sort(M.sort||((a,b)=>String(b.created||'').localeCompare(String(a.created||''))));
  const sel=L.find(r=>r.id===UI.gmSel[k]);const F=id=>M.fields.find(f=>f.id===id);
  const stChip=r=>M.st&&r.st?chipS(M.st,r.st):'';
  const tool=`<div class="tool"><button class="btn p" data-cmd="gm-new" data-id="${k}">${esc(M.newL||'Nouveau')}</button><input class="in" id="gmq-${k}" data-gmq="${k}" placeholder="Rechercher" value="${esc(UI.gmQ[k]||'')}" style="max-width:220px">${M.st?`<select class="in" data-gmfilter="${k}" style="width:auto"><option value="">Tous</option>${opt(Object.entries(M.st).map(([a,b])=>[a,b[0]]),fs)}</select>`:''}${(M.tools?M.tools():'')}</div>`;
  const cv=M.custom?M.custom(list,sel):null;const body=cv!=null?cv:M.view==='kanban'&&M.st?`<div class="kan">${Object.keys(M.st).map(s=>{const l=list.filter(r=>r.st===s);return `<div class="col"><h3>${M.st[s][0]}<small>${l.length}</small></h3>${l.map(r=>`<div class="card${sel&&sel.id===r.id?' on':''}" data-cmd="gm-sel" data-id="${k}|${r.id}"><b>${esc(r[M.title]||'Sans titre')}</b>${M.sub?`<div class="meta"><span>${M.sub(r)}</span></div>`:''}</div>`).join('')||'<div class="empty" style="padding:10px">Vide</div>'}</div>`}).join('')}</div>`
    :(list.length?`<table><thead><tr>${M.cols.map(c=>`<th class="${['money','number'].includes((F(c)||{}).type)?'n':''}">${esc(c==='st'?'Statut':(F(c)||{l:c}).l)}</th>`).join('')}</tr></thead><tbody>${list.map(r=>`<tr class="click${sel&&sel.id===r.id?' on':''}" data-cmd="gm-sel" data-id="${k}|${r.id}">${M.cols.map((c,i)=>c==='st'?`<td>${stChip(r)}</td>`:`<td class="${['money','number'].includes((F(c)||{}).type)?'n':''}">${i===0?'<b>':''}${esc(gmFmt(F(c)||{},r[c]))}${i===0?'</b>':''}</td>`).join('')}</tr>`).join('')}</tbody></table>`:`<div class="empty">${esc(M.empty||'Rien pour l’instant.')}</div>`);
  const det=sel?`<div class="ivd gmd"><h4>${esc(sel[M.title]||'Sans titre')} ${stChip(sel)}<span class="sp"></span><button class="ib" data-cmd="gm-close" data-id="${k}">Fermer</button></h4>
    <div class="form">${M.fields.filter(f=>!f.hide).map(f=>`<label class="f"${f.w?` style="grid-column:span ${f.w}"`:''}>${esc(f.l)}${gmInput(k,sel,f)}</label>`).join('')}</div>
    ${M.detail?M.detail(sel):''}
    <div class="tool" style="margin-top:10px">${(M.actions||[]).filter(a=>!a.show||a.show(sel)).map(a=>`<button class="btn${a.p?' p':''}" data-cmd="gm-act" data-id="${k}|${sel.id}|${a.id}">${esc(a.l)}</button>`).join('')}<span class="sp"></span><button class="btn d" data-cmd="gm-del" data-id="${k}|${sel.id}">Supprimer</button></div></div>`:'';
  return (M.banner?M.banner():'')+(M.summary?`<div class="kpis gmk">${M.summary(L)}</div>`:'')+tool+(M.top?M.top():'')+det+body+(M.foot?M.foot():'')}
const kpi=(l,v,s)=>`<div class="kpi"><small>${l}</small><b>${v}</b>${s?`<span>${s}</span>`:''}</div>`;
function gmCmd(c,id){const [k,rid,x]=String(id||'').split('|');const M=GMOD[k];
  if(c==='gm-new')return gmNew(k);
  if(c==='gm-sel'){UI.gmSel=UI.gmSel||{};UI.gmSel[k]=UI.gmSel[k]===rid?null:rid;return render()}
  if(c==='gm-close'){UI.gmSel[k]=null;return render()}
  if(c==='gm-del'){UI.gmSel[k]=null;return commit('Supprimer · '+M.t,s=>{s.gm[k]=s.gm[k].filter(r=>r.id!==rid);if(M.onDel)M.onDel(rid,s)})}
  if(c==='gm-act'){const r=gmL(k).find(y=>y.id===rid);const a=M.actions.find(y=>y.id===x);if(r&&a)return a.run(r)}
  if(c==='gm-file'){UI.gmFile={k,rid,f:x};const i=$('#gmpick');i.value='';return i.click()}}
function gmSet(k,rid,f,v){const M=GMOD[k];const fd=M.fields.find(y=>y.id===f);if(fd&&['money','number'].includes(fd.type))v=v===''?'':+v;let msg='';
  commit('Modifier · '+M.t,s=>{const r=s.gm[k].find(y=>y.id===rid);const old=r[f];r[f]=v;if(M.onSet)msg=M.onSet(r,f,old,s)||''});if(msg)toast(msg)}
function gmSeedIfEmpty(k){const M=GMOD[k];if(M.seed&&!gmL(k).length){S.gm[k]=M.seed(S);save()}}
const toEvent=(s,key,t,d,h,cid)=>{s.events=s.events.filter(e=>e.gm!==key);if(d)s.events.push({id:uid(),t,d,h:h||'09:00',cid:cid||'',gm:key})};
function draftInvoice(s,cid,lines,extra){const d=Object.assign({id:uid(),type:'facture',num:'',cid,date:dPlus(0),due:dPlus(+s.co.delai||30),st:'brouillon',lines:lines.map(l=>Object.assign({id:uid(),r:20,k:'PS'},l))},extra||{});s.docs.push(d);return d}

