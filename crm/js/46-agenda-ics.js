/* ----- Agenda : import et export .ics (Google Agenda, Outlook, Apple) ----- */
function icsDate(v){const m=String(v).match(/(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/);if(!m)return null;if(!m[4])return {d:`${m[1]}-${m[2]}-${m[3]}`,h:'09:00'};
  let dt=m[7]?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])):new Date(+m[1],m[2]-1,+m[3],+m[4],+m[5]);return {d:ymd(dt),h:String(dt.getHours()).padStart(2,'0')+':'+String(dt.getMinutes()).padStart(2,'0')}}
function importICS(text,src){const lines=text.replace(/\r?\n[ \t]/g,'').split(/\r?\n/);const evs=[];let cur=null;
  lines.forEach(l=>{if(/^BEGIN:VEVENT/i.test(l))cur={};else if(/^END:VEVENT/i.test(l)){if(cur&&cur.t&&cur.d)evs.push(cur);cur=null}else if(cur){const k=l.slice(0,l.indexOf(':')).split(';')[0].toUpperCase(),v=l.slice(l.indexOf(':')+1);
    if(k==='SUMMARY')cur.t=v.replace(/\\,/g,',').replace(/\;/g,';').replace(/\\n/gi,' ').trim();if(k==='DTSTART'){const x=icsDate(v);if(x){cur.d=x.d;cur.h=x.h}}}});
  const key=e=>e.t+'|'+e.d+'|'+e.h;const have=new Set(S.events.map(key));const add=evs.filter(e=>!have.has(key(e))).map(e=>({id:uid(),t:e.t,d:e.d,h:e.h,cid:(S.c.find(c=>e.t.toLowerCase().includes(c.soc.toLowerCase()))||{}).id||''}));
  if(!add.length)return toast(evs.length?'Ces rendez-vous sont déjà dans l’agenda.':'Aucun rendez-vous trouvé dans ce fichier.');
  commit('Importer '+add.length+' rendez-vous',s=>{s.events.push(...add)});toast(add.length+' rendez-vous importé'+(add.length>1?'s':'')+(src?' depuis '+src:''))}
