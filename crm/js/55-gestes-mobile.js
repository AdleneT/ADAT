/* ----- Téléphone : page des widgets au balayage, comme l'écran du jour de l'iPhone ----- */
/* Balayer vers la droite sur l'accueil fait glisser les widgets depuis la gauche, sous le doigt ;
   balayer vers la gauche sur les widgets ramène au bureau. Un seul axe : un geste vertical laisse défiler la page. */
const isPhone=()=>innerWidth<700;
let WG=null;
function wgSet(x,anim){const c=$('#desk .wcol');if(!c)return;c.style.transition=anim?'transform .3s cubic-bezier(.2,.8,.2,1)':'none';c.style.transform=x==null?'':`translateX(${x}px)`}
function wgOpen(){UI.showW=true;document.body.classList.add('showw');wgSet(0,true);setTimeout(()=>wgSet(null),320)}
function wgClose(){wgSet(-innerWidth,true);setTimeout(()=>{hideW();wgSet(null)},300)}
addEventListener('touchstart',e=>{WG=null;if(!isPhone()||UI.locked||e.touches.length>1)return;
  const inW=e.target.closest('.wcol');
  if(UI.showW){if(!inW||e.target.closest('input,textarea,select,.kan,table'))return}
  else{if(!e.target.closest('#desk')||e.target.closest('.postit,textarea,input'))return;if(UI.desk>0||!pref().widgets.length)return}
  WG={x:e.touches[0].clientX,y:e.touches[0].clientY,t:Date.now(),open:!UI.showW,axis:null,dx:0}},{passive:true});
addEventListener('touchmove',e=>{if(!WG)return;const t=e.touches[0],dx=t.clientX-WG.x,dy=t.clientY-WG.y;
  if(!WG.axis){if(Math.hypot(dx,dy)<10)return;WG.axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y';if(WG.axis==='y'){WG=null;return}
    if(WG.open&&dx<0||!WG.open&&dx>0){WG=null;return}
    if(WG.open){UI.showW=true;document.body.classList.add('showw')}}
  if(e.cancelable)e.preventDefault();WG.dx=dx;const W=innerWidth;
  wgSet(WG.open?Math.min(0,dx-W):Math.min(0,dx),false)},{passive:false});
function wgEnd(){if(!WG||WG.axis!=='x'){WG=null;return}const W=innerWidth,v=Math.abs(WG.dx)/Math.max(1,Date.now()-WG.t),far=Math.abs(WG.dx)>W*.3||v>.5;
  if(WG.open)far?wgOpen():wgClose();else far?wgClose():wgOpen();WG=null}
addEventListener('touchend',wgEnd,{passive:true});addEventListener('touchcancel',wgEnd,{passive:true});
/* Paysage refusé sur téléphone : verrouillage quand le navigateur le permet (appli installée), sinon un écran invite à tourner l'appareil (CSS). */
try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('portrait').catch(()=>{})}catch(e){}
