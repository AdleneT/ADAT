/* ----- Historique : Annuler / Rétablir ----- */
const U=[],R=[];
function commit(label,fn){if(!COMMIT_FREE&&S.roleDefs&&!can('write')){toast('Votre rôle est en lecture seule : modification impossible.');return}U.push({s:JSON.stringify(S),label});if(U.length>150)U.shift();R.length=0;fn(S);save();render()}
function prune(){UI.wins=UI.wins.filter(w=>{if(['folder','note','smart','file'].includes(w.app)){const d=S.desk.find(x=>x.id===w.arg);return d&&d.owner===S.me}if(w.app==='quote')return S.docs.some(x=>x.id===w.arg);if(w.app==='recv')return (S.recv||[]).some(x=>x.id===w.arg);if(w.app==='contact')return !!cOf(w.arg);if(w.app==='deal')return S.deals.some(x=>x.id===w.arg);if((w.app==='quote'||w.app==='recv'||w.app==='sign')&&!can('seeInv'))return false;if(['docs','dash','store'].includes(w.app)&&!APPS[w.app])return false;if(w.app==='sign')return S.docs.some(x=>x.id===w.arg);if(MODS[w.app])return !!S.mods[w.app];return true})}
function undo(){if(!U.length)return toast('Rien à annuler');const e=U.pop();R.push({s:JSON.stringify(S),label:e.label});S=JSON.parse(e.s);prune();save();render();toast('Annulé : '+e.label)}
function redo(){if(!R.length)return toast('Rien à rétablir');const e=R.pop();U.push({s:JSON.stringify(S),label:e.label});S=JSON.parse(e.s);prune();save();render();toast('Rétabli : '+e.label)}

