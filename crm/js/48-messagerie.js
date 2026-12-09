/* ----- Messagerie ----- */
const CICO='<svg class="ico" viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 4C9.1 4 4 8.9 4 15.2c0 3.3 1.4 6.2 3.7 8.2v4.1l3.8-2.1c1.4.4 2.9.6 4.5.6 6.9 0 12-4.9 12-11.2S22.9 4 16 4Zm-5.8 13.3 3.4-5.4 3.2 2.4 3.6-2.4-3.4 5.4-3.2-2.4-3.6 2.4Z"/></svg>';
const pk=(a,b)=>[a,b].sort().join('-');
const convs=()=>[{id:'grp',nom:'Équipe',sub:TEAM.map(t=>t.nom).join(', ')}].concat(TEAM.filter(t=>t.id!==S.me).map(t=>({id:pk(S.me,t.id),nom:t.nom,sub:'Message privé',other:t.id})));
const thread=id=>CHAT[id]||(CHAT[id]={u:0,m:[]});
const cv=id=>convs().find(c=>c.id===id);
const cav=c=>c.id==='grp'?'<span class="av grp" aria-hidden="true">É</span>':av(c.other);
const totalUnread=()=>convs().reduce((s,c)=>s+(thread(c.id).u||0),0);
const maxTabs=()=>innerWidth<700?1:Math.max(1,Math.min(3,Math.floor((innerWidth-300)/300)));
function openConv(id){UI.clist=false;let o=UI.open.find(x=>x.id===id);if(!o){o={id,min:false};UI.open.unshift(o);UI.open=UI.open.slice(0,maxTabs())}else{o.min=false;UI.open=[o].concat(UI.open.filter(x=>x!==o))}thread(id).u=0;save();renderChat();setTimeout(()=>{const i=$(`[data-cv="${id}"] input`);i&&i.focus()},20)}
function closeConv(id){UI.open=UI.open.filter(x=>x.id!==id);renderChat()}
const REPLIED=new Set();
const REPLIES=['Noté, merci !','Parfait, je regarde ça.','Top, dis-moi si tu as besoin de moi.','Bien reçu.'];
function sendMsg(id,t){thread(id).m.push({w:S.me,t});save();renderChat();{const c0=cv(id);mentionNotify(t,'Message'+(c0?' · '+c0.nom:''),null)}
  const c=cv(id);const who=c&&c.other?c.other:TEAM.find(x=>x.id!==S.me).id;
  if(!REPLIED.has(id)){REPLIED.add(id);setTimeout(()=>{thread(id).m.push({w:who,t:REPLIES[REPLIED.size%REPLIES.length]});const o=UI.open.find(x=>x.id===id);if(!o||o.min)thread(id).u=(thread(id).u||0)+1;save();renderChat()},1400)}}
function renderChat(){const bar=$('#cbar');const tu=totalUnread();const CV=convs();
  let L=bar.querySelector('.ctab.list');
  if(!L){L=document.createElement('section');L.className='ctab list';bar.append(L)}
  L.innerHTML=`<button class="chead" type="button" data-clist aria-expanded="${UI.clist}">${CICO}<b>Messagerie</b>${tu?`<span class="cnt">${tu}</span>`:''}</button>`+(UI.clist?`<ul class="clist">${CV.map(c=>{const m=thread(c.id).m;const last=m.length?m[m.length-1]:null;return `<li><button type="button" data-conv="${c.id}">${cav(c)}<span class="nm"><b>${esc(c.nom)}</b><small>${last?esc((last.w===S.me?'Vous : ':'')+last.t):esc(c.sub)}</small></span>${thread(c.id).u?`<span class="cnt">${thread(c.id).u}</span>`:''}</button></li>`}).join('')}</ul>`:'');
  const keep=new Set(UI.open.map(o=>o.id));bar.querySelectorAll('[data-cv]').forEach(el=>{if(!keep.has(el.dataset.cv))el.remove()});
  UI.open.forEach((o,i)=>{let el=bar.querySelector(`[data-cv="${o.id}"]`);const c=cv(o.id);if(!c)return;
    if(!el){el=document.createElement('section');el.className='ctab';el.dataset.cv=o.id;el.setAttribute('aria-label','Discussion '+c.nom);
      el.innerHTML=`<div class="chead" role="button" tabindex="0" data-cmin="${o.id}">${cav(c)}<b>${esc(c.nom)}</b><span class="u"></span><button class="cx" type="button" data-cclose="${o.id}" aria-label="Fermer la discussion">✕</button></div><div class="cbody"><div class="msgs"></div><form><input placeholder="Aa" aria-label="Message à ${esc(c.nom)}"><button>Envoyer</button></form></div>`;
      el.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const inp=el.querySelector('input');const t=inp.value.trim();if(!t)return;inp.value='';sendMsg(o.id,t)});
      el.addEventListener('focusin',()=>{if(thread(o.id).u){thread(o.id).u=0;save();renderChat()}});bar.append(el)}
    el.style.order=i+1;el.classList.toggle('min',o.min);const u=thread(o.id).u;el.classList.toggle('unr',!!u&&o.min);el.querySelector('.u').innerHTML=u?`<span class="cnt">${u}</span>`:'';
    const m=el.querySelector('.msgs');let last='';m.innerHTML=thread(o.id).m.map(x=>{const me=x.w===S.me;const hd=!me&&o.id==='grp'&&x.w!==last?`<div class="who">${esc(tm(x.w).nom)}</div>`:'';last=x.w;return hd+`<div class="bub${me?' me':''}">${mentionHTML(x.t)}</div>`}).join('')||'<div class="who">Démarrez la discussion.</div>';m.scrollTop=m.scrollHeight});
  L.style.order=0}

