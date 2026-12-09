/* ----- Événements ----- */
let SUPPRESS=false;
const hideW=()=>{UI.showW=false;document.body.classList.remove('showw')};
document.addEventListener('click',e=>{
  if(UI.locked){if(CLOUD&&e.target.closest('[data-cloudout]'))return CLOUD.logout();if(CLOUD&&CLOUD.needLogin)return;const lu=e.target.closest('[data-lockuser]');if(lu){UI.pinNew='';UI.lockUser=lu.dataset.lockuser;UI.pin='';UI.lerr='';return renderLock()}const k=e.target.closest('[data-key]');if(k)pinKey(k.dataset.key);return}
  if(SUPPRESS){SUPPRESS=false;e.preventDefault();return}
  const mb=e.target.closest('[data-menu]');if(mb){const k=mb.dataset.menu;if(k==='widgets'&&innerWidth<700){UI.showW=!UI.showW;document.body.classList.toggle('showw',UI.showW);UI.menu=null;return renderMB()}UI.menu=UI.menu===k?null:k;return renderMB()}
  const cm=e.target.closest('[data-cmd]');if(cm&&!/^(INPUT|SELECT|TEXTAREA)$/.test(cm.tagName)){e.preventDefault();e.stopPropagation();return cmd(cm.dataset.cmd,cm)}
  if(UI.menu&&!e.target.closest('.menu')){UI.menu=null;renderMB()}
  const wc=e.target.closest('[data-wclose]');if(wc)return closeWin(wc.closest('.win').dataset.w);
  const wm=e.target.closest('[data-wmin]');if(wm){UI.wins.find(w=>w.id===wm.closest('.win').dataset.w).min=true;return render()}
  const wz=e.target.closest('[data-wmax]');if(wz){const el=wz.closest('.win');const w=UI.wins.find(x=>x.id===el.dataset.w);if(w.snap&&w.pre){Object.assign(el.style,w.pre,{left:'120px',top:'60px'});w.snap=null;w.pre=null;return}if(w.max){Object.assign(el.style,w.max);w.max=null}else{w.max={left:el.style.left,top:el.style.top,width:el.style.width,height:el.style.height};Object.assign(el.style,{left:'0px',top:'30px',width:innerWidth+'px',height:(innerHeight-100)+'px'})}return}
  /* Téléphone : rien ne se déplace sur l'accueil, un toucher ouvre directement le dossier, la note ou le fichier. */
  const di=e.target.closest('#desk .ditem');if(di&&matchMedia('(max-width:700px)').matches){const it=S.desk.find(x=>x.id===di.dataset.id);if(it)return openWin(it.type,it.id)}
  const op=e.target.closest('[data-open]');if(op&&!op.classList.contains('ditem')){if(op.closest('.wcol'))hideW();if(op.matches('#dock [data-open], #desk .dicon[data-app]'))return toggleWin(op.dataset.open,op.dataset.arg||undefined);return openWin(op.dataset.open,op.dataset.arg||undefined)}
  if(e.target.closest('[data-clist]')){UI.clist=!UI.clist;return renderChat()}
  const cvb=e.target.closest('[data-conv]');if(cvb)return openConv(cvb.dataset.conv);
  const ccl=e.target.closest('[data-cclose]');if(ccl){e.stopPropagation();return closeConv(ccl.dataset.cclose)}
  const cmn=e.target.closest('[data-cmin]');if(cmn){const o=UI.open.find(x=>x.id===cmn.dataset.cmin);if(o){o.min=!o.min;if(!o.min){thread(o.id).u=0;save()}}return renderChat()}
  if(UI.clist&&!e.target.closest('#cbar')){UI.clist=false;renderChat()}
  const win=e.target.closest('.win');if(win){const w=UI.wins.find(x=>x.id===win.dataset.w);if(w&&w.z!==UI.z){w.z=++UI.z;win.style.zIndex=w.z}}
  if(e.target.closest('#desk')&&!e.target.closest('.ditem,.postit,.wcol')&&UI.sel){UI.sel=null;document.querySelectorAll('#desk .sel').forEach(x=>x.classList.remove('sel'))}
});
document.addEventListener('input',e=>{if(e.target.id==='cq'){UI.q=e.target.value;renderWins()}const t=e.target;if(t.dataset&&t.dataset.draft){UI.draft=UI.draft||{};UI.draft[t.dataset.draft]=t.value}if(t.id&&t.id.startsWith('subj-')){UI.subj=UI.subj||{};UI.subj[t.id.slice(5)]=t.value}if(t.id==='ibq'){UI.ibq=t.value;render()}if(t.dataset&&t.dataset.gmq){UI.gmQ=UI.gmQ||{};UI.gmQ[t.dataset.gmq]=t.value;render()}});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='filepick'){const fs=t.files;if(fs&&fs.length)addFiles(fs,UI.pick);return}
  if(t.id==='cpick'){const f=t.files&&t.files[0];if(!f)return;f.text().then(txt=>{const list=/\.vcf$/i.test(f.name)||/BEGIN:VCARD/i.test(txt)?parseVCF(txt):rowsToContacts(parseCSV(txt));importContacts(list,UI.csrc)});return}
  if(t.id==='sigpick'){const f=t.files&&t.files[0];if(f)importSig(f);return}
  if(t.id==='formpick'){const f=t.files&&t.files[0];if(f)importForm(f);return}
  if(t.id==='gmpick'){const f=t.files&&t.files[0],G=UI.gmFile;if(!f||!G)return;const fid='gm-'+uid();putBlob(fid,f).then(()=>gmSet(G.k,G.rid,G.f,{fid,name:f.name,mime:f.type}));return}
  if(t.dataset.gmf){const [k,rid,f]=t.dataset.gmf.split('|');if(!can('write')){render();return toast('Votre rôle est en lecture seule.')}return gmSet(k,rid,f,t.type==='checkbox'?t.checked:t.value)}
  if(t.dataset.kpiv){const [pid,i]=t.dataset.kpiv.split('|'),val=+t.value||0;return commit('Mettre à jour l’indicateur',s=>{const r=s.gm.projets.find(x=>x.id===pid);if(r&&r.kpis&&r.kpis[+i])r.kpis[+i].v=val})}
  if(t.dataset.gmfilter){UI.gmF=UI.gmF||{};UI.gmF[t.dataset.gmfilter]=t.value;return render()}
  if(t.dataset.role){const u=t.dataset.role,v=t.value;return commit('Changer le rôle de '+tm(u).nom,s=>{s.roles[u]=v})}
  if(t.dataset.perm){const [r,k]=t.dataset.perm.split('|'),v=t.checked?1:0;return commit('Modifier les droits',s=>{s.roleDefs[r][k]=v})}
  if(t.dataset.ruleOn){const id=t.dataset.ruleOn,v=t.checked;return commit(v?'Activer une automatisation':'Désactiver une automatisation',s=>{s.rules.find(r=>r.id===id).on=v})}
  if(t.dataset.cff!=null){UI.cff=t.value;return render()}
  if(t.dataset.resast){const id=t.dataset.resast,v=t.value;return commit('Statut de la réservation',s=>{const r=s.resa.find(x=>x.id===id);r.st=v;s.events=s.events.filter(e=>e.resa!==id);if(v!=='annulee')s.events.push({id:uid(),t:r.res+(r.note?' · '+r.note:''),d:r.d,h:r.h,cid:r.cid,resa:r.id})})}
  if(t.dataset.ivf){const id=t.dataset.id,f=t.dataset.ivf,v=f==='report'?t.value:+t.value;return commit('Modifier l’intervention',s=>{s.interv.find(x=>x.id===id)[f]=v})}
  if(t.dataset.ivpart){const id=t.dataset.ivpart,a=t.value;if(!a)return;return commit('Ajouter une pièce',s=>{const x=s.interv.find(y=>y.id===id);(x.parts=x.parts||[]).push(a)})}
  if(t.dataset.addsku){const did=t.dataset.addsku,a=S.stock.find(x=>x.id===t.value);if(!a)return;return commit('Ajouter un article',s=>{s.docs.find(x=>x.id===did).lines.push({id:uid(),d:a.n,q:1,p:a.p,r:20,k:'LB',sku:a.id})})}
  if(t.dataset.newconv!=null){const [cid,ch]=t.value.split('|');if(cid)openClientConv(cid,ch);return}
  if(t.dataset.tpl){UI.tpl=UI.tpl||{};UI.tpl[t.dataset.tpl]=t.value;return render()}
  if(t.dataset.att){if(!t.value)return;UI.att=UI.att||{};const a=UI.att[t.dataset.att]=UI.att[t.dataset.att]||[];if(!a.includes(t.value))a.push(t.value);return render()}
  if(t.dataset.snip){const id=t.dataset.snip,k=t.value;if(!k)return;const cv=S.inbox.find(x=>x.id===id),cc=cOf(cv.cid);UI.draft=UI.draft||{};UI.subj=UI.subj||{};
    if(cv.ch==='wa')UI.draft[id]=tplFill(WA_TPL[k][2],cc);else{UI.draft[id]=tplFill(MAIL_TPL[k][2],cc);UI.subj[id]=tplFill(MAIL_TPL[k][1],cc)}
    if(cv.ch==='mail'&&(k==='devis'||k==='facture')){const d=S.docs.filter(x=>x.cid===cc.id&&(k==='devis'?x.type==='devis':x.type==='facture'&&x.iss)).sort((a,b)=>b.date.localeCompare(a.date))[0];if(d){UI.att=UI.att||{};const a=UI.att[id]=UI.att[id]||[];if(!a.includes(d.id))a.push(d.id)}}
    return render()}
  if(t.id==='recvpick'){const f=t.files&&t.files[0];if(f)importRecv(f);return}
  if(t.dataset.lifesim){const v=+t.value;if(v)addLife(t.dataset.lifesim,v);return}
  if(t.id==='icspick'){const f=t.files&&t.files[0];if(!f)return;f.text().then(txt=>importICS(txt,UI.isrc));return}
  if(t.dataset.autolock!==undefined){const v=+t.value;return setPref('Changer le verrouillage automatique',p=>{p.autolock=v})}
  if(t.id==='wallpick'){const f=t.files&&t.files[0];if(!f)return;const k='wall-'+S.me;if(URLS[k]){URL.revokeObjectURL(URLS[k]);delete URLS[k]}putBlob(k,f).then(()=>setPref('Importer un fond d’écran',p=>{p.wall='custom';p.wallImg=true}));return}
  if(t.type==='checkbox'&&t.dataset.cmd)return cmd(t.dataset.cmd,t);
  if(t.hasAttribute('data-goal')){const v=Math.max(0,+t.value||0);return commit('Changer l’objectif du mois',s=>{s.goal=v})}
  if(t.hasAttribute('data-qnote')){const v=t.value;if(v!==(pref().qnote||''))setPref('Modifier la note rapide',p=>{p.qnote=v});return}
  if(t.dataset.auto){const k=t.dataset.auto;return commit((t.checked?'Activer':'Désactiver')+' une automatisation',s=>{s.auto[k]=t.checked})}
  if(t.dataset.rename){const v=t.value.trim();const it=S.desk.find(x=>x.id===t.dataset.rename);if(v&&it&&v!==it.name)commit('Renommer en « '+v+' »',s=>{s.desk.find(x=>x.id===it.id).name=v});return}
  if(t.dataset.notetext){const it=S.desk.find(x=>x.id===t.dataset.notetext);if(it&&it.text!==t.value)commit('Modifier « '+it.name+' »',s=>{s.desk.find(x=>x.id===it.id).text=t.value});return}
  if(t.dataset.postit){const it=S.desk.find(x=>x.id===t.dataset.postit);if(it&&it.text!==t.value)commit('Modifier le post-it',s=>{s.desk.find(x=>x.id===it.id).text=t.value});return}
  if(t.dataset.link){const fid=t.dataset.link,v=t.value;return commit(v?'Relier le dossier à '+cOf(v).soc:'Délier le dossier',s=>{s.desk.find(x=>x.id===fid).cid=v})}
  if(t.dataset.rule){const fid=t.dataset.rule,v=t.value;return commit('Changer la règle du dossier',s=>{s.desk.find(x=>x.id===fid).rule=v})}
  if(t.dataset.remind){const fid=t.dataset.remind,v=t.value;const f=S.desk.find(x=>x.id===fid);const c=clientOfItem(f);
    commit(v?'Programmer un rappel':'Annuler le rappel',s=>{const x=s.desk.find(y=>y.id===fid);x.remind=v;s.tasks=s.tasks.filter(tk=>tk.file!==fid);if(v)s.tasks.push({id:uid(),t:'Rappel : '+x.name+(c?' · '+c.soc:''),due:v,o:s.me,done:false,file:fid})});
    if(v)toast('Automatisation : tâche de rappel créée pour le '+fday(v));return}
  if(t.dataset.qf){const f=t.dataset.qf,did=t.dataset.id,v=t.value;let msg='';
    const d0=S.docs.find(x=>x.id===did);if(d0&&d0.iss&&f!=='st')return;if(d0&&d0.sig){render();return toast('Ce devis est signé : il ne peut plus être modifié. Créez un nouveau devis si besoin.')}commit('Modifier le document',s=>{const d=s.docs.find(x=>x.id===did);d[f]=v;if(f!=='st')return;if(d.iss&&v==='paye'&&!(d.life||[]).some(x=>x.c===212)){(d.life=d.life||[]).push({c:212,t:new Date().toISOString(),by:tm(s.me).nom});msg='statut « Encaissée » (212) transmis à la plateforme'}const c=s.c.find(x=>x.id===d.cid);
      if(v==='envoye'&&d.type==='devis'&&s.auto.quoteFollow&&!s.tasks.some(tk=>tk.doc===d.id&&!tk.done)){s.tasks.push({id:uid(),t:'Relancer '+(c?c.soc:'le client')+' sur le devis '+d.num,due:dPlus(7),o:s.me,done:false,doc:d.id});msg='tâche de relance créée pour dans 7 jours'}
      if(v==='accepte'&&s.auto.wonOnAccept){const dl=s.deals.find(x=>x.id===d.deal)||s.deals.filter(x=>x.cid===d.cid&&!['gagne','perdu'].includes(x.st)).sort((a,b)=>b.m-a.m)[0];if(dl&&dl.st!=='gagne'){dl.st='gagne';msg='affaire « '+dl.t+' » passée en Gagné';fire(s,'deal-won',{cid:dl.cid,title:dl.t,amount:dl.m,deal:dl.id,open:{app:'deal',arg:dl.id}})}s.tasks.forEach(tk=>{if(tk.doc===d.id)tk.done=true})}
      const tg=d.type==='devis'?{envoye:'quote-sent',accepte:'quote-accepted',refuse:'quote-refused'}[v]:(v==='paye'?'invoice-paid':null);if(tg)fire(s,tg,{cid:d.cid,title:docLabel(d)+' '+docNum(d),amount:tg==='invoice-paid'?docTot(d).ttc:docTot(d).ht,open:{app:'quote',arg:d.id}})});
    if(msg)toast('Automatisation : '+msg);return}
  if(t.dataset.ql){const f=t.dataset.ql;const dq=S.docs.find(x=>x.id===t.dataset.id);if(dq&&dq.sig){render();return toast('Ce devis est signé : il ne peut plus être modifié.')}return commit('Modifier une ligne',s=>{const l=s.docs.find(x=>x.id===t.dataset.id).lines.find(y=>y.id===t.dataset.l);l[f]=f==='d'||f==='k'?t.value:+t.value})}
});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-form]');if(!f)return;e.preventDefault();const v=Object.fromEntries(new FormData(f));
  switch(f.dataset.form){
  case 'vis':return commit('Planifier une visite',s=>{const r=s.gm.immo.find(y=>y.id===f.dataset.id);const v1={id:uid(),d:v.d,h:v.h,cid:v.cid||'',who:'',avis:v.avis||''};(r.vis=r.vis||[]).push(v1);r.vis.sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h));toEvent(s,'vis-'+v1.id,'Visite · '+r.t+(v1.cid?' · '+((s.c.find(c=>c.id===v1.cid)||{}).soc||''):''),v1.d,v1.h,v1.cid)});
  case 'met':return commit('Ajouter un métré',s=>{const r=s.gm.btp.find(y=>y.id===f.dataset.id);(r.met=r.met||[]).push({id:uid(),d:v.d,q:+v.q||0,u:v.u||'u',p:+v.p||0})});
  case 'modco':{commit('Réglages des modules',s=>{['rate','cpQuota','fidRate','fidStep','fidVal','fidRef'].forEach(k=>{if(v[k]!==''&&v[k]!=null)s.co[k]=+v[k]})});return toast('Réglages des modules enregistrés.')}
  case 'fq':return commit('Ajouter une question',s=>{const x=s.gm.form.find(y=>y.id===f.dataset.id);(x.q=x.q||[]).push({l:v.l,type:v.type||'text',req:!!v.req})});
  case 'ftest':{const x=gmL('form').find(y=>y.id===f.dataset.id);UI.formTest=null;return formLead(x.id,(x.q||[]).map((q,i)=>v['a'+i]||''),'test')}
  case 'tk':return commit('Ticket',s=>{const x=s.gm.support.find(y=>y.id===f.dataset.id);(x.msgs=x.msgs||[]).push({by:v.by||'team',u:s.me,t:v.t,at:nowIso()});if(v.by==='team'&&x.st==='ouvert')x.st='encours';if(v.by==='client'&&x.st==='attente')x.st='encours';if(v.by==='team'&&x.st==='encours')x.st='attente'});
  case 'live':{const r=gmL('projets').find(x=>x.id===f.dataset.id);if(!r)return;const url=String(v.url).trim(),key=String(v.key).trim();
    if(CLOUD)return CLOUD.liveSet(r.t,url,key).then(()=>{r.live={url};liveSet(r,{url,cloud:1});save();liveFetch(r)}).catch(e=>toast(e.message));
    liveSet(r,{url,key});return liveFetch(r)}
  case 'kpi':return commit('Ajouter un indicateur',s=>{const r=s.gm.projets.find(x=>x.id===f.dataset.id);if(r)(r.kpis=r.kpis||[]).push({l:v.l,v:+v.v||0,g:v.g===''||v.g==null?0:+v.g})});
  case 'ms':return commit('Ajouter un jalon',s=>{const r=s.gm.projets.find(x=>x.id===f.dataset.id);if(r){r.ms=r.ms||[];r.ms.push({t:v.t,d:v.d||'',u:v.u||'',done:false});r.ms.sort((a,b)=>String(a.d||'9').localeCompare(String(b.d||'9')))}});
  case 'contact':{UI.cForm=false;const auto=S.auto.clientFolder;commit('Ajouter « '+v.soc+' »',s=>{const c={id:uid(),...v,cf:{}};s.c.push(c);fire(s,'contact-new',{cid:c.id,title:c.soc,open:{app:'contact',arg:c.id}});if(auto)s.desk.push({id:uid(),type:'folder',name:c.soc,cid:c.id,owner:s.me,parent:null,x:null,y:null,text:''})});if(auto)toast('Automatisation : dossier client « '+v.soc+' » créé sur le bureau');return}
  case 'contact-edit':{v.cf=cfRead('c',v);if(v.siren!=null){v.siren=v.siren.replace(/\s/g,'');if(!v.tva&&sirenOk(v.siren)&&v.kind==='fr')v.tva=tvaOf(v.siren)}if(v.pays)v.pays=v.pays.toUpperCase();commit('Modifier « '+v.soc+' »',s=>Object.assign(s.c.find(x=>x.id===f.dataset.id),v));if(v.siren&&!sirenOk(v.siren))toast('Attention : ce SIREN n’est pas valide.');return}
  case 'deal':UI.dealForm=false;return commit('Ajouter « '+v.t+' »',s=>{const pp=UI.pipe||'main',d={id:uid(),t:v.t,cid:v.cid,m:+v.m||0,st:stagesOf(pp)[0][0],o:v.o,cf:{},pipe:pp};s.deals.push(d);fire(s,'deal-new',{cid:d.cid,title:d.t,amount:d.m,deal:d.id,open:{app:'deal',arg:d.id}})});
  case 'task':return commit('Ajouter une tâche',s=>s.tasks.push({id:uid(),t:v.t,o:v.o,due:v.due||dPlus(0),done:false}));
  case 'event':UI.evForm=false;return commit('Ajouter un rendez-vous',s=>s.events.push({id:uid(),t:v.t,h:v.h||'09:00',cid:v.cid||'',d:UI.calD}));
  case 'pin':{if(v.cur!==PINS[S.me])return toast('Le code actuel est incorrect.');if(!/^\d{4}$/.test(v.n))return toast('Le nouveau code doit faire 4 chiffres.');if(v.n!==v.c)return toast('Les deux nouveaux codes ne sont pas identiques.');if(!DEMO&&pinWeak(v.n))return toast('Code trop simple, choisissez-en un autre.');PINS[S.me]=v.n;savePins();f.reset();return toast('Code PIN modifié.')}
  case 'resa':{const r={id:uid(),cid:v.cid,res:v.res,d:v.d,h:v.h,dur:+v.dur||1,st:v.st,note:v.note||''};const cl=resaClash(r);UI.resaForm=false;
    commit('Nouvelle réservation',s=>{s.resa.push(r);fire(s,'resa-new',{cid:r.cid,title:r.res,open:{app:'resa'}});if(r.st!=='annulee')s.events.push({id:uid(),t:r.res+(r.note?' · '+r.note:''),d:r.d,h:r.h,cid:r.cid,resa:r.id})});
    if(r.d){const n=new Date(),dd=pd(r.d);UI.resaW=Math.max(0,Math.floor((dd-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/(7*864e5)))}
    return toast(cl.length?'Attention : '+r.res+' est déjà réservé sur ce créneau.':'Réservation ajoutée à l’agenda.')}
  case 'stock':UI.stockForm=false;return commit('Nouvel article',s=>s.stock.push({id:uid(),ref:v.ref,n:v.n,qty:+v.qty||0,min:+v.min||0,p:+v.p||0,u:'pièce'}));
  case 'interv':{UI.ivForm=false;const x={id:uid(),cid:v.cid,t:v.t,d:v.d,h:v.h,o:v.o,st:'planifiee',hrs:0,rate:+v.rate||0,report:'',parts:[]};return commit('Planifier une intervention',s=>{s.interv.push(x);s.events.push({id:uid(),t:'Intervention · '+x.t,d:x.d,h:x.h,cid:x.cid,iv:x.id})})}
  case 'deal-edit':{const cf=cfRead('deal',v);return commit('Modifier l’affaire',s=>{const d=s.deals.find(x=>x.id===f.dataset.id);const old=d.st;Object.assign(d,{t:v.t,cid:v.cid,m:+v.m||0,st:v.st,o:v.o,cf});if(old!==d.st){const cx={cid:d.cid,title:d.t,amount:d.m,deal:d.id,open:{app:'deal',arg:d.id}};fire(s,'deal-stage',cx);if(d.st==='gagne')fire(s,'deal-won',cx)}})}
  case 'cf':{const k=f.dataset.kind;const fd={id:'f'+uid().slice(0,6),l:v.l.trim(),type:v.type};if(v.type==='select'){fd.opts=String(v.opts||'').split(',').map(x=>x.trim()).filter(Boolean);if(!fd.opts.length)return toast('Indiquez les choix de la liste, séparés par des virgules.')}f.reset();return commit('Ajouter le champ « '+fd.l+' »',s=>s.cf[k].push(fd))}
  case 'res':f.reset();return commit('Ajouter une ressource',s=>s.resaRes.push(v.n.trim()));
  case 'sign':{const cv=$('#sigpad');if(!cv||(cv._n||0)<5)return toast('Dessinez la signature dans le cadre.');const sm=document.createElement('canvas');sm.width=350;sm.height=100;sm.getContext('2d').drawImage(cv,0,0,350,100);
    applySig(f.dataset.id,{name:v.name.trim(),at:new Date().toISOString(),img:sm.toDataURL('image/png')},'sur place');return}
  case 'rule':{const r={id:uid(),on:true,trig:v.trig,act:v.act,min:+v.min||0,text:v.text||'',who:v.who,days:+v.days||0,stage:v.stage,ch:v.ch,cst:v.cst||'',cown:v.cown||'',cpipe:v.cpipe||'',cville:(v.cville||'').trim(),n:0};f.reset();return commit('Ajouter une automatisation',s=>s.rules.push(r))}
  case 'co':{v.siren=String(v.siren||'').replace(/\s/g,'');if(!v.tva&&sirenOk(v.siren))v.tva=tvaOf(v.siren);v.delai=+v.delai||30;commit('Modifier les informations de facturation',s=>Object.assign(s.co,v));return toast(sirenOk(v.siren)?'Informations de facturation enregistrées.':'Enregistré, mais le SIREN n’est pas valide.')}
  case 'brand':return commit('Modifier la marque',s=>{s.brand=v.brand.trim()||'Votre entreprise';s.accent=v.accent});
  }});
