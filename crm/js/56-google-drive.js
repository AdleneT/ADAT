/* ----- Google Drive : un dossier du bureau peut être relié à un dossier Drive, ses fichiers s'affichent dans le dossier -----
   Tout se passe dans le navigateur, sans serveur ni script Google (la politique de sécurité n'autorise que nos scripts) :
   la connexion ouvre la page de consentement Google dans une fenêtre, qui revient sur /app/drive.html ; cette page dépose
   le jeton dans localStorage, d'où il est repris ici puis effacé. Le jeton (1 h) reste en mémoire de l'onglet (sessionStorage).
   Lecture seule : portée drive.metadata.readonly (noms, dates, liens) ; les fichiers s'ouvrent dans Google Drive.
   L'identifiant client OAuth vient du préréglage (PRE.drive.clientId) ou des réglages de l'instance (S.co.gdClient). */
const GD=(()=>{
  const API='https://www.googleapis.com/drive/v3/files',SCOPE='https://www.googleapis.com/auth/drive.metadata.readonly',FOLDER='application/vnd.google-apps.folder';
  const TK=(PRE?PRE.key:'crmos-master')+'-gdrive',RET='adat-gdrive-return',enc=encodeURIComponent;
  let tok=null,pending=null;const cache={};
  try{tok=JSON.parse(sessionStorage.getItem(TK))}catch(e){}
  const clientId=()=>String((S.co&&S.co.gdClient)||(PRE&&PRE.drive&&PRE.drive.clientId)||'').trim();
  const live=()=>!!(tok&&tok.at&&tok.exp-30000>Date.now());
  const keep=()=>{try{tok?sessionStorage.setItem(TK,JSON.stringify(tok)):sessionStorage.removeItem(TK)}catch(e){}};
  const redirect=()=>location.origin+'/app/drive.html';
  function connect(){const id=clientId();if(!id)return toast('Renseignez d’abord l’identifiant client Google.');
    pending=uid()+uid();try{localStorage.removeItem(RET)}catch(e){}
    const u='https://accounts.google.com/o/oauth2/v2/auth?client_id='+enc(id)+'&redirect_uri='+enc(redirect())+'&response_type=token&scope='+enc(SCOPE)+'&include_granted_scopes=true&state='+pending;
    const w=open(u,'adat-gdrive','popup,width=520,height=660');if(!w){pending=null;toast('La fenêtre Google a été bloquée : autorisez les fenêtres pour ce site.')}}
  /* Retour de la fenêtre Google : même origine, donc l'événement « storage » arrive ici. L'état doit être celui de la demande. */
  function back(raw){let r;try{r=JSON.parse(raw)}catch(e){return}try{localStorage.removeItem(RET)}catch(e){}
    if(!r||!pending||r.state!==pending)return;pending=null;
    if(r.error||!r.token){toast(r.error==='access_denied'?'Connexion à Google Drive annulée.':'Connexion à Google Drive refusée ('+(r.error||'sans jeton')+').');return}
    tok={at:r.token,exp:Date.now()+(+r.expires||3600)*1000};keep();for(const k in cache)delete cache[k];toast('Google Drive connecté.');renderWins()}
  addEventListener('storage',e=>{if(e.key===RET&&e.newValue)back(e.newValue)});
  function disconnect(){tok=null;keep();for(const k in cache)delete cache[k];renderWins()}
  async function get(url){if(!live())throw Object.assign(new Error('Session Google expirée : reconnectez Google Drive.'),{auth:true});let r;
    try{r=await fetch(url,{headers:{Authorization:'Bearer '+tok.at}})}catch(e){throw new Error('Pas de connexion à Google Drive.')}
    if(r.status===401){tok=null;keep();throw Object.assign(new Error('Session Google expirée : reconnectez Google Drive.'),{auth:true})}
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(r.status===404?'Dossier introuvable, ou ce compte Google n’y a pas accès.':r.status===403?'Accès refusé par Google Drive.':((j.error&&j.error.message)||'Google Drive : erreur '+r.status));return j}
  const one=id=>get(API+'/'+enc(id)+'?fields=id,name,mimeType&supportsAllDrives=true');
  /* Contenu d'un dossier (ou « Partagés avec moi »), gardé en mémoire : l'affichage lit le cache, le chargement relance le rendu. */
  function list(id,only){const k=(only?'d:':'a:')+id;let c=cache[k];if(c)return c;c=cache[k]={loading:true,files:[],err:''};
    const q=(id==='shared'?'sharedWithMe':"'"+id.replace(/['\\]/g,'')+"' in parents")+' and trashed=false'+(only?" and mimeType='"+FOLDER+"'":'');
    get(API+'?q='+enc(q)+'&fields='+enc('files(id,name,mimeType,modifiedTime,size,webViewLink)')+'&orderBy=folder,name_natural&pageSize=200&supportsAllDrives=true&includeItemsFromAllDrives=true')
      .then(j=>{c.files=j.files||[]},e=>{c.err=e.message}).then(()=>{c.loading=false;renderWins()});return c}
  const refresh=()=>{for(const k in cache)delete cache[k];renderWins()};
  const idFrom=v=>{v=String(v||'').trim();const m=v.match(/\/folders\/([\w-]{10,})/)||v.match(/[?&]id=([\w-]{10,})/)||v.match(/^([\w-]{10,})$/);return m?m[1]:''};
  return {FOLDER,clientId,live,connect,disconnect,list,one,refresh,idFrom,redirect,back};
})();
const gdUrl=id=>'https://drive.google.com/drive/folders/'+encodeURIComponent(id);
const gdKind=m=>m===GD.FOLDER?'Dossier':/document/.test(m)?'Docs':/spreadsheet|excel/.test(m)?'Sheets':/presentation|powerpoint/.test(m)?'Slides':/pdf/.test(m)?'PDF':/^image\//.test(m)?'Image':/word/.test(m)?'Word':/^video\//.test(m)?'Vidéo':'Fichier';
const gdCrumbs=(st,act)=>`<div class="gdpath">${st.map((p,i)=>i<st.length-1?`<button type="button" data-gd="${act}" data-i="${i}">${esc(p.name)}</button><span>›</span>`:`<b>${esc(p.name)}</b>`).join('')}</div>`;
/* Bloc affiché dans la fenêtre d'un dossier du bureau. */
function gdSection(f){const st=UI.gd=UI.gd||{},adm=can('settings'),id=GD.clientId();
  const head=`<h4 class="gdh"><span>Google Drive</span>${GD.live()?`<button type="button" class="gdlink" data-gd="off">Déconnecter</button>`:''}</h4>`;
  if(!id||st.cfg)return head+(adm?`<form class="form gdform" data-gdf="client"><label class="f">Identifiant client Google (OAuth, type « Application Web »)<input class="in" name="id" value="${esc(id)}" required placeholder="1234567890-xxxx.apps.googleusercontent.com" autocomplete="off" spellcheck="false"></label><div class="tool" style="margin:0"><button class="btn p sm">Enregistrer</button>${id?`<button type="button" class="btn sm" data-gd="cfg">Annuler</button>`:''}</div></form><p class="hint">À créer dans la console Google Cloud (API Google Drive activée), avec cette adresse de redirection autorisée : <b>${esc(GD.redirect())}</b></p>`:`<p class="hint">Google Drive n’est pas encore configuré : un administrateur doit renseigner l’identifiant client Google.</p>`);
  const cfg=adm?`<button type="button" class="gdlink" data-gd="cfg">Identifiant client</button>`:'';
  if(!f.gd&&!GD.live())return head+`<div class="gdbox"><p>Reliez ce dossier à un dossier Google Drive : ses fichiers s’affichent ici et s’ouvrent dans Drive. Accès en lecture seule.</p><div class="tool" style="margin:0"><button type="button" class="btn p sm" data-gd="on">Connecter Google Drive</button>${cfg}</div></div>`;
  if(!f.gd){const pk=st.pick&&st.pick.fid===f.id?st.pick:null;
    if(pk){const cur=pk.stack[pk.stack.length-1],L=cur.id==='home'?{files:[{id:'root',name:'Mon Drive'},{id:'shared',name:'Partagés avec moi'}]}:GD.list(cur.id,true);
      return head+`<div class="gdbox">${gdCrumbs(pk.stack,'pickup')}${L.loading?'<p class="hint">Chargement…</p>':L.err?`<p class="hint gderr">${esc(L.err)}</p>`:L.files.length?`<div class="lst">${L.files.map(x=>`<div class="row click" data-gd="pickin" data-id="${esc(x.id)}" data-name="${esc(x.name)}"><span>${esc(x.name)}</span><small>Ouvrir ›</small></div>`).join('')}</div>`:'<p class="hint">Aucun sous-dossier ici.</p>'}
        <div class="tool" style="margin:10px 0 0">${!['home','shared'].includes(cur.id)?`<button type="button" class="btn p sm" data-gd="pickok" data-id="${f.id}">Relier « ${esc(cur.name)} »</button>`:''}<button type="button" class="btn sm" data-gd="pickx">Annuler</button></div></div>`}
    return head+`<div class="gdbox"><form class="gdrow" data-gdf="link" data-id="${f.id}"><input class="in" name="u" required placeholder="Collez le lien d’un dossier Google Drive" aria-label="Lien du dossier Google Drive"><button class="btn p sm">Relier</button></form><div class="tool" style="margin:8px 0 0"><button type="button" class="btn sm" data-gd="pick" data-id="${f.id}">Parcourir mon Drive</button>${cfg}</div></div>`}
  /* Dossier relié : on peut descendre dans ses sous-dossiers (fil d'Ariane propre à chaque dossier du bureau). */
  const path=(st.path=st.path||{})[f.id]=(st.path[f.id]&&st.path[f.id][0].id===f.gd.id)?st.path[f.id]:[{id:f.gd.id,name:f.gd.name}],cur=path[path.length-1];
  const bar=`<div class="tool" style="margin:10px 0 0"><a class="btn sm" href="${gdUrl(cur.id)}" target="_blank" rel="noopener">Ouvrir dans Drive</a>${GD.live()?`<button type="button" class="btn sm" data-gd="refresh">Actualiser</button>`:''}<button type="button" class="btn sm" data-gd="unlink" data-id="${f.id}">Délier</button></div>`;
  if(!GD.live())return head+`<div class="gdbox">${gdCrumbs(path,'up:'+f.id)}<p class="hint">Dossier relié. Connectez Google Drive pour afficher ses fichiers.</p><div class="tool" style="margin:0"><button type="button" class="btn p sm" data-gd="on">Connecter Google Drive</button></div>${bar}</div>`;
  const L=GD.list(cur.id);
  return head+`<div class="gdbox">${gdCrumbs(path,'up:'+f.id)}${L.loading?'<p class="hint">Chargement…</p>':L.err?`<p class="hint gderr">${esc(L.err)}</p>`:L.files.length?`<div class="lst gdfiles">${L.files.map(x=>x.mimeType===GD.FOLDER
    ?`<div class="row click" data-gd="in:${f.id}" data-id="${esc(x.id)}" data-name="${esc(x.name)}"><span><i class="gdk">Dossier</i>${esc(x.name)}</span><small>Ouvrir ›</small></div>`
    :`<a class="row click" href="${esc(/^https:\/\//.test(x.webViewLink||'')?x.webViewLink:gdUrl(cur.id))}" target="_blank" rel="noopener"><span><i class="gdk">${gdKind(x.mimeType)}</i>${esc(x.name)}</span><small>${x.size?fsize(+x.size)+' · ':''}${x.modifiedTime?fday(x.modifiedTime.slice(0,10)):''}</small></a>`).join('')}</div>`:'<p class="hint">Ce dossier Drive est vide.</p>'}${bar}</div>`}
{const base=VIEWS.folder;VIEWS.folder=w=>{const h=base(w),f=S.desk.find(x=>x.id===w.arg);return f?h+gdSection(f):h}}
/* Clics et formulaires du bloc Drive, pris avant les gestionnaires généraux. */
document.addEventListener('click',e=>{const el=e.target.closest('[data-gd]');if(!el)return;e.preventDefault();e.stopPropagation();
  const st=UI.gd=UI.gd||{},[c,arg]=el.dataset.gd.split(':'),d=el.dataset;
  if(c==='on')return GD.connect();if(c==='off')return GD.disconnect();if(c==='refresh')return GD.refresh();
  if(c==='cfg'){st.cfg=!st.cfg;return renderWins()}
  if(c==='pick'){st.pick={fid:d.id,stack:[{id:'home',name:'Google Drive'}]};return renderWins()}
  if(c==='pickx'){st.pick=null;return renderWins()}
  if(c==='pickin'&&st.pick){st.pick.stack.push({id:d.id,name:d.name});return renderWins()}
  if(c==='pickup'&&st.pick){st.pick.stack.length=+d.i+1;return renderWins()}
  if(c==='pickok'&&st.pick){const cur=st.pick.stack[st.pick.stack.length-1];st.pick=null;return gdLink(d.id,cur.id,cur.name)}
  if(c==='in'){(st.path[arg]=st.path[arg]||[]).push({id:d.id,name:d.name});return renderWins()}
  if(c==='up'&&st.path&&st.path[arg]){st.path[arg].length=+d.i+1;return renderWins()}
  if(c==='unlink'){if(st.path)delete st.path[d.id];return commit('Délier le dossier Google Drive',s=>{const f=s.desk.find(x=>x.id===d.id);if(f)delete f.gd})}},true);
function gdLink(fid,id,name){commit('Relier un dossier Google Drive',s=>{const f=s.desk.find(x=>x.id===fid);if(f)f.gd={id,name}});toast('Dossier relié à « '+name+' ».')}
document.addEventListener('submit',e=>{const f=e.target.closest('[data-gdf]');if(!f)return;e.preventDefault();e.stopImmediatePropagation();const v=Object.fromEntries(new FormData(f));
  if(f.dataset.gdf==='client'){if(!can('settings'))return toast('Réservé aux administrateurs.');const id=String(v.id||'').trim();if(!/^[\w.-]+\.apps\.googleusercontent\.com$/.test(id))return toast('Identifiant client Google invalide : il se termine par .apps.googleusercontent.com');
    (UI.gd=UI.gd||{}).cfg=false;return commit('Configurer Google Drive',s=>{s.co=s.co||{};s.co.gdClient=id})}
  if(f.dataset.gdf==='link'){const id=GD.idFrom(v.u);if(!id)return toast('Ce lien n’est pas celui d’un dossier Google Drive.');const fid=f.dataset.id;
    GD.one(id).then(x=>{if(x.mimeType!==GD.FOLDER)return toast('Ce lien pointe vers un fichier : collez le lien d’un dossier.');gdLink(fid,x.id,x.name)},err=>{toast(err.message);renderWins()})}},true);
