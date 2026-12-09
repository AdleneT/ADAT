/* ----- Interactions : mentions @, palette qui agit, raccourcis, aide clavier, hors ligne ----- */

/* Mentions @ : « @Hugo » dans un message ou une tâche prévient Hugo dans son centre de notifications. */
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const mentionRe=t=>new RegExp('@'+reEsc(t.nom)+'(?![\\p{L}\\p{N}])','iu');
const mentioned=text=>TEAM.filter(t=>mentionRe(t).test(text||''));
function mentionHTML(text){let h=esc(text);TEAM.forEach(t=>{h=h.replace(new RegExp('@'+reEsc(esc(t.nom))+'(?![\\p{L}\\p{N}])','giu'),m=>`<b class="mention${t.id===S.me?' me':''}">${m}</b>`)});return h}
function mentionNotify(text,where,open){const who=mentioned(text).filter(t=>t.id!==S.me);if(!who.length)return;if(!S.notifs)S.notifs=[];
  who.forEach(t=>S.notifs.push({id:uid(),u:t.id,t:`${tm(S.me).nom} vous a mentionné`,s:`${where} : ${String(text).slice(0,90)}`,at:nowIso(),open:open||null,ic:'bell',read:false}));
  if(S.notifs.length>200)S.notifs.splice(0,S.notifs.length-200);save();toast(who.map(t=>t.nom).join(', ')+(who.length>1?' sont prévenus.':' est prévenu.'))}
/* Une tâche qui mentionne un membre lui est attribuée. */
function mentionAssign(task,text){const who=mentioned(text).filter(t=>t.id!==S.me);if(!who.length)return;task.o=who[0].id;save();mentionNotify(text,'Tâche',{app:'tasks'});render()}

/* Saisie assistée : taper @ propose les membres de l'équipe (flèches, Entrée ou Tab, Échap). */
const MP={el:null,list:[],i:0,input:null,start:0};
function mpClose(){if(MP.el)MP.el.remove();MP.el=null;MP.input=null}
function mpDraw(){if(!MP.el){MP.el=document.createElement('ul');MP.el.className='mpop';MP.el.setAttribute('role','listbox');MP.el.setAttribute('aria-label','Mentionner');document.body.append(MP.el)}
  const r=MP.input.getBoundingClientRect(),up=r.bottom+180>innerHeight;MP.el.style.left=Math.min(r.left,innerWidth-230)+'px';MP.el.style.top=(up?r.top-6:r.bottom+6)+'px';MP.el.style.transform=up?'translateY(-100%)':'';
  MP.el.innerHTML=MP.list.map((t,i)=>`<li role="option" aria-selected="${i===MP.i}" data-mp="${i}">${av(t.id)}<span>${esc(t.nom)}</span>${t.role?`<small>${esc(t.role)}</small>`:''}</li>`).join('')}
function mpPick(i){const t=MP.list[i],inp=MP.input;if(!t||!inp)return mpClose();const v=inp.value,pos=inp.selectionStart;
  inp.value=v.slice(0,MP.start)+'@'+t.nom+' '+v.slice(pos);const c=MP.start+t.nom.length+2;inp.setSelectionRange(c,c);mpClose();inp.dispatchEvent(new Event('input',{bubbles:true}))}
document.addEventListener('input',e=>{const t=e.target;if(!t||!/^(INPUT|TEXTAREA)$/.test(t.tagName)||!/^(text|search)$/.test(t.type||'text')||t.closest('.lock')){return}
  const before=t.value.slice(0,t.selectionStart||0),m=/(^|\s)@([\p{L}-]*)$/u.exec(before);if(!m){if(MP.input===t)mpClose();return}
  const q=m[2].toLowerCase(),list=TEAM.filter(x=>x.nom.toLowerCase().startsWith(q)&&x.id!==S.me);if(!list.length){if(MP.input===t)mpClose();return}
  MP.input=t;MP.list=list;MP.i=0;MP.start=before.length-m[2].length-1;mpDraw()},true);
document.addEventListener('keydown',e=>{if(!MP.el||e.target!==MP.input)return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();MP.i=(MP.i+(e.key==='ArrowDown'?1:MP.list.length-1))%MP.list.length;return mpDraw()}
  if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();return mpPick(MP.i)}
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();return mpClose()}},true);
document.addEventListener('pointerdown',e=>{const li=e.target.closest&&e.target.closest('[data-mp]');if(li){e.preventDefault();return mpPick(+li.dataset.mp)}if(MP.el&&!e.target.closest('.mpop'))mpClose()},true);