/* Glisser-déposer : pipeline et fichiers venus de l'ordinateur */
const hasFiles=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files');
function dropTarget(e){const ic=e.target.closest('.ditem[data-type="folder"]');if(ic)return {id:ic.dataset.id,el:ic};const dz=e.target.closest('[data-dropfolder]');if(dz)return {id:dz.dataset.dropfolder,el:dz.closest('.win')};
  const win=e.target.closest('.win');if(win){const w=UI.wins.find(x=>x.id===win.dataset.w);if(w&&w.app==='folder')return {id:w.arg,el:win};return null}if(e.target.closest('#cbar,.dock,.mb'))return null;return {id:null,el:null}}
const clearDrop=()=>document.querySelectorAll('.ditem.drop,.win.dropping').forEach(x=>x.classList.remove('drop','dropping'));
document.addEventListener('dragstart',e=>{const c=e.target.closest('[data-deal]');if(c){e.dataTransfer.setData('text/plain',c.dataset.deal);e.dataTransfer.effectAllowed='move'}});
document.addEventListener('dragover',e=>{
  if(hasFiles(e)){const t=dropTarget(e);if(!t)return;e.preventDefault();e.dataTransfer.dropEffect='copy';document.querySelectorAll('.ditem.drop,.win.dropping').forEach(x=>x!==t.el&&x.classList.remove('drop','dropping'));if(t.el)t.el.classList.add(t.el.classList.contains('win')?'dropping':'drop');return}
  const col=e.target.closest('[data-stage]');if(col){e.preventDefault();document.querySelectorAll('.col.over').forEach(x=>x!==col&&x.classList.remove('over'));col.classList.add('over')}});
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)clearDrop()});
document.addEventListener('drop',e=>{
  if(hasFiles(e)){const t=dropTarget(e);clearDrop();if(!t)return;e.preventDefault();addFiles(e.dataTransfer.files,t.id);return}
  const col=e.target.closest('[data-stage]');document.querySelectorAll('.col.over').forEach(x=>x.classList.remove('over'));if(!col)return;e.preventDefault();const id=e.dataTransfer.getData('text/plain');const d=S.deals.find(x=>x.id===id);
  if(d&&d.st!==col.dataset.stage)commit('Passer « '+d.t+' » en '+STAGES.find(s=>s[0]===col.dataset.stage)[1],s=>{const dd=s.deals.find(x=>x.id===id);dd.st=col.dataset.stage;const cx={cid:dd.cid,title:dd.t,amount:dd.m,deal:dd.id,open:{app:'deal',arg:dd.id}};fire(s,'deal-stage',cx);if(dd.st==='gagne')fire(s,'deal-won',cx)})});
