/* ----- Fichiers : gardés dans le navigateur (IndexedDB, mémoire en secours) ----- */
const MEM=new Map(),URLS={};
let DBP;try{DBP=new Promise(res=>{const r=indexedDB.open(PRE?PRE.key+'-files':'crmos-master-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>res(null);r.onblocked=()=>res(null)})}catch(e){DBP=Promise.resolve(null)}
function idb(mode,fn){return DBP.then(db=>{if(!db)return undefined;return new Promise(res=>{try{const tx=db.transaction('f',mode);const rq=fn(tx.objectStore('f'));tx.oncomplete=()=>res(rq.result);tx.onerror=()=>res(undefined)}catch(e){res(undefined)}})})}
const putBlob=(k,b)=>{MEM.set(k,b);const p=idb('readwrite',s=>s.put(b,k));if(CLOUD)p.then(()=>CLOUD.upFile(k));return p};
const getBlob=k=>MEM.has(k)?Promise.resolve(MEM.get(k)):idb('readonly',s=>s.get(k)).then(b=>b||(CLOUD?CLOUD.getFile(k):b));
const delBlob=(k,localOnly)=>{MEM.delete(k);if(CLOUD&&!localOnly)CLOUD.delFile(k);return idb('readwrite',s=>s.delete(k))};
function hydrate(){document.querySelectorAll('[data-thumb],[data-pdf],[data-blob]').forEach(el=>{const id=el.dataset.thumb||el.dataset.pdf||el.dataset.blob;
  const set=u=>{if(el.dataset.blob){if(el.getAttribute('href')!==u)el.href=u}else if(el.getAttribute('src')!==u)el.src=u};
  if(URLS[id])return set(URLS[id]);getBlob(id).then(b=>{if(!b)return;URLS[id]=URLS[id]||URL.createObjectURL(b);set(URLS[id])})})}

