/* ----- Plusieurs bureaux ----- */
const deskCount=()=>Math.max(1,pref().desks||1);
function goDesk(i,dir){const n=deskCount();if(i<0||i>=n)return;if(i===UI.desk)return;const d=$('#desk');const fromRight=dir!=null?dir>0:i>UI.desk;UI.desk=i;UI.sel=null;render();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.remove('slide-l','slide-r');void d.offsetWidth;d.classList.add(fromRight?'slide-l':'slide-r')}}
function renderSpaces(){let el=$('#spaces');if(!el){el=document.createElement('div');el.id='spaces';el.className='spaces';document.body.append(el)}const n=deskCount();
  el.innerHTML=`${n>1?`<button class="sb" data-cmd="desk-prev" aria-label="Bureau précédent" ${UI.desk===0?'disabled':''}>‹</button>`:''}${[...Array(n)].map((_,i)=>`<button class="dot${i===UI.desk?' on':''}" data-cmd="desk-go:${i}" aria-label="Bureau ${i+1}" aria-current="${i===UI.desk}"></button>`).join('')}${n>1?`<button class="sb" data-cmd="desk-next" aria-label="Bureau suivant" ${UI.desk===n-1?'disabled':''}>›</button>`:''}<button class="sb" data-cmd="desk-add" aria-label="Ajouter un bureau" title="Ajouter un bureau">+</button>`}
let wheelAcc=0,wheelT=0;
addEventListener('wheel',e=>{if(UI.locked||e.target.closest('.win,.wcol,.menu,.nc,.cbar,.dock'))return;if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;wheelAcc+=e.deltaX;clearTimeout(wheelT);wheelT=setTimeout(()=>wheelAcc=0,220);
  if(wheelAcc>120){wheelAcc=0;goDesk(UI.desk+1,1)}else if(wheelAcc<-120){wheelAcc=0;goDesk(UI.desk-1,-1)}},{passive:true});
let tsx=null;addEventListener('touchstart',e=>{if(e.target.closest('.win,.wcol,.dock,.cbar,.postit,.icon'))return tsx=null;tsx=[e.touches[0].clientX,e.touches[0].clientY]},{passive:true});
addEventListener('touchend',e=>{if(!tsx)return;const t=e.changedTouches[0],dx=t.clientX-tsx[0],dy=t.clientY-tsx[1];tsx=null;if(innerWidth<700&&dx>0&&UI.desk===0)return;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)goDesk(UI.desk+(dx<0?1:-1),dx<0?1:-1)},{passive:true});