/* Déplacer fenêtres, icônes, post-its */
let drag=null;
document.addEventListener('pointerdown',e=>{
  if(matchMedia('(max-width:700px)').matches)return;/* téléphone : fenêtres plein écran et accueil en grille, rien ne se déplace */
  const bar=e.target.closest('.wbar');if(bar&&!e.target.closest('button')){const el=bar.parentElement;const w=UI.wins.find(x=>x.id===el.dataset.w);w.z=++UI.z;el.style.zIndex=w.z;drag={k:'win',el,w,dx:e.clientX-el.offsetLeft,dy:e.clientY-el.offsetTop};return}
  if(e.button!==0)return;
  const ph=e.target.closest('.postit .ph');let el=null,k=null,id=null;
  if(ph&&!e.target.closest('button')){el=ph.parentElement;k='item';id=el.dataset.id}
  else{const ic=e.target.closest('#desk .dicon');if(ic){el=ic;k=ic.dataset.app?'app':'item';id=ic.dataset.app||ic.dataset.id}}
  if(!el)return;drag={k,el,id,sx:e.clientX,sy:e.clientY,ox:el.offsetLeft,oy:el.offsetTop,moved:false};try{el.setPointerCapture(e.pointerId)}catch(err){}});
document.addEventListener('pointermove',e=>{if(!drag)return;
  if(drag.k==='win'){const w=drag.w;if(!drag.mv){drag.mv=true;if(w&&w.snap&&w.pre){const r=drag.dx/drag.el.offsetWidth;drag.el.classList.remove('snapping');Object.assign(drag.el.style,w.pre);drag.dx=Math.min(drag.el.offsetWidth-60,Math.max(60,r*drag.el.offsetWidth));w.snap=null;w.pre=null}}
    snapPreview(snapZone(e.clientX,e.clientY));drag.el.style.left=Math.max(-200,Math.min(innerWidth-80,e.clientX-drag.dx))+'px';drag.el.style.top=Math.max(30,Math.min(innerHeight-60,e.clientY-drag.dy))+'px';return}
  const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(!drag.moved&&Math.hypot(dx,dy)<5)return;drag.moved=true;drag.el.style.left=drag.ox+dx+'px';drag.el.style.top=drag.oy+dy+'px';drag.el.style.zIndex=50;
  const tgt=folderUnder(e);document.querySelectorAll('.ditem.drop').forEach(x=>x!==tgt&&x.classList.remove('drop'));if(tgt)tgt.classList.add('drop')});