/* Palette qui agit : ce qui est tapé peut devenir une tâche, un contact, une affaire ou un post-it. */
const WD=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
function parseWhen(text){let t=' '+text+' ',due=null;const set=(n,re)=>{due=dPlus(n);t=t.replace(re,' ')};
  let m;
  if((m=/\s(aujourd['’]hui|ce soir)\s/i.exec(t)))set(0,m[0]);
  else if((m=/\sapr[eè]s[- ]demain\s/i.exec(t)))set(2,m[0]);
  else if((m=/\sdemain\s/i.exec(t)))set(1,m[0]);
  else if((m=/\sdans (\d{1,3}) jours?\s/i.exec(t)))set(+m[1],m[0]);
  else if((m=/\sdans (\d{1,2}) semaines?\s/i.exec(t)))set(7*m[1],m[0]);
  else if((m=new RegExp('\\s(?:ce |le |la semaine prochaine )?('+WD.join('|')+')(?: prochain)?\\s','i').exec(t))){const w=WD.indexOf(m[1].toLowerCase()),d=(w-new Date().getDay()+7)%7||7;set(d,m[0])}
  else if((m=/\s(?:le )?(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s/.exec(t))){const now=new Date(),y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):now.getFullYear();let d=new Date(y,m[2]-1,+m[1]);if(!m[3]&&d<new Date(now.getFullYear(),now.getMonth(),now.getDate()))d=new Date(y+1,m[2]-1,+m[1]);
    due=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;t=t.replace(m[0],' ')}
  return {due,rest:t.replace(/\s+/g,' ').trim()}}
function parseAmount(text){const m=/(\d[\d\s.,]*)\s*(k€|m€|k|€|euros|eur)(?![\p{L}])/iu.exec(text);if(!m)return {m:0,rest:text};let n=parseFloat(m[1].replace(/\s/g,'').replace(',','.'))||0;if(/^k/i.test(m[2]))n*=1000;if(/^m€/i.test(m[2]))n*=1e6;return {m:Math.round(n),rest:text.replace(m[0],'').replace(/\s+/g,' ').trim()}}
function palActions(q){const t=q.trim();if(t.length<2)return [];const r=[];
  const w=parseWhen(t),who=mentioned(t),title=who.reduce((a,x)=>a.replace(mentionRe(x),''),w.rest).replace(/\s+/g,' ').trim()||t;
  r.push({l:`Créer la tâche « ${title} »`,s:['Tâche',w.due?dayLabel(w.due):'',who.length?'pour '+who.map(x=>x.nom).join(', '):''].filter(Boolean).join(' · '),act:1,go:()=>{const task={id:uid(),t:title,due:w.due||dPlus(0),o:S.me,done:false};
    commit('Nouvelle tâche',s=>{s.tasks.push(task)});const k=S.tasks.find(x=>x.id===task.id);if(k)mentionAssign(k,t);toast('Tâche créée : '+title)}});
  const a=parseAmount(t);
  r.push({l:`Créer l’affaire « ${a.rest||t} »`,s:'Affaire'+(a.m?' · '+eur(a.m):''),act:1,go:()=>{const d={id:uid(),t:a.rest||t,cid:'',m:a.m,st:'nouveau',o:S.me};commit('Nouvelle affaire',s=>{s.deals.push(d)});openWin('deal',d.id)}});
  r.push({l:`Créer le contact « ${t} »`,s:'Contact',act:1,go:()=>{const c={id:uid(),soc:t,nom:'',mail:'',tel:'',ville:''};commit('Nouveau contact',s=>{s.c.push(c)});openWin('contact',c.id)}});
  r.push({l:`Post-it « ${t} »`,s:'Bureau',act:1,go:()=>{commit('Nouveau post-it',s=>{s.desk.push({id:uid(),type:'postit',name:'Post-it',text:t,color:'jaune',x:null,y:null,parent:null,owner:S.me,ds:UI.desk})})}});
  return r}
/* Commandes en plus de celles de la palette d'origine */
function palCommands(){const p=pref();return [
  {l:'Raccourcis clavier',s:'Aide · ?',go:()=>helpKeys()},
  {l:p.theme==='dark'?'Passer en thème clair':'Passer en thème sombre',s:'Apparence',go:()=>commit('Thème',()=>{pref().theme=p.theme==='dark'?'light':'dark'})},
  {l:'Thème automatique',s:'Apparence',go:()=>commit('Thème',()=>{pref().theme='auto'})},
  {l:'Verrouiller la session',s:'Session · ⌃⌘Q',go:()=>lockTo(S.me)},
  {l:'Fermer toutes les fenêtres',s:'Fenêtres',go:()=>{UI.wins=[];render()}},
  {l:'Tout marquer comme lu',s:'Notifications',go:()=>{myNotifs().forEach(n=>n.read=true);save();renderMB()}},
  ...S.c.flatMap(c=>[c.tel?{l:'Appeler '+(c.nom||c.soc),s:c.soc+' · '+c.tel,go:()=>{location.href='tel:'+c.tel.replace(/\s/g,'')}}:null,c.mail?{l:'Écrire à '+(c.nom||c.soc),s:c.soc+' · '+c.mail,go:()=>{location.href='mailto:'+c.mail}}:null,{l:'Nouvelle affaire pour '+c.soc,s:'Affaire',go:()=>{const d={id:uid(),t:'Affaire '+c.soc,cid:c.id,m:0,st:'nouveau',o:S.me};commit('Nouvelle affaire',s=>{s.deals.push(d)});openWin('deal',d.id)}}]).filter(Boolean),
  ...S.deals.map(d=>({l:d.t,s:'Fiche affaire · '+(GSTAGE[d.st]||d.st),go:()=>openWin('deal',d.id)}))]}
/* Classement : début du libellé, puis début d'un mot, puis contenu ; chaque mot tapé doit apparaître. */
function palRank(items,q){const n=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''),Q=n(q.trim());if(!Q)return items;const words=Q.split(/\s+/);
  return items.map(x=>{const L=n(x.l),A=L+' '+n(x.s||'');if(!words.every(w=>A.includes(w)))return null;const sc=L.startsWith(Q)?0:new RegExp('(^|[\\s\\-«’\'])'+reEsc(words[0])).test(L)?1:L.includes(Q)?2:3;return [sc,x]}).filter(Boolean).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}

/* Aide des raccourcis */
const KEYS=[['⌘K','Rechercher et agir (créer une tâche, un contact, une affaire…)'],['?','Afficher cette aide'],['/','Rechercher dans la fenêtre au premier plan'],['G puis C','Contacts'],['G puis P','Pipeline'],['G puis T','Tâches'],['G puis F','Devis et factures'],['G puis M','Messages clients'],['G puis B','Tableau de bord'],['G puis A','Tableaux'],['G puis R','Réglages'],['F6','Passer à la fenêtre suivante'],['Échap','Fermer la fenêtre au premier plan'],['⌘Z / ⇧⌘Z','Annuler / rétablir'],['⇧⌘N','Nouveau dossier'],['⌥⌘N','Nouvelle note'],['⌘,','Réglages'],['⌃⌘Q','Verrouiller'],['⌃← / ⌃→','Bureau précédent / suivant'],['Dans Tableaux','Flèches, Entrée pour modifier, Espace pour sélectionner, O pour ouvrir'],['@nom','Mentionner un membre (message, tâche)']];
function helpKeys(){closePal();const sc=document.createElement('div');sc.className='scrim';sc.innerHTML=`<div class="pal keys-help" role="dialog" aria-modal="true" aria-labelledby="kh"><h3 id="kh">Raccourcis clavier</h3><dl>${KEYS.map(([k,l])=>`<dt><kbd>${esc(k)}</kbd></dt><dd>${esc(l)}</dd>`).join('')}</dl><button class="btn" type="button" data-khclose>Fermer</button></div>`;document.body.append(sc);UI.pal={i:0,items:[]};
  sc.addEventListener('click',e=>{if(e.target===sc||e.target.closest('[data-khclose]'))closePal()});sc.querySelector('button').focus()}

/* Raccourcis globaux (phase de capture : on décide avant le gestionnaire d'origine) */
const GOTO={c:'contacts',p:'pipeline',t:'tasks',f:'docs',m:'inbox',b:'dash',a:'grid',r:'settings',s:'store'};
let gPend=0;
const frontWin=()=>UI.wins.filter(w=>!w.min).sort((a,b)=>b.z-a.z)[0];
document.addEventListener('keydown',e=>{if(UI.locked||UI.tour!=null)return;const a=document.activeElement,typing=a&&(/INPUT|TEXTAREA|SELECT/.test(a.tagName)||a.isContentEditable);
  if(e.key==='F6'){e.preventDefault();const L=UI.wins.filter(w=>!w.min).sort((x,y)=>x.z-y.z);if(!L.length)return;const w=L[0];w.z=++UI.z;render();const el=document.querySelector(`.win[data-w="${w.id}"] .wbody`);if(el){el.tabIndex=-1;el.focus()}return}
  if(e.key==='Escape'&&!UI.pal&&!UI.menu&&!UI.nc&&!UI.clist&&!UI.showW&&!MP.el&&!(typing&&a.closest('.win')&&a.value)){const w=frontWin();if(w&&(!typing||a.closest('.win'))){e.preventDefault();e.stopImmediatePropagation();return closeWin(w.id)}}
  if(typing||e.metaKey||e.ctrlKey||e.altKey||UI.pal||UI.menu)return;
  if(gPend&&Date.now()-gPend<1500){gPend=0;const app=GOTO[e.key.toLowerCase()];if(app&&APPS[app]){e.preventDefault();return openWin(app)}return}
  if(e.key==='g'||e.key==='G'){gPend=Date.now();return}
  if(e.key==='?'){e.preventDefault();return helpKeys()}
  if(e.key==='/'){const w=frontWin(),el=w&&document.querySelector(`.win[data-w="${w.id}"] input[type=search], .win[data-w="${w.id}"] #cq, .win[data-w="${w.id}"] .tool input.in`);if(el){e.preventDefault();el.focus();el.select&&el.select()}else{e.preventDefault();openPal()}}},true);

/* Hors ligne : l'appli s'installe (manifeste) et reste utilisable sans réseau (service worker). */
addEventListener('offline',()=>toast('Hors ligne : vous pouvez continuer, tout est gardé dans ce navigateur.'));
addEventListener('online',()=>toast('De nouveau en ligne.'));
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')&&!window.claude){addEventListener('load',()=>{navigator.serviceWorker.register('/adat-sw.js',{scope:'/'}).catch(()=>{})})}
