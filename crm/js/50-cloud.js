/* ----- Cloud ADAT (Supabase) : un compte par membre et données partagées, avec repli dans le navigateur -----
   Activé quand le préréglage fournit cloud:{url,key,ws} (clé publishable ou anon, jamais la clé secrète).
   Chaque rubrique de S (contacts, affaires, tâches…) et le chat sont une ligne de la table adat_docs ;
   les fichiers du bureau vont dans le bucket privé adat-files. Les droits (admin, membre, lecture) sont
   appliqués par la base (supabase/*.sql). Hors ligne, tout reste dans le navigateur et repart ensuite ;
   deux personnes qui modifient la même rubrique sont fusionnées élément par élément (par id). */
const CC=(PRE&&PRE.cloud)||null;
if(CC&&CC.url&&CC.key&&CC.ws)CLOUD=(()=>{
  const BASE=CC.url.replace(/\/+$/,''),WS=CC.ws,SK='adat-cloud:'+WS,LOCAL=['me','v'],enc=encodeURIComponent;
  const rd=k=>{try{return JSON.parse(localStorage.getItem(SK+k))}catch(e){return null}},wr=(k,v)=>{try{v==null?localStorage.removeItem(SK+k):localStorage.setItem(SK+k,JSON.stringify(v))}catch(e){}};
  let sess=rd(':session'),st=rd(':sync')||{},base=st.base||{},cursor=st.cursor||null,RK=new Set(st.rk||[]),rbase=st.rbase||{},rpos=st.rpos||{},rcursor=st.rcursor||null,member=rd(':member'),role=rd(':role')||'membre',ups=rd(':up')||[];
  let mfa=null,busy=false,again=false,tmr=null,lerr='',typed='',state='ok',deferred=false,warned=false,lastOk=null,ro=false;
  const C={get member(){return sess&&member||null},get needLogin(){return !sess||!member||!!mfa},get role(){return role}};
  const keep=()=>wr(':sync',{base,cursor,rk:[...RK],rbase,rpos,rcursor}),canWrite=()=>role!=='lecture';
  const fail=(m,o)=>Object.assign(new Error(m),o||{});
  /* Niveau de la connexion (aal2 = mot de passe + code). Les admins doivent être en aal2 (supabase/006). */
  const aal=()=>{try{return JSON.parse(atob(sess.at.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).aal||'aal1'}catch(e){return 'aal1'}};
  const blocked=()=>role==='admin'&&aal()!=='aal2';
  /* --- Authentification (Supabase Auth, e-mail + mot de passe) --- */
  async function auth(grant,body){let r;try{r=await fetch(BASE+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{apikey:CC.key,'Content-Type':'application/json'},body:JSON.stringify(body)})}catch(e){throw fail('Pas de connexion au serveur.',{net:true})}
    const j=await r.json().catch(()=>({}));if(!r.ok)throw fail(/invalid/i.test(j.error_description||j.msg||j.error||'')?'E-mail ou mot de passe incorrect.':(j.error_description||j.msg||'Connexion refusée.'),{status:r.status});
    return setSess(j,grant==='password'?0:1)}
  function setSess(j,store){sess={at:j.access_token,rt:j.refresh_token,exp:j.expires_at||Math.floor(Date.now()/1000)+(j.expires_in||3600),email:(j.user&&j.user.email||sess&&sess.email||'').toLowerCase()};if(store)wr(':session',sess);
    if(sock&&sock.readyState===1)sock.send(JSON.stringify({topic:TOPIC,event:'access_token',payload:{access_token:sess.at},ref:String(++ref)}));return sess}
  async function token(){if(!sess)throw fail('non connecté');if(sess.exp-60<Date.now()/1000){try{await auth('refresh_token',{refresh_token:sess.rt})}catch(e){if(!e.net)expired();throw e}}return sess.at}
  function expired(){sess=null;wr(':session',null);stopRT();if(!UI.locked)lockTo(S.me);else renderLock();toast('Session expirée, reconnectez-vous.')}
  async function call(url,opt={}){const t=await token();let r;try{r=await fetch(url,{...opt,headers:{apikey:CC.key,Authorization:'Bearer '+t,...(opt.headers||{})}})}catch(e){throw fail('hors ligne',{net:true})}
    if(r.status===401){expired();throw fail('session expirée')}return r}
  async function api(path,opt={}){const r=await call(BASE+'/rest/v1/'+path,{...opt,headers:{'Content-Type':'application/json',...(opt.headers||{})}});
    if(!r.ok){const j=await r.json().catch(()=>({}));throw fail(j.message||('Cloud : erreur '+r.status),{status:r.status})}const tx=await r.text();return tx?JSON.parse(tx):null}
  const rpc=(fn,args)=>api('rpc/'+fn,{method:'POST',body:JSON.stringify(args||{})});
  /* --- État local découpé en rubriques ---
     Rubriques « réglages » (marque, entreprise, rôles…) : une ligne adat_docs chacune.
     Listes de fiches (contacts, affaires, tâches, factures, projets…) : une ligne adat_records par fiche,
     dès que l'espace a été migré (supabase/005) ; la liste des rubriques en fiches vient du serveur (rec_keys). */
  const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x),J=x=>x===undefined?undefined:JSON.stringify(x);
  const gmSubs=()=>[...RK].filter(k=>k.startsWith('gm.')).map(k=>k.slice(3));
  const keys=()=>Object.keys(S).filter(k=>!LOCAL.includes(k)&&!RK.has(k)).concat('_chat');
  const get=k=>{if(k==='_chat')return CHAT;if(k==='gm'&&isObj(S.gm)){const o={...S.gm};gmSubs().forEach(s=>delete o[s]);return o}return S[k]};
  const put=(k,v)=>{if(k==='_chat')CHAT=v;else if(k==='gm'&&isObj(v)){const keepSubs={};gmSubs().forEach(s=>{if(S.gm&&S.gm[s]!==undefined)keepSubs[s]=S.gm[s]});S.gm={...v,...keepSubs}}else if(!LOCAL.includes(k))S[k]=v};
  const lget=k=>k.startsWith('gm.')?(S.gm||{})[k.slice(3)]:S[k];
  const lput=(k,v)=>{if(k.startsWith('gm.')){if(!isObj(S.gm))S.gm={};S.gm[k.slice(3)]=v}else S[k]=v};
  /* Fusion à trois : b = dernière version synchronisée, l = locale, r = distante. */
  function merge(b,l,r){
    if(Array.isArray(l)&&Array.isArray(r)&&l.concat(r).every(x=>x&&typeof x==='object'&&x.id!=null)){
      const B=new Map((Array.isArray(b)?b:[]).filter(x=>x&&x.id!=null).map(x=>[x.id,J(x)])),L=new Map(l.map(x=>[x.id,x])),R=new Set(r.map(x=>x.id));
      const out=r.filter(x=>L.has(x.id)||!B.has(x.id)).map(x=>{const y=L.get(x.id);return y&&J(y)!==B.get(x.id)?(B.has(x.id)&&J(x)!==B.get(x.id)?merge(JSON.parse(B.get(x.id)),y,x):y):x});
      l.forEach((x,i)=>{if(!B.has(x.id)&&!R.has(x.id))out.splice(Math.min(i,out.length),0,x)});return out}
    if(isObj(l)&&isObj(r)){const bo=isObj(b)?b:{},o={...r};
      for(const k of new Set([...Object.keys(l),...Object.keys(bo)])){if(J(l[k])===J(bo[k]))continue;if(!(k in l)){delete o[k];continue}o[k]=k in r&&J(r[k])!==J(bo[k])?merge(bo[k],l[k],r[k]):l[k]}return o}
    return l}
  /* --- Synchronisation --- */
  const typing=()=>{const a=document.activeElement;return a&&(/INPUT|TEXTAREA|SELECT/.test(a.tagName)||a.isContentEditable)&&!a.closest('#lock')};
  function repaint(){if(typing()){deferred=true;return}deferred=false;saveLocal();if(!UI.locked){render();if(typeof renderChat==='function')renderChat()}}
  document.addEventListener('focusout',()=>setTimeout(()=>{if(deferred&&!typing())repaint()},50));
  /* Réglages de l'espace : rubriques en fiches, automatisations serveur, e-mails. */
  async function meta(){let w;try{w=(await api('adat_workspaces?id=eq.'+enc(WS)+'&select=rec_keys,server_auto,mail'))[0]}catch(e){if(e.net||e.status===401)throw e;w=null/* base pas encore migrée (005) */}
    if(w===undefined)throw fail('Accès à l’espace refusé.');if(!w)return;C.serverAuto=!!w.server_auto;C.mail=w.mail||null;
    const nk=(w.rec_keys||[]).filter(k=>!RK.has(k));if(!nk.length)return;
    /* Passage d'une rubrique en fiches : on garde les fiches créées ici hors ligne (absentes de la dernière version synchronisée). */
    nk.forEach(k=>{let old;try{old=k.startsWith('gm.')?(base.gm?JSON.parse(base.gm)[k.slice(3)]:undefined):(base[k]?JSON.parse(base[k]):undefined)}catch(e){}
      const was=new Set((Array.isArray(old)?old:[]).map(x=>x&&String(x.id))),arr=lget(k);
      if(old!==undefined&&Array.isArray(arr))keepNew[k]=new Set(arr.filter(x=>x&&!was.has(String(x.id))).map(x=>String(x.id)));
      RK.add(k);rbase[k]={};rpos[k]={};if(!k.startsWith('gm.'))delete base[k]});rcursor=null;keep()}
  const keepNew={};
  async function pull(){let q='adat_docs?ws=eq.'+enc(WS)+'&select=k,data,updated_at&order=updated_at.asc';
    if(cursor)q+='&updated_at=gt.'+enc(new Date(Date.parse(cursor)-5000).toISOString());
    const rows=await api(q);let ch=false;
    for(const r of rows){if(!cursor||r.updated_at>cursor)cursor=r.updated_at;if(RK.has(r.k))continue;const rs=J(r.data);if(base[r.k]===rs)continue;
      const cur=get(r.k),cs=J(cur);
      put(r.k,base[r.k]===undefined||cs===base[r.k]||cur===undefined||!canWrite()?r.data:merge(JSON.parse(base[r.k]),cur,r.data));base[r.k]=rs;ch=true}
    const n=rows.length+await pullRec(ch);keep();return n}
  /* Fiches : seules celles modifiées depuis la dernière synchro sont lues (1 000 par page). */
  function place(arr,P,x){const p=P[String(x.id)];let i=arr.findIndex(y=>P[String(y.id)]!=null&&P[String(y.id)]>p);arr.splice(i<0?arr.length:i,0,x)}
  async function pullRec(chDocs){if(!RK.size){if(chDocs)repaint();return 0}
    const full=!rcursor,fresh=new Set([...RK].filter(k=>!Object.keys(rbase[k]||{}).length)),seen={},since=full?'':'&updated_at=gt.'+enc(new Date(Date.parse(rcursor)-5000).toISOString());let off=0,n=0,ch=chDocs;
    for(;;){const rows=await api('adat_records?ws=eq.'+enc(WS)+'&select=k,id,data,pos,deleted,updated_at&order=updated_at.asc,k.asc,id.asc&limit=1000&offset='+off+since);
      for(const r of rows){if(!rcursor||r.updated_at>rcursor)rcursor=r.updated_at;if(!RK.has(r.k))continue;(seen[r.k]=seen[r.k]||new Set()).add(r.id);
        const B=rbase[r.k]||(rbase[r.k]={}),P=rpos[r.k]||(rpos[r.k]={});let arr=lget(r.k);if(!Array.isArray(arr)){arr=[];lput(r.k,arr)}
        const i=arr.findIndex(x=>String(x.id)===r.id);
        if(r.deleted){if(B[r.id]===undefined&&i<0)continue;if(i>=0)arr.splice(i,1);delete B[r.id];delete P[r.id];ch=true;continue}
        const rs=J(r.data);if(B[r.id]===rs&&P[r.id]===r.pos)continue;
        const loc=i>=0?arr[i]:undefined,ls=J(loc);
        const v=loc===undefined||B[r.id]===undefined||ls===B[r.id]||!canWrite()?r.data:merge(JSON.parse(B[r.id]),loc,r.data);
        const moved=P[r.id]!==r.pos;B[r.id]=rs;P[r.id]=r.pos;
        if(i>=0&&!moved)arr[i]=v;else{if(i>=0)arr.splice(i,1);place(arr,P,v)}ch=true}
      n+=rows.length;if(rows.length<1000)break;off+=1000}
    /* Première lecture complète : le serveur fait foi (les données de démonstration locales ne partent pas en base). */
    if(full)for(const k of fresh){const arr=lget(k),sk=seen[k]||new Set(),kn=keepNew[k]||new Set();if(!Array.isArray(arr))continue;
      const f=arr.filter(x=>x&&(sk.has(String(x.id))||kn.has(String(x.id))));if(f.length!==arr.length){lput(k,f);ch=true}delete keepNew[k]}
    if(ch)repaint();return n}
  /* Contrôle complet de temps en temps : une fiche devenue invisible (droits, fiche réservée) disparaît aussi ici. */
  async function reconcile(){if(!RK.size)return;const seen={};let off=0;
    for(;;){const rows=await api('adat_records?ws=eq.'+enc(WS)+'&deleted=is.false&select=k,id&order=k.asc,id.asc&limit=1000&offset='+off);rows.forEach(r=>{(seen[r.k]=seen[r.k]||new Set()).add(r.id)});if(rows.length<1000)break;off+=1000}
    let ch=false;for(const k of RK){const B=rbase[k]||{},arr=lget(k),S2=seen[k]||new Set();if(!Array.isArray(arr))continue;
      for(const id of Object.keys(B))if(!S2.has(id)){const i=arr.findIndex(x=>String(x.id)===id);if(i>=0&&J(arr[i])===B[id])arr.splice(i,1);delete B[id];delete (rpos[k]||{})[id];ch=true}}
    lastRec=Date.now();if(ch){keep();repaint()}}
  /* Envoi en lot ; si le serveur refuse (droits, facture émise…), on réessaie fiche par fiche et on rétablit celles refusées. */
  let refusedMsg='';
  async function batch(items,send,undo){if(!items.length)return [];try{await send(items);return items}catch(e){if(e.net||e.status===401)throw e}
    const ok=[];for(const it of items){try{await send([it]);ok.push(it)}catch(e){if(e.net||e.status===401)throw e;refusedMsg=refusedMsg||e.message;undo(it)}}return ok}
  async function push(){const rows=[];for(const k of keys()){const v=get(k);if(v===undefined)continue;const s=J(v);if(s!==base[k])rows.push({ws:WS,k,data:v,s})}
    const rec=[],del=[];
    for(const k of RK){const arr=lget(k);if(!Array.isArray(arr))continue;const B=rbase[k]||(rbase[k]={}),P=rpos[k]||(rpos[k]={}),here=new Set();
      /* Ordre : une fiche garde sa position tant qu'elle reste entre ses voisines ; sinon elle en prend une entre les deux. */
      let prev=-Infinity;arr.forEach((x,i)=>{if(!x||x.id==null)return;const id=String(x.id);here.add(id);let p=P[id];
        if(p==null||!(p>prev)){let nx=null;for(let j=i+1;j<arr.length;j++){const q=arr[j]&&P[String(arr[j].id)];if(q!=null&&q>prev){nx=q;break}}
          p=prev===-Infinity?(nx==null?1:nx-1):(nx==null?prev+1:(prev+nx)/2)}
        prev=p;const s=J(x);if(s!==B[id]||p!==P[id])rec.push({ws:WS,k,id,data:x,pos:p,deleted:false,s})});
      Object.keys(B).forEach(id=>{if(!here.has(id))del.push({k,id})})}
    if(!rows.length&&!rec.length&&!del.length)return;
    if(!canWrite()){rows.forEach(r=>{if(base[r.k]!==undefined)put(r.k,JSON.parse(base[r.k]))});rec.forEach(r=>undoRec(r));del.forEach(r=>undoRec(r));repaint();if(!ro){ro=true;toast('Accès en lecture seule : les modifications ne sont pas enregistrées.')}return}
    refusedMsg='';let fixed=false;
    const okDocs=await batch(rows,b=>api('adat_docs?on_conflict=ws,k',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(b.map(({s,...r})=>r))}),
      r=>{if(base[r.k]!==undefined){fixed=true;put(r.k,JSON.parse(base[r.k]))}else base[r.k]=r.s/* réglage local par défaut, jamais enregistré : refus silencieux */});
    okDocs.forEach(r=>{base[r.k]=r.s});
    for(let i=0;i<rec.length;i+=500){const ok=await batch(rec.slice(i,i+500),b=>api('adat_records?on_conflict=ws,k,id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(b.map(({s,...r})=>r))}),r=>{fixed=true;undoRec(r)});
      ok.forEach(r=>{rbase[r.k][r.id]=r.s;rpos[r.k][r.id]=r.pos})}
    const okDel=await batch(del,async b=>{const res=await api('adat_records?ws=eq.'+enc(WS)+'&k=eq.'+enc(b[0].k)+'&id=in.('+b.map(x=>'"'+String(x.id).replace(/"/g,'')+'"').join(',')+')',{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({deleted:true})});
        if((res||[]).length<b.length)throw fail('Suppression refusée par le serveur.',{status:403})},r=>{fixed=true;undoRec(r)});
    okDel.forEach(r=>{delete rbase[r.k][r.id];delete rpos[r.k][r.id]});
    keep();if(fixed){repaint();toast(refusedMsg||'Modification refusée par le serveur.')}}
  /* Rétablit une fiche telle que le serveur la connaît (ou la retire si elle n'y a jamais été). */
  function undoRec(r){const B=rbase[r.k]||{},arr=lget(r.k);if(!Array.isArray(arr))return;const i=arr.findIndex(x=>String(x.id)===r.id);
    if(B[r.id]!==undefined){const v=JSON.parse(B[r.id]);if(i>=0)arr[i]=v;else place(arr,rpos[r.k]||{},v)}else if(i>=0)arr.splice(i,1)}
  let lastRec=0;
  async function sync(){if(!sess||!member||blocked())return;if(busy){again=true;return}busy=true;
    try{await meta();await pull();await push();await flushUps();if(Date.now()-lastRec>600000)await reconcile();if(state!=='ok'&&warned)toast('Cloud : synchronisé');state='ok';warned=false;lastOk=new Date()}
    catch(e){state='err';console.warn('[ADAT cloud]',e);if(!warned&&sess){warned=true;toast(e.net?'Hors ligne : vos modifications restent sur cet appareil.':'Synchronisation impossible : '+e.message)}}
    busy=false;if(again){again=false;sync()}}
  C.dirty=()=>{clearTimeout(tmr);tmr=setTimeout(sync,700)};
  /* --- Temps réel (Supabase Realtime) : un changement d'un collègue déclenche une synchro immédiate --- */
  const TOPIC='realtime:adat-'+WS;let sock=null,hb=null,rtT=null,ref=0,live=false;
  function startRT(){if(sock||!sess||!member||!('WebSocket' in window))return;clearTimeout(rtT);
    try{sock=new WebSocket(BASE.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+enc(CC.key)+'&vsn=1.0.0')}catch(e){sock=null;return}
    const s=sock;s.onopen=async()=>{let t;try{t=await token()}catch(e){return s.close()}
      s.send(JSON.stringify({topic:TOPIC,event:'phx_join',payload:{config:{broadcast:{self:false},presence:{key:''},postgres_changes:[{event:'*',schema:'public',table:'adat_docs',filter:'ws=eq.'+WS},{event:'*',schema:'public',table:'adat_records',filter:'ws=eq.'+WS}],private:false},access_token:t},ref:String(++ref)}));
      hb=setInterval(()=>{if(s.readyState===1)s.send(JSON.stringify({topic:'phoenix',event:'heartbeat',payload:{},ref:String(++ref)}))},25000)};
    s.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(x){return}
      if(m.topic===TOPIC&&m.event==='phx_reply'&&m.payload)live=m.payload.status==='ok';
      if(m.event==='postgres_changes'){clearTimeout(tmr);tmr=setTimeout(sync,150)}
      if(m.event==='system'&&m.payload&&m.payload.status==='error')live=false};
    s.onclose=()=>{clearInterval(hb);if(sock===s)sock=null;live=false;if(sess&&member)rtT=setTimeout(startRT,5000)}}
  function stopRT(){clearTimeout(rtT);const s=sock;sock=null;live=false;if(s)try{s.close()}catch(e){}}
  /* --- Fichiers du bureau : bucket privé adat-files/<espace>/<id>, copie locale gardée --- */
  const fileUrl=k=>BASE+'/storage/v1/object/adat-files/'+enc(WS)+'/'+enc(k);
  async function flushUps(){if(!ups.length||!canWrite())return;for(const k of ups.slice()){const b=await idb('readonly',s=>s.get(k));
      if(b){const r=await call(fileUrl(k),{method:'POST',headers:{'x-upsert':'true','Content-Type':b.type||'application/octet-stream'},body:b});if(!r.ok&&r.status!==409)throw fail('Envoi du fichier refusé ('+r.status+')')}
      ups=ups.filter(x=>x!==k);wr(':up',ups)}}
  C.upFile=k=>{if(!sess||!canWrite())return;if(!ups.includes(k)){ups.push(k);wr(':up',ups)}C.dirty()};
  C.getFile=async k=>{if(!sess)return;try{const r=await call(BASE+'/storage/v1/object/authenticated/adat-files/'+enc(WS)+'/'+enc(k));if(!r.ok)return;const b=await r.blob();MEM.set(k,b);idb('readwrite',s=>s.put(b,k));return b}catch(e){}};
  C.delFile=k=>{ups=ups.filter(x=>x!==k);wr(':up',ups);if(sess&&canWrite())call(fileUrl(k),{method:'DELETE'}).catch(()=>{})};
  /* --- Connexion d'un membre --- */
  async function whoami(){const mm=await api('adat_members?ws=eq.'+enc(WS)+'&select=email,member,role');const me=(mm||[]).find(m=>m.email===sess.email);
    if(!me||!TEAM.some(t=>t.id===me.member))return null;member=me.member;role=me.role;wr(':member',member);wr(':role',role);return me}
  /* Double authentification (TOTP, gratuite dans Supabase Auth) */
  const fjson=async(path,opt={})=>{const r=await call(BASE+'/auth/v1/'+path,{...opt,headers:{'Content-Type':'application/json',...(opt.headers||{})}});const j=await r.json().catch(()=>({}));if(!r.ok)throw fail(/invalid|expired/i.test(j.msg||j.message||'')?'Code incorrect ou expiré.':(j.msg||j.message||'Erreur '+r.status));return j};
  const factors=async()=>((await fjson('user')).factors||[]).filter(f=>f.factor_type==='totp');
  async function verifyCode(fid,code){const c=await fjson('factors/'+fid+'/challenge',{method:'POST',body:'{}'});const j=await fjson('factors/'+fid+'/verify',{method:'POST',body:JSON.stringify({challenge_id:c.id,code:String(code).replace(/\s/g,'')})});setSess(j,1);return j}
  async function login(email,pw){email=typed=String(email||'').trim().toLowerCase();mfa=null;await auth('password',{email,password:pw});
    const f=(await factors()).find(x=>x.status==='verified');if(f){mfa={fid:f.id};return false}
    wr(':session',sess);return finish()}
  async function finish(){
    if(!await whoami()){sess=null;mfa=null;wr(':session',null);throw fail('Ce compte n’a pas accès à cet espace.')}
    if(blocked()){await second();return false}
    if(rd(':who')!==sess.email){base={};cursor=null;rbase={};rpos={};rcursor=null;RK.forEach(k=>{rbase[k]={};rpos[k]={}});keep()}wr(':who',sess.email);
    await meta();const n=await pull();if(!n&&canWrite())await push();S.me=member;saveLocal();startRT();return true}
  /* Admin connecté sans code : on demande le code, ou on fait activer la double authentification (obligatoire). */
  async function second(){const ff=await factors(),v=ff.find(f=>f.status==='verified');
    if(v){mfa={fid:v.id};return}
    for(const f of ff.filter(f=>f.status!=='verified'))await fjson('factors/'+f.id,{method:'DELETE'});
    const e2=await fjson('factors',{method:'POST',body:JSON.stringify({factor_type:'totp',friendly_name:'ADAT '+new Date().toISOString().slice(0,16)})});
    mfa={fid:e2.id,enroll:{qr:e2.totp.qr_code,secret:e2.totp.secret}}}
  C.logout=()=>{stopRT();sess=null;member=null;mfa=null;wr(':session',null);wr(':member',null);lerr='';lockTo(S.me)};
  C.loginHTML=()=>{const d=new Date();return `<div class="lock${lerr?' err':''}" role="dialog" aria-modal="true" aria-label="Connexion"><div class="lockin">
    <div class="lt">${d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</div><div class="ld">${esc(d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))}</div>
    <div class="lb2">${esc(S.brand)}</div>
    ${mfa&&mfa.enroll?`<div class="lhint" style="max-width:340px;margin:0 auto 10px"><b>Double authentification obligatoire pour les administrateurs.</b> Scannez ce QR code avec votre application d’authentification (Google Authenticator, 1Password, Authy…), puis saisissez le code affiché.</div>
      <img src="${esc(mfa.enroll.qr)}" alt="QR code à scanner" width="160" height="160" style="background:#fff;border-radius:12px;padding:6px;display:block;margin:0 auto 8px">
      <div class="lhint" style="margin-bottom:8px">Ou saisissez la clé : <code style="user-select:all;word-break:break-all">${esc(mfa.enroll.secret)}</code></div>`:''}
    ${mfa?`<form class="clog" data-cloudmfa><input name="code" inputmode="numeric" autocomplete="one-time-code" placeholder="Code à 6 chiffres" aria-label="Code de l’application d’authentification" required pattern="[0-9 ]{6,7}" autofocus><button type="submit">Valider</button></form><div class="lhint">Ouvrez votre application d’authentification (Google Authenticator, 1Password…) pour lire le code ADAT. <button type="button" class="ib" data-cloudout>Annuler</button></div>`:`<form class="clog" data-cloudlogin><input type="email" name="email" autocomplete="username" placeholder="E-mail" aria-label="E-mail" required value="${esc(typed||rd(':who')||'')}"><input type="password" name="pw" autocomplete="current-password" placeholder="Mot de passe" aria-label="Mot de passe" required><button type="submit">Se connecter</button></form>`}
    <div class="lerr" role="alert">${esc(lerr)}</div>
    ${mfa?'':'<div class="lhint">Votre compte est créé par l’administrateur de l’espace. Les données sont partagées avec votre équipe.</div>'}</div></div>`};
  C.lockHint=()=>`<div class="lhint">Connecté : ${esc(sess&&sess.email||'')} · <button type="button" class="ib" data-cloudout>Changer de compte</button></div>`;
  document.addEventListener('submit',async e=>{const f=e.target.closest('[data-cloudlogin]');if(!f)return;e.preventDefault();const b=f.querySelector('button'),fd=new FormData(f);b.disabled=true;b.textContent='Connexion…';
    try{const ok=await login(fd.get('email'),fd.get('pw'));lerr='';renderLock();if(ok)unlockSlide(member);else{const i=$('#lock [name=code]');if(i)i.focus()}}catch(x){lerr=x.message||'Connexion impossible.';renderLock()}});
  document.addEventListener('submit',async e=>{const f=e.target.closest('[data-cloudmfa]');if(!f)return;e.preventDefault();const b=f.querySelector('button');b.disabled=true;b.textContent='Vérification…';
    try{const en=mfa.enroll;await verifyCode(mfa.fid,new FormData(f).get('code'));mfa=null;const ok=await finish();lerr='';renderLock();if(ok){unlockSlide(member);if(en)setTimeout(()=>toast('Double authentification activée : le code sera demandé à chaque connexion.'),600)}}catch(x){lerr=x.message||'Code refusé.';renderLock()}});
  /* --- Réglages › Cloud : mon compte, équipe et historique (admin) --- */
  const ROLES={admin:'Admin',membre:'Membre',lecture:'Lecture seule'};
  const KN={rules:'Automatisations',inbox:'Messages clients',projets:'Projets',temps:'Temps',c:'Contacts',deals:'Affaires',tasks:'Tâches',events:'Agenda',docs:'Devis et factures',desk:'Bureaux',prefs:'Préférences',_chat:'Messagerie d’équipe',notifs:'Notifications',co:'Facturation',projects:'Projets'};
  const kn=k=>KN[k]||k,dt=s=>new Date(s).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  C.settingsHTML=()=>{const adm=role==='admin';setTimeout(fillPanels,0);
    return `<h4 style="margin-top:0">Mon compte</h4><div class="lst"><div class="row"><span>${esc(sess&&sess.email||'')}</span><span class="hint">${esc(ROLES[role]||role)} · ${state==='ok'?(live?'synchronisé en temps réel':'synchronisé')+(lastOk?' à '+lastOk.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''):'hors ligne, en attente'}</span></div></div>
    <form class="form" data-cloudform="pw" style="grid-template-columns:1fr 1fr 1fr;margin-top:10px"><label class="f">Mot de passe actuel<input class="in" type="password" name="p0" autocomplete="current-password" required></label><label class="f">Nouveau (10 caractères, majuscule, minuscule, chiffre)<input class="in" type="password" name="p1" autocomplete="new-password" minlength="10" required></label><label class="f">Confirmer<input class="in" type="password" name="p2" autocomplete="new-password" minlength="10" required></label><div><button class="btn p">Changer mon mot de passe</button> <button type="button" class="btn" data-cloudout>Se déconnecter</button></div></form>
    <h4>Double authentification</h4><div data-cloudpanel="mfa" class="hint">Chargement…</div>
    <h4>Connecter Claude (MCP)</h4><p class="hint">Un jeton personnel permet à Claude de lire et modifier ce CRM en votre nom, avec vos droits. Il expire tout seul (30, 90 ou 365 jours). Gardez-le secret comme un mot de passe ; vous pouvez le révoquer à tout moment.</p><div data-cloudpanel="mcp" class="hint">Chargement…</div>
    ${adm?`<h4>Équipe et accès</h4><p class="hint">Qui peut se connecter à cet espace, et avec quels droits. Le compte de connexion (e-mail et mot de passe provisoire) se crée dans Supabase, rubrique Authentication › Users.</p><div data-cloudpanel="team" class="hint">Chargement…</div>
    <h4>E-mails automatiques</h4><p class="hint">Envoyés par le serveur, même quand personne n’a ADAT ouvert (offre gratuite : jusqu’à 300 e-mails par jour).</p><div data-cloudpanel="mail" class="hint">Chargement…</div>
    <h4>Historique des versions</h4><p class="hint">Chaque fiche et chaque rubrique gardent leurs versions précédentes pendant 30 jours. Restaurer remplace la version actuelle pour toute l’équipe (elle reste elle-même dans l’historique). Une facture émise ne change jamais.</p><div data-cloudpanel="hist" class="hint">Chargement…</div>`:''}`};
  async function fillMfa(){const M=$('[data-cloudpanel="mfa"]');if(!M)return;
    try{const ff=await factors(),v=ff.find(f=>f.status==='verified');M.className='';
      M.innerHTML=v?`<div class="lst"><div class="row"><span>Activée : un code de votre application d’authentification est demandé à chaque connexion.</span>${role==='admin'?'<span class="hint">Obligatoire pour les administrateurs</span>':`<button class="btn" data-cloudact="mfa-off" data-id="${esc(v.id)}">Désactiver</button>`}</div></div>`
        :`<div class="lst"><div class="row"><span>Protégez votre compte : en plus du mot de passe, un code à 6 chiffres de votre téléphone (Google Authenticator, 1Password, Authy…).</span><button class="btn p" data-cloudact="mfa-on">Activer</button></div></div>`}
    catch(e){M.textContent='Impossible de charger : '+e.message}}
  const MCP=BASE+'/functions/v1/adat-mcp',mcpUrl=t=>MCP+'/'+t;
  const copyRow=(label,val)=>`<div class="row" style="flex-wrap:wrap;gap:8px"><span style="flex:1;min-width:240px"><b>${esc(label)}</b><br><code style="user-select:all;word-break:break-all;font-size:12px">${esc(val)}</code></span><button class="btn" data-cloudact="mcp-copy" data-url="${esc(val)}">Copier</button></div>`;
  async function fillMcp(fresh){const M=$('[data-cloudpanel="mcp"]');if(!M)return;
    try{const tt=(await rpc('adat_list_tokens',{w:WS}))||[];M.className='';const now=Date.now();
      M.innerHTML=`${fresh?`<p class="hint" style="margin-top:0"><b>Affiché une seule fois.</b> Dans Claude : Personnaliser › Connecteurs › Ajouter un connecteur personnalisé, nom « ADAT ».</p>
        <div class="lst">${copyRow('Méthode conseillée · adresse du serveur',MCP)}${copyRow('… et dans « En-têtes de requête » : Authorization',`Bearer ${fresh}`)}</div>
        <p class="hint">Si votre Claude ne propose pas « En-têtes de requête », collez plutôt ce lien complet comme adresse :</p><div class="lst">${copyRow('Lien complet (jeton dans l’adresse)',mcpUrl(fresh))}</div>`:''}
      <div class="lst">${tt.map(t=>{const exp=t.expires_at&&Date.parse(t.expires_at),dead=exp&&exp<now;return `<div class="row"><span>${esc(t.name)}<br><small class="hint">créé le ${esc(dt(t.created_at))} · ${t.last_used?'utilisé le '+esc(dt(t.last_used)):'jamais utilisé'} · ${exp?(dead?'<b style="color:var(--bad)">expiré</b>':'expire le '+esc(dt(t.expires_at))):''}</small></span><button class="btn" data-cloudact="mcp-rm" data-id="${esc(t.id)}">Révoquer</button></div>`}).join('')}
      <form class="row" data-cloudform="mcp" style="gap:8px;flex-wrap:wrap"><input class="in" name="name" placeholder="Nom du jeton, ex. Claude de ${esc(tm(member).nom)}" style="flex:1;min-width:180px"><select class="in" name="days" style="width:auto" aria-label="Durée"><option value="30">30 jours</option><option value="90" selected>90 jours</option><option value="365">1 an</option></select><button class="btn p">Créer un jeton</button></form></div>`}
    catch(e){M.textContent='Impossible de charger : '+e.message}}
  /* E-mails automatiques (admin) : réglages et derniers envois. */
  const MAILK=[['taches','Une tâche ou un jalon confié à un membre'],['matin','Résumé du matin : tâches et jalons du jour, de demain et en retard'],['relances','Relances : tâche « Relancer » pour chaque facture échue et devis sans réponse depuis 7 jours'],['clients','E-mails aux clients depuis Messages clients']];
  async function fillMail(){const M=$('[data-cloudpanel="mail"]');if(!M)return;
    try{const q=await api('adat_mail_queue?ws=eq.'+enc(WS)+'&select=kind,to_email,subject,created_at,sent_at,error,tries&order=created_at.desc&limit=12'),cfg=C.mail||{};M.className='';
      M.innerHTML=`<form data-cloudform="mail">${MAILK.map(([k,l])=>`<label class="tg"><input type="checkbox" name="${k}" ${cfg[k]!==false?'checked':''}><div>${esc(l)}</div></label>`).join('')}<button class="btn p">Enregistrer</button></form>
        <div class="lst" style="margin-top:10px">${q.map(m=>`<div class="row"><span>${esc(m.subject)}<br><small class="hint">à ${esc(m.to_email)} · ${esc(dt(m.created_at))}</small></span><span class="hint">${m.sent_at?'envoyé':m.error?('<span style="color:var(--bad)">'+esc(m.tries>=5?'échec : ':'nouvel essai : ')+esc(m.error.slice(0,80))+'</span>'):'en attente'}</span></div>`).join('')||'<div class="hint">Aucun e-mail pour l’instant.</div>'}</div>`}
    catch(e){M.textContent=/adat_mail_queue|404|schema cache/i.test(e.message)?'Disponible après l’installation de supabase/007.':'Impossible de charger : '+e.message}}
  C.mailClients=()=>!!(C.mail&&C.mail.clients!==false&&C.serverAuto);
  C.sendMail=async(to,subject,body,ref)=>{await rpc('adat_send_mail',{w:WS,p_to:to,p_subject:subject,p_body:body,p_ref:ref});
    call(BASE+'/functions/v1/adat-mail',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'}).catch(()=>{})};
  async function fillPanels(){fillMfa();fillMcp();fillMail();const T=$('[data-cloudpanel="team"]'),H=$('[data-cloudpanel="hist"]');if(!T&&!H)return;
    try{if(T){const mm=await api('adat_members?ws=eq.'+enc(WS)+'&select=email,member,role&order=created_at');
      const sel=(n,o,v)=>`<select class="in" name="${n}" style="width:auto">${o.map(([k,l])=>`<option value="${esc(k)}"${k===v?' selected':''}>${esc(l)}</option>`).join('')}</select>`,TM=TEAM.map(t=>[t.id,t.nom]),RL=Object.entries(ROLES);
      T.className='';T.innerHTML=`<div class="lst">${mm.map(m=>`<form class="row" data-cloudform="member" style="gap:8px;flex-wrap:wrap"><input type="hidden" name="email" value="${esc(m.email)}"><span style="flex:1;min-width:180px">${esc(m.email)}</span>${sel('member',TM,m.member)}${sel('role',RL,m.role)}<button class="btn">Enregistrer</button>${m.email===sess.email?'':`<button type="button" class="btn" data-cloudact="rm" data-email="${esc(m.email)}">Retirer</button>`}</form>`).join('')}
        <form class="row" data-cloudform="member" style="gap:8px;flex-wrap:wrap"><input class="in" type="email" name="email" placeholder="e-mail du nouveau membre" required style="flex:1;min-width:180px">${sel('member',TM,(TEAM.find(t=>!mm.some(m=>m.member===t.id))||TEAM[0]).id)}${sel('role',RL,'membre')}<button class="btn p">Ajouter</button></form></div>`}
      if(H){const hh=(await api('adat_docs_history?ws=eq.'+enc(WS)+'&select=id,k,saved_at,saved_by,replaced_at,replaced_by&order=replaced_at.desc&limit=60')).map(h=>({...h,lab:kn(h.k),act:'restore'}));
        if(RK.size)try{(await api('adat_records_history?ws=eq.'+enc(WS)+'&select=hid,k,deleted,saved_at,saved_by,replaced_at,replaced_by,t:data->>t,soc:data->>soc,name:data->>name,num:data->>num,nom:data->>nom&order=replaced_at.desc&limit=80'))
          .forEach(h=>hh.push({...h,id:h.hid,act:'restore-rec',lab:kn(h.k.replace(/^gm\./,''))+' · '+(h.soc||h.t||h.name||h.num||h.nom||'fiche')+(h.deleted?' (supprimée)':'')}))}catch(e){}
        hh.sort((a,b)=>String(b.replaced_at).localeCompare(String(a.replaced_at)));
        H.className='';H.innerHTML=hh.length?`<div class="lst">${hh.slice(0,100).map(h=>`<div class="row"><span><b>${esc(h.lab)}</b> · version du ${esc(dt(h.saved_at))}${h.saved_by?' ('+esc(h.saved_by)+')':''}<br><small class="hint">remplacée le ${esc(dt(h.replaced_at))}${h.replaced_by?' par '+esc(h.replaced_by):''}</small></span><button class="btn" data-cloudact="${h.act}" data-id="${h.id}" data-k="${esc(h.lab)}">Restaurer</button></div>`).join('')}</div>`:'<p class="hint">Aucune version précédente pour l’instant.</p>'}}
    catch(e){(T||H).textContent='Impossible de charger : '+e.message}}
  document.addEventListener('submit',async e=>{const f=e.target.closest('[data-cloudform]');if(!f)return;e.preventDefault();const fd=Object.fromEntries(new FormData(f));
    try{if(f.dataset.cloudform==='pw'){if(fd.p1!==fd.p2)return toast('Les deux mots de passe ne correspondent pas.');
        const r=await call(BASE+'/auth/v1/user',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:fd.p1,current_password:fd.p0})});const j=await r.json().catch(()=>({}));
        if(!r.ok)return toast(/reauth|recent/i.test(j.msg||j.message||'')?'Pour changer le mot de passe, déconnectez-vous puis reconnectez-vous d’abord.':(j.msg||j.message||'Mot de passe refusé.'));f.reset();toast('Mot de passe changé.')}
      else if(f.dataset.cloudform==='mfa'){await verifyCode(f.dataset.id,fd.code);toast('Double authentification activée.');fillMfa()}
      else if(f.dataset.cloudform==='mcp'){const t=await rpc('adat_create_token',{w:WS,p_name:fd.name||('Claude de '+tm(member).nom),p_days:+fd.days||90});fillMcp(t)}
      else if(f.dataset.cloudform==='mail'){await rpc('adat_set_mail',{w:WS,cfg:Object.fromEntries(MAILK.map(([k])=>[k,!!fd[k]]))});toast('Réglages des e-mails enregistrés.');await meta();fillMail()}
      else if(f.dataset.cloudform==='member'){await rpc('adat_set_member',{w:WS,p_email:fd.email,p_member:fd.member,p_role:fd.role});toast('Accès enregistré pour '+fd.email);fillPanels()}}
    catch(x){toast(x.message)}});
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-cloudact]');if(!b)return;
    try{if(b.dataset.cloudact==='mcp-copy'){try{await navigator.clipboard.writeText(b.dataset.url);toast('Lien copié.')}catch(x){toast('Sélectionnez le lien et copiez-le.')}return}
      if(b.dataset.cloudact==='mcp-rm'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer';return}await rpc('adat_revoke_token',{p_id:b.dataset.id});toast('Lien révoqué : Claude n’a plus accès.');return fillMcp()}
      if(b.dataset.cloudact==='mfa-on'){const M=$('[data-cloudpanel="mfa"]');b.disabled=true;
        for(const f of (await factors()).filter(f=>f.status!=='verified'))await fjson('factors/'+f.id,{method:'DELETE'});
        const e2=await fjson('factors',{method:'POST',body:JSON.stringify({factor_type:'totp',friendly_name:'ADAT '+new Date().toISOString().slice(0,16)})});
        M.innerHTML=`<div class="lst"><div class="row" style="align-items:flex-start;gap:16px;flex-wrap:wrap"><img src="${esc(e2.totp.qr_code)}" alt="QR code à scanner" width="168" height="168" style="background:#fff;border-radius:12px;padding:6px"><div style="flex:1;min-width:220px"><p style="margin-top:0">1. Scannez ce QR code avec votre application d’authentification.<br><small class="hint">Ou saisissez la clé : <code style="user-select:all">${esc(e2.totp.secret)}</code></small></p><form class="form" data-cloudform="mfa" data-id="${esc(e2.id)}" style="grid-template-columns:1fr auto"><label class="f">2. Code affiché<input class="in" name="code" inputmode="numeric" autocomplete="one-time-code" required pattern="[0-9 ]{6,7}"></label><div style="display:flex;align-items:end"><button class="btn p">Valider</button></div></form></div></div></div>`}
      else if(b.dataset.cloudact==='mfa-off'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer la désactivation';return}await fjson('factors/'+b.dataset.id,{method:'DELETE'});toast('Double authentification désactivée.');fillMfa()}
      else if(b.dataset.cloudact==='rm'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer le retrait';return}await rpc('adat_remove_member',{w:WS,p_email:b.dataset.email});toast('Accès retiré');fillPanels()}
      else if(b.dataset.cloudact==='restore-rec'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer';return}b.disabled=true;await sync();await rpc('adat_restore_record',{p_hid:+b.dataset.id});await sync();toast(b.dataset.k+' restauré');fillPanels()}
      else if(b.dataset.cloudact==='restore'){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Confirmer';return}b.disabled=true;await sync();await rpc('adat_restore',{hist_id:+b.dataset.id});await sync();toast(b.dataset.k+' restauré');fillPanels()}}
    catch(x){toast(x.message)}});
  document.addEventListener('click',e=>{if(!UI.locked&&e.target.closest('[data-cloudout]'))C.logout()});
  C.start=()=>{if(sess&&member){S.me=member;UI.lockUser=member;renderLock();sync();startRT();whoami().then(async me=>{if(!me&&sess){toast('Votre accès à cet espace a été retiré.');C.logout();return}
      if(me&&blocked()){await second();lerr='';lockTo(S.me);toast('Les administrateurs doivent désormais valider un code à chaque connexion.')}}).catch(()=>{})}
    setInterval(()=>{if(document.visibilityState==='visible'&&(!live||Date.now()-(lastOk||0)>60000))sync()},8000);
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){sync();startRT()}});addEventListener('online',()=>{sync();startRT()})};
  /* --- Chiffres en direct : la clé de l'API est dans un coffre côté serveur, la fonction adat-live fait l'appel --- */
  C.liveSet=(name,url,key)=>rpc('adat_set_live',{w:WS,p_name:name,p_url:url,p_key:key});
  C.liveDel=name=>rpc('adat_del_live',{w:WS,p_name:name});
  C.live=async name=>{const r=await call(BASE+'/functions/v1/adat-live',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ws:WS,name})});const j=await r.json().catch(()=>({}));if(!r.ok)throw fail(j.error||'erreur '+r.status);return j};
  C.merge=merge;C.sync=sync;
  return C})();