function folderUnder(e){if(!drag||drag.k!=='item')return null;const me=S.desk.find(x=>x.id===drag.id);if(!me||!['note','file'].includes(me.type))return null;return [...document.querySelectorAll('.ditem[data-type="folder"]')].find(el=>{if(el===drag.el)return false;const r=el.getBoundingClientRect();return e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom})}
document.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;drag=null;
  if(d.k==='win'){const w=UI.wins.find(x=>x.id===d.el.dataset.w);const z=d.mv?snapZone(e.clientX,e.clientY):null;snapPreview(null);if(w){if(z)applySnap(d.el,w,z);else{w.x=d.el.offsetLeft;w.y=d.el.offsetTop}}return}
  if(!d.moved){if(d.k==='item'&&d.el.classList.contains('ditem')){if(UI.sel===d.id){const it=S.desk.find(x=>x.id===d.id);if(it)toggleWin(it.type,it.id)}else{UI.sel=d.id;document.querySelectorAll('#desk .sel').forEach(x=>x.classList.remove('sel'));d.el.classList.add('sel')}}return}
  SUPPRESS=true;setTimeout(()=>{SUPPRESS=false},60);
  const x=Math.max(0,d.el.offsetLeft),y=Math.max(0,d.el.offsetTop);
  if(d.k==='app')return setPref('Déplacer « '+APPS[d.id].t+' »',p=>{p.appPos[d.id]={x,y}});
  const tgt=folderUnder(e);const it=S.desk.find(z=>z.id===d.id);if(!it)return render();
  if(tgt){const f=S.desk.find(z=>z.id===tgt.dataset.id);return commit('Ranger « '+it.name+' » dans « '+f.name+' »',s=>{s.desk.find(z=>z.id===d.id).parent=f.id})}
  commit('Déplacer « '+(it.type==='postit'?'post-it':it.name)+' »',s=>{const z=s.desk.find(q=>q.id===d.id);z.x=x;z.y=y})});