function exportICS(){const f=(d,h)=>d.replace(/-/g,'')+'T'+h.replace(':','')+'00';const plus=(d,h)=>{const [y,m,dd]=d.split('-').map(Number);const [hh,mm]=h.split(':').map(Number);const x=new Date(y,m-1,dd,hh+1,mm);return f(ymd(x),String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0'))};
  const e=s=>String(s||'').replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\n/g,'\\n');const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
  const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CRM-OS//Agenda//FR','CALSCALE:GREGORIAN',...S.events.flatMap(v=>{const c=cOf(v.cid);return ['BEGIN:VEVENT','UID:'+v.id+'@crm-os','DTSTAMP:'+stamp,'DTSTART:'+f(v.d,v.h),'DTEND:'+plus(v.d,v.h),'SUMMARY:'+e(v.t),...(c?['DESCRIPTION:'+e(c.soc+' · '+c.nom+' · '+c.tel)]:[]),'END:VEVENT']}),'END:VCALENDAR'].join('\r\n');
  saveFile('agenda-'+dPlus(0)+'.ics',new Blob([ics],{type:'text/calendar'}))}

function setPref(label,fn){COMMIT_FREE=true;try{commit(label,s=>{fn(s.prefs[s.me]||(s.prefs[s.me]=DEF_PREFS()))})}finally{COMMIT_FREE=false}}
function switchUser(id){if(id===S.me)return render();return lockTo(id)}
function doSwitch(id){S.me=id;UI.sel=null;UI.open=[];UI.clist=false;prune();save();$('#cbar').innerHTML='';render();toast('Session de '+tm(id).nom)}
function cmd(c,el){
  const id=el&&el.dataset.id;const keepMenu=UI.menu;UI.menu=null;
  if(/^(del-|stock-del|iv-del|resa-del|rule-del|cf-del|res-del)/.test(c)&&!can('delete')){renderMB();return toast('Votre rôle ne permet pas de supprimer.')}
  if((c.startsWith('mod:'))&&!can('store'))return toast('Votre rôle ne permet pas d’installer des modules.');
  if(c.startsWith('app:'))return openWin(c.slice(4));
  if(c.startsWith('legal:')){renderMB();return window.open('/'+c.slice(6),'_blank','noopener')}
  if(/^gm-/.test(c)){if(c==='gm-del'&&!can('delete'))return toast('Votre rôle ne permet pas de supprimer.');if(c!=='gm-sel'&&c!=='gm-close'&&!can('write'))return toast('Votre rôle est en lecture seule.');return gmCmd(c,id)}
  if(c==='timer-start'){const desc=($('#tdesc')||{}).value||'',cid=($('#tcid')||{}).value||'';S.timers=S.timers||{};S.timers[S.me]={start:Date.now(),desc,cid};save();return render()}
  if(c==='timer-stop'){const T=(S.timers||{})[S.me];if(!T)return;const h=Math.max(.25,Math.round((Date.now()-T.start)/36e5*4)/4);delete S.timers[S.me];save();gmNew('temps',{desc:T.desc||'Temps chronométré',cid:T.cid,h});return toast('Temps enregistré : '+hrsFmt(h)+' (arrondi au quart d’heure).')}
  if(c==='time-bill'){if(!can('invoice'))return toast('Votre rôle ne permet pas de facturer.');return timeBill(id)}
  if(c==='ms-tog'||c==='ms-del'){const [pid,i]=id.split('|');return commit(c==='ms-tog'?'Jalon':'Supprimer le jalon',s=>{const r=s.gm.projets.find(x=>x.id===pid);if(!r||!r.ms||!r.ms[+i])return;if(c==='ms-tog'){r.ms[+i].done=!r.ms[+i].done;r.ms[+i].dd=r.ms[+i].done?dPlus(0):''}else r.ms.splice(+i,1)})}
  if(c==='frais-csv')return fraisCSV();
  if(c==='vis-del'||c==='met-del'){const [rid,x]=id.split('|');return commit('Supprimer',s=>{if(c==='vis-del'){const r=s.gm.immo.find(y=>y.id===rid);r.vis=sub2(r.vis,x);s.events=s.events.filter(e=>e.gm!=='vis-'+x)}else{const r=s.gm.btp.find(y=>y.id===rid);r.met=sub2(r.met,x)}})}
  if(c==='camp-unsub'||c==='camp-resub')return commit(c==='camp-unsub'?'Désinscrire':'Réinscrire',s=>{const x=s.c.find(y=>y.id===id);if(x)x.unsub=c==='camp-unsub'});
  if(c==='fq-up'||c==='fq-del'){const [fid,i]=id.split('|');return commit('Modifier le formulaire',s=>{const f=s.gm.form.find(x=>x.id===fid);const q=f.q||[];const n=+i;if(c==='fq-del')q.splice(n,1);else if(n>0)[q[n-1],q[n]]=[q[n],q[n-1]]})}
  if(c==='form-test'){UI.formTest=null;return render()}
  if(c==='form-imp'){const i=$('#formpick');i.value='';return i.click()}
  if(c==='log-all'){UI.logAll=UI.logAll||{};UI.logAll[id]=!UI.logAll[id];return render()}
  if(c.startsWith('projv:')){UI.projV=c.slice(6);return render()}
  if(c==='proj-go'){UI.gmSel=UI.gmSel||{};UI.gmSel.projets=id;UI.projV=UI.projV||'board';return openWin('projets')}
  if(c==='live-ref'||c==='live-off'){const r=gmL('projets').find(x=>x.id===id);if(!r)return;if(c==='live-off'){if(CLOUD&&r.live){return CLOUD.liveDel(r.t).then(()=>{delete r.live;liveSet(r,null);save();toast('API déliée.');render()}).catch(e=>toast(e.message))}liveSet(r,null);toast('API déliée.');return render()}return liveFetch(r)}
  if(c==='kpi-del'){const [pid,i]=id.split('|');return commit('Supprimer l’indicateur',s=>{const r=s.gm.projets.find(x=>x.id===pid);if(r&&r.kpis)r.kpis.splice(+i,1)})}
  if(c==='proj-time'){const r=gmL('projets').find(x=>x.id===id);if(!S.mods.temps)return;openWin('temps');return gmNew('temps',{proj:id,cid:r?r.cid:'',desc:r?r.t:''})}
  if(c.startsWith('user:'))return switchUser(c.slice(5));
  if(c.startsWith('settab:')){UI.setTab=c.slice(7);return openWin('settings')}
  if(c==='tour-start'){UI.wins=[];render();return tourShow(0)}if(c==='tour-next')return tourShow(UI.tour+1);if(c==='tour-prev')return tourShow(Math.max(0,UI.tour-1));if(c==='tour-end')return tourShow(null);
  if(c==='wipe'){UI.wipeAsk=true;return render()}if(c==='wipe-no'){UI.wipeAsk=false;return render()}if(c==='wipe-yes'){UI.wipeAsk=false;return wipeDemo()}
  if(c==='sign-open')return openWin('sign',id);
  if(c==='sig-page'){const d=S.docs.find(x=>x.id===id);return saveFile('devis-'+d.num+'-a-signer.html',new Blob([clientPage(d)],{type:'text/html'})).then(ok=>{if(ok)toast('Page client téléchargée : envoyez ce fichier au client. Il signe, puis vous renvoie le fichier de signature à importer ici.')})}
  if(c==='sig-import'){const i=$('#sigpick');i.value='';return i.click()}
  if(c==='sig-proof'){const d=S.docs.find(x=>x.id===id);return saveFile('devis-'+d.num+'-signe.html',new Blob([proofHTML(d)],{type:'text/html'}))}
  if(c==='sig-clear'){const cv=$('#sigpad');if(cv){cv.getContext('2d').clearRect(0,0,cv.width,cv.height);cv._n=0}return}
  if(c==='nc'){UI.nc=!UI.nc;renderNC();return renderMB()}
  if(c==='nc-clear'){S.notifs=(S.notifs||[]).filter(n=>n.u!==S.me);save();renderNC();return renderMB()}
  if(c==='nc-open'){const n=(S.notifs||[]).find(x=>x.id===id);UI.nc=false;renderNC();renderMB();if(n&&n.open)openWin(n.open.app,n.open.arg);return}
  if(c==='desk-prev')return goDesk(UI.desk-1,-1);if(c==='desk-next')return goDesk(UI.desk+1,1);if(c.startsWith('desk-go:'))return goDesk(+c.slice(8));
  if(c==='desk-add'){const n=deskCount();setPref('Ajouter un bureau',p=>{p.desks=n+1});goDesk(n,1);return toast('Bureau '+(n+1)+' créé. Passez d’un bureau à l’autre avec les points, ⌃← ⌃→ ou en glissant deux doigts.')}
  if(c==='desk-del'){const n=deskCount();if(n<2)return;const cur=UI.desk;setPref('Supprimer le bureau '+(cur+1),p=>{p.desks=n-1});commit('Ranger les éléments',s=>{s.desk.forEach(d=>{if(d.owner===s.me){if((d.ds||0)===cur){d.ds=Math.max(0,cur-1);d.x=null;d.y=null}else if((d.ds||0)>cur)d.ds--}})});UI.desk=Math.max(0,cur-1);render();return toast('Bureau supprimé. Ses éléments sont passés sur le bureau '+(UI.desk+1)+'.')}
  if(c==='desk-move'){if(!UI.sel)return;const n=deskCount();const to=UI.desk+1;if(to>=n)setPref('Ajouter un bureau',p=>{p.desks=n+1});const sid=UI.sel;commit('Déplacer vers le bureau '+(to+1),s=>{const d=s.desk.find(x=>x.id===sid);if(d){d.ds=to;d.x=null;d.y=null}});goDesk(to,1);return}
  if(c==='rule-del')return commit('Supprimer une automatisation',s=>{s.rules=s.rules.filter(r=>r.id!==id)});
  if(c.startsWith('mod:')){const k=c.slice(4);const on=!S.mods[k];commit((on?'Installer ':'Retirer ')+MODS[k].t,s=>{s.mods[k]=on;if(on&&!s.noDemo&&GMOD[k]&&GMOD[k].seed&&!(s.gm&&s.gm[k]&&s.gm[k].length)){s.gm=s.gm||{};s.gm[k]=GMOD[k].seed(s);if(GMOD[k].onNew)s.gm[k].forEach(r=>GMOD[k].onNew(r,s))}});if(on&&k==='abo')setTimeout(()=>aboRun(),400);if(on)openWin(k);return toast(on?MODS[k].t+' installé : l’appli est sur le bureau et dans le dock.':MODS[k].t+' retiré. Ses données sont conservées.')}
  if(c.startsWith('resa-w:')){const v=+c.slice(7);UI.resaW=v===0?0:(UI.resaW||0)+v;return render()}
  if(c==='resa-form'){UI.resaForm=!UI.resaForm;return render()}if(c==='resa-edit'){UI.resaEdit=UI.resaEdit===id?null:id;return render()}
  if(c==='resa-del'){UI.resaEdit=null;return commit('Supprimer une réservation',s=>{s.resa=s.resa.filter(x=>x.id!==id);s.events=s.events.filter(e=>e.resa!==id)})}
  if(c==='stock-form'){UI.stockForm=!UI.stockForm;return render()}
  if(c.startsWith('stock-mv:')){const q=+c.slice(9);let low=null;commit('Mouvement de stock',s=>{const a=s.stock.find(x=>x.id===id);a.qty+=q;s.moves.push({n:a.n,q,why:q>0?'Entrée manuelle':'Sortie manuelle',at:dPlus(0)});if(q<0&&a.qty<=a.min&&a.qty-q>a.min)fire(s,'stock-low',{title:a.n,open:{app:'stock'}});if(q<0&&a.qty<=a.min&&!s.tasks.some(t=>t.sku===a.id&&!t.done)){s.tasks.push({id:uid(),t:'Réapprovisionner '+a.n,due:dPlus(1),o:s.me,done:false,sku:a.id});low=a}});if(low)toast('Automatisation : '+low.n+' sous le seuil, tâche de réapprovisionnement créée.');return}
  if(c==='stock-del')return commit('Supprimer un article',s=>{s.stock=s.stock.filter(x=>x.id!==id)});
  if(c==='iv-form'){UI.ivForm=!UI.ivForm;return render()}if(c==='iv-sel'){UI.ivSel=UI.ivSel===id?null:id;return render()}
  if(c.startsWith('iv-st:'))return commit('Changer le statut de l’intervention',s=>{s.interv.find(x=>x.id===id).st=c.slice(6)});
  if(c==='iv-del'){UI.ivSel=null;return commit('Supprimer une intervention',s=>{s.interv=s.interv.filter(x=>x.id!==id);s.events=s.events.filter(e=>e.iv!==id)})}
  if(c==='iv-bill'){const iv=S.interv.find(x=>x.id===id);if(!iv)return;let d;commit('Facturer l’intervention',s=>{const x=s.interv.find(y=>y.id===id);d={id:uid(),type:'facture',num:'',cid:x.cid,date:dPlus(0),due:dPlus(+s.co.delai||30),dl:x.d,st:'brouillon',lines:[{id:uid(),d:'Main d’œuvre : '+x.t,q:x.hrs,p:x.rate,r:20,k:'PS'},...(x.parts||[]).map(pid=>{const a=s.stock.find(z=>z.id===pid);return a?{id:uid(),d:a.n,q:1,p:a.p,r:20,k:'LB',sku:a.id}:null}).filter(Boolean)]};s.docs.push(d);x.st='facturee';x.inv=d.id});openWin('quote',d.id);return toast('Facture brouillon créée à partir de l’intervention. Vérifiez puis émettez-la.')}
  if(c==='cf-del'){const [k,fid]=id.split('|');return commit('Supprimer un champ',s=>{s.cf[k]=s.cf[k].filter(f=>f.id!==fid)})}
  if(c==='res-del')return commit('Supprimer une ressource',s=>{s.resaRes.splice(+id,1)});
  if(c.startsWith('ibf:')){UI.ibf=c.slice(4);return render()}
  if(c==='conv-sel'||c==='conv-open'){UI.conv=id;if(c==='conv-open')openWin('inbox');markRead(id);return render()}
  if(c==='conv')return openClientConv(id,el.dataset.ch);
  if(c==='conv-send')return sendClientMsg(id);if(c==='conv-app')return sendClientMsg(id,'app');if(c==='conv-sim')return simReply(id);
  if(c==='conv-task'){const cv=S.inbox.find(x=>x.id===id),cc=cv&&cOf(cv.cid);if(!cc)return;commit('Créer une tâche',s=>s.tasks.push({id:uid(),t:'Répondre à '+cc.soc+' ('+CH[cv.ch].n+')',due:dPlus(0),o:s.me,done:false}));return toast('Tâche « Répondre à '+cc.soc+' » ajoutée pour aujourd’hui.')}
  if(c==='wa-opt')return commit('Noter l’accord WhatsApp',s=>{s.c.find(x=>x.id===id).waOpt=dPlus(0)});
  if(c==='wa-unopt')return commit('Retirer l’accord WhatsApp',s=>{s.c.find(x=>x.id===id).waOpt=null});
  if(c==='att-rm'){UI.att[id]=(UI.att[id]||[]).filter(x=>x!==el.dataset.d);return render()}
  if(c.startsWith('doctab:')){UI.docTab=c.slice(7);return render()}
  if(c.startsWith('recv-act:'))return recvAct(id,+c.slice(9));
  if(c.startsWith('wtoggle:')){const k=c.slice(8);if(keepMenu==='widgets')UI.menu='widgets';return setPref((pref().widgets.includes(k)?'Retirer':'Ajouter')+' le widget '+WIDGETS[k].t,p=>{p.widgets=p.widgets.includes(k)?p.widgets.filter(x=>x!==k):[...p.widgets,k]})}
  switch(c){
  case 'undo':return undo();case 'redo':return redo();
  case 'new-folder':return newItem('folder');case 'new-note':return newItem('note');case 'new-note-in':return newItem('note',id);case 'new-postit':return newItem('postit');
  case 'new-smart':return openWin('smartnew');
  case 'mk-smart':{UI.wins=UI.wins.filter(w=>w.app!=='smartnew');return newItem('smart',null,{rule:id,name:uniq(RULES[id].n,'smart')})}
  case 'pick-files':{UI.pick=id||null;const i=$('#filepick');i.value='';return i.click()}
  case 'wallpick':{const i=$('#wallpick');i.value='';return i.click()}
  case 'new-contact':UI.cForm=true;return openWin('contacts');case 'cancel-c':UI.cForm=false;return render();
  case 'new-deal':UI.dealForm=true;return openWin('pipeline');case 'cancel-deal':UI.dealForm=false;return render();
  case 'new-quote':return newQuote();case 'new-quote-c':return newQuote(id);
  case 'deal-quote':{const d=S.deals.find(x=>x.id===id);return newQuote(d.cid,d)}
  case 'mk-cfolder':return newItem('folder',null,{cid:id,name:cOf(id).soc});
  case 'lock':return lockTo(S.me);
  case 'c-import':{UI.csrc=id||'';const i=$('#cpick');i.value='';return i.click()}
  case 'c-export':return exportContacts();
  case 'ics-import':{UI.isrc=id||'';const i=$('#icspick');i.value='';return i.click()}
  case 'ics-export':return exportICS();
  case 'sync-connect':return toast('La connexion à '+(id==='google'?'Google':'Microsoft')+' sera active avec le serveur. En attendant, utilisez l’import et l’export ci-dessous.');
  case 'fav':{const on=(pref().favs||[]).includes(id);return setPref(on?'Retirer des favoris':'Ajouter aux favoris',p=>{p.favs=on?(p.favs||[]).filter(x=>x!==id):[...(p.favs||[]),id]})}
  case 'dl-file':return dlFile(id);
  case 'del-sel':return UI.sel&&delItem(UI.sel);case 'del-item':return delItem(id);
  case 'palette':return openPal();
  case 'about':return toast(S.brand+' · CRM-OS, version maître marque blanche');
  case 'min-all':UI.wins.forEach(w=>w.min=true);return render();
  case 'close-all':UI.wins=[];return render();
  case 'toggle-task':{const t=S.tasks.find(x=>x.id===id);return commit((t.done?'Rouvrir':'Terminer')+' « '+t.t+' »',s=>{const x=s.tasks.find(y=>y.id===id);x.done=!x.done})}
  case 'del-task':return commit('Supprimer une tâche',s=>{s.tasks=s.tasks.filter(x=>x.id!==id)});
  case 'del-deal':return commit('Supprimer une affaire',s=>{s.deals=s.deals.filter(x=>x.id!==id)});
  case 'del-ev':return commit('Supprimer un rendez-vous',s=>{s.events=s.events.filter(x=>x.id!==id)});
  case 'del-contact':commit('Supprimer un contact',s=>{s.c=s.c.filter(x=>x.id!==id)});prune();return render();
  case 'add-line':if(S.docs.find(x=>x.id===id)?.sig)return toast('Ce devis est signé : il ne peut plus être modifié.');return commit('Ajouter une ligne',s=>{s.docs.find(x=>x.id===id).lines.push({id:uid(),d:'',q:1,p:0})});
  case 'del-line':if(S.docs.find(x=>x.id===id)?.sig)return toast('Ce devis est signé : il ne peut plus être modifié.');return commit('Supprimer une ligne',s=>{const d=s.docs.find(x=>x.id===id);d.lines=d.lines.filter(l=>l.id!==el.dataset.l)});
  case 'to-invoice':return newInvoice(S.docs.find(x=>x.id===id));
  case 'new-invoice':return newInvoice();
  case 'issue':return issueDoc(id);
  case 'mk-avoir':return newAvoir(id);
  case 'exp-pdf':return exportDoc(id,'pdf');case 'exp-cii':return exportDoc(id,'cii');case 'exp-ubl':return exportDoc(id,'ubl');
  case 'recv-import':{const i=$('#recvpick');i.value='';return i.click()}
  case 'del-doc':if(S.docs.find(x=>x.id===id)?.iss)return toast('Une facture émise ne peut pas être supprimée. Créez un avoir.');commit('Supprimer un document',s=>{s.docs=s.docs.filter(x=>x.id!==id)});prune();return render();
  case 'out':return commit('Sortir sur le bureau',s=>{const d=s.desk.find(x=>x.id===id);d.parent=null;d.x=null;d.y=null});
  case 'pcolor':return commit('Couleur du post-it',s=>{s.desk.find(x=>x.id===id).color=el.dataset.c});
  case 'calprev':UI.calM--;return renderDesk();case 'calnext':UI.calM++;return renderDesk();
  case 'caltoday':UI.calM=0;UI.calD=dPlus(0);return renderDesk();
  case 'calday':{UI.calD=id;const d=pd(id),n=new Date();UI.calM=(d.getFullYear()-n.getFullYear())*12+d.getMonth()-n.getMonth();if(innerWidth<700){UI.showW=true;document.body.classList.add('showw')}if(!pref().widgets.includes('agenda'))return setPref('Ajouter le widget Agenda',p=>p.widgets.unshift('agenda'));return renderDesk()}
  case 'evform':{UI.evForm=!UI.evForm;renderDesk();if(UI.evForm){const i=$('.evf input');i&&i.focus()}return}
  case 'wall':return setPref('Changer le fond d’écran',p=>{p.wall=id});
  case 'theme':return setPref('Changer l’apparence',p=>{p.theme=id});
  case 'accent':return setPref('Changer la couleur d’accent',p=>{p.accent=id});
  case 'icsize':return setPref('Changer la taille des icônes',p=>{p.icon=id});
  case 'dock':return setPref(pref().dock?'Masquer le dock':'Afficher le dock',p=>{p.dock=!p.dock});
  case 'arrange':return commit('Ranger les icônes',s=>{s.prefs[s.me].appPos={};s.desk.forEach(d=>{if(d.owner===s.me&&!d.parent){d.x=null;d.y=null}})});
  case 'reset':return commit('Remettre la démo',s=>{const f=seed();Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,f);einvMigrate(s);inboxSeed(s);modsSeed(s);stage2Seed(s);rolesSeed(s);gmBoot(s)});
  }
}

