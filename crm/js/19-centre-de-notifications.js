/* ----- Centre de notifications ----- */
function notify(t,sub,open,ic){if(!S.notifs)S.notifs=[];const n={id:uid(),u:S.me,t,s:sub||'',at:nowIso(),open:open||null,ic:ic||'bell',read:false};S.notifs.push(n);if(S.notifs.length>80)S.notifs.splice(0,S.notifs.length-80);save();
  if(!UI.nc){const b=document.createElement('div');b.className='banner';b.setAttribute('role','status');b.innerHTML=`<b>${esc(t)}</b>${sub?`<span>${esc(sub)}</span>`:''}`;b.onclick=()=>{b.remove();if(n.open)openWin(n.open.app,n.open.arg)};document.body.append(b);setTimeout(()=>b.classList.add('out'),4200);setTimeout(()=>b.remove(),4700)}
  renderMB();if(UI.nc)renderNC()}
const myNotifs=()=>(S.notifs||[]).filter(n=>n.u===S.me);
function renderNC(){let p=$('#nc');if(!UI.nc){if(p)p.remove();return}document.querySelectorAll('.banner').forEach(b=>b.remove());if(!p){p=document.createElement('aside');p.id='nc';p.className='nc';p.setAttribute('aria-label','Centre de notifications');document.body.append(p)}
  const L=myNotifs().slice().reverse();const today=dPlus(0);
  const ev=S.events.filter(e=>e.d===today).sort((a,b)=>a.h.localeCompare(b.h));
  p.innerHTML=`<header><h3>Notifications</h3>${L.length?'<button class="ib" data-cmd="nc-clear">Tout effacer</button>':''}</header>
  <section class="ncday"><b>Aujourd’hui</b><span>${ev.length?ev.map(e=>esc(e.h+' '+e.t)).join(' · '):'Aucun rendez-vous'}${lateCount()?` · ${lateCount()} tâche${lateCount()>1?'s':''} en retard`:''}</span></section>
  ${L.map(n=>`<button class="ncn${n.read?'':' new'}" data-cmd="nc-open" data-id="${n.id}"><b>${esc(n.t)}</b>${n.s?`<span>${esc(n.s)}</span>`:''}<small>${tShort(n.at)}</small></button>`).join('')||'<div class="empty">Rien de nouveau.</div>'}`;
  myNotifs().forEach(n=>n.read=true);save();setTimeout(renderMB,0)}
function dailyDigest(){const k='dg-'+S.me+'-'+dPlus(0);if((S.notifs||[]).some(n=>n.key===k))return;const ev=S.events.filter(e=>e.d===dPlus(0)).length,lt=lateCount(),un=RULES.unpaid.items().filter(d=>d.due&&d.due<dPlus(0)).length;
  if(!ev&&!lt&&!un)return;notify('Votre journée',[ev?ev+' rendez-vous':'',lt?lt+' tâche'+(lt>1?'s':'')+' en retard':'',un?un+' facture'+(un>1?'s':'')+' en retard de paiement':''].filter(Boolean).join(' · '),{app:'tasks'});S.notifs[S.notifs.length-1].key=k;save()}