/* Raccourcis clavier */
document.addEventListener('keydown',e=>{const mod=e.metaKey||e.ctrlKey,k=e.key.toLowerCase();
  if(UI.locked){if(CLOUD&&CLOUD.needLogin)return;if(/^\d$/.test(e.key))pinKey(e.key);else if(e.key==='Backspace')pinKey('⌫');else if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&!CLOUD){const i=TEAM.findIndex(t=>t.id===(UI.lockUser||S.me));UI.lockUser=TEAM[(i+(e.key==='ArrowRight'?1:TEAM.length-1))%TEAM.length].id;UI.pin='';UI.pinNew='';renderLock()}e.preventDefault();return}
  if(mod&&e.ctrlKey&&k==='q'){e.preventDefault();return lockTo(S.me)}const typing=/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if(e.ctrlKey&&!e.metaKey&&!typing&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();if(e.shiftKey&&e.key==='ArrowRight')return cmd('desk-move');return goDesk(UI.desk+(e.key==='ArrowRight'?1:-1),e.key==='ArrowRight'?1:-1)}
  if(UI.tour!=null){if(e.key==='Escape'){e.preventDefault();return tourShow(null)}if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();return tourShow(UI.tour+1)}if(e.key==='ArrowLeft'){e.preventDefault();return tourShow(Math.max(0,UI.tour-1))}}
  if(e.key==='Escape'){if(UI.nc){UI.nc=false;renderNC();return renderMB()}if(UI.pal)return closePal();if(UI.menu){UI.menu=null;return renderMB()}if(UI.clist){UI.clist=false;return renderChat()}if(UI.showW)return hideW()}
  if(mod&&k==='k'){e.preventDefault();return openPal()}
  if(mod&&k==='z'&&!typing){e.preventDefault();return e.shiftKey?redo():undo()}
  if(mod&&k==='y'&&!typing){e.preventDefault();return redo()}
  if(mod&&e.shiftKey&&k==='n'){e.preventDefault();return newItem('folder')}
  if(mod&&e.altKey&&(k==='n'||e.code==='KeyN')){e.preventDefault();return newItem('note')}
  if(mod&&k===','){e.preventDefault();return openWin('settings')}
  if((e.key==='Delete'||e.key==='Backspace')&&!typing&&UI.sel){e.preventDefault();return delItem(UI.sel)}
  if(e.key==='Enter'&&!typing&&UI.sel){const it=S.desk.find(x=>x.id===UI.sel);if(it&&it.type!=='postit')openWin(it.type,it.id)}});
addEventListener('resize',()=>{if(UI.tour!=null)setTimeout(()=>tourShow(UI.tour),50);UI.wins.forEach(w=>{if(w.snap){const el=document.querySelector(`.win[data-w="${w.id}"]`);if(el)Object.assign(el.style,snapRect(w.snap))}});renderDesk();hydrate();const n=maxTabs();if(UI.open.length>n){UI.open=UI.open.slice(0,n);renderChat()}});
setInterval(()=>{if(!UI.menu)renderMB();const c=$('#wclock');if(c)c.textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})},20000);
/* Nettoyage des fichiers supprimés lors d'une session précédente */
idb('readonly',s=>s.getAllKeys()).then(keys=>{(keys||[]).forEach(k=>{k=String(k);if(k.startsWith('wall-')){const u=k.slice(5);if(!(S.prefs[u]&&S.prefs[u].wallImg))delBlob(k,1)}else if(!S.desk.some(d=>d.id===k))delBlob(k,1)})});
if(FRESH&&PRE&&PRE.after){try{PRE.after(S,{uid,dPlus,gmSeedIfEmpty,GMOD})}catch(e){console.warn(e)}save()}
