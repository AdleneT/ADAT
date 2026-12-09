/* ----- Fenêtres ----- */
const SIZES={pipeline:[900,520],docs:[760,500],quote:[820,640],recv:[640,560],inbox:[980,620],store:[760,660],sign:[660,700],dash:[920,700],resa:[1000,620],stock:[780,580],interv:[980,660],deal:[620,520],contacts:[760,500],note:[440,400],folder:[640,540],smart:[520,420],smartnew:[460,440],file:[640,560],settings:[680,620],tasks:[600,500],contact:[640,560]};
function openWin(app,arg){
  let w=UI.wins.find(x=>x.app===app&&x.arg===arg);
  if(!w){const n=UI.wins.length;const sz=SIZES[app]||[560,460];
    w={id:uid(),app,arg,w:Math.min(sz[0],innerWidth-40),h:Math.min(sz[1],innerHeight-120),x:Math.max(10,Math.min(150+n*28,innerWidth-sz[0]-330)),y:Math.max(40,46+n*26)};UI.wins.push(w)}
  w.min=false;w.z=++UI.z;render();
}
const closeWin=id=>{UI.wins=UI.wins.filter(w=>w.id!==id);render()};
const SNAP_E=16,SNAP_C=90,SNAP_G=6;
function snapArea(){const top=30+SNAP_G,bot=innerHeight-(document.body.classList.contains('nodock')?SNAP_G:76);return{l:SNAP_G,t:top,r:innerWidth-SNAP_G,b:bot}}
function snapZone(x,y){if(innerWidth<=700)return null;const A=snapArea();
  if(y<=30+SNAP_E-6)return 'max';
  const L=x<=SNAP_E,R=x>=innerWidth-SNAP_E;if(!L&&!R)return null;
  const s=L?'l':'r';if(y<A.t+SNAP_C)return 't'+s;if(y>A.b-SNAP_C)return 'b'+s;return s}
function snapRect(z){const A=snapArea(),g=SNAP_G,mw=(A.l+A.r)/2,mh=(A.t+A.b)/2;
  const R={max:[A.l,A.t,A.r,A.b],l:[A.l,A.t,mw-g/2,A.b],r:[mw+g/2,A.t,A.r,A.b],tl:[A.l,A.t,mw-g/2,mh-g/2],tr:[mw+g/2,A.t,A.r,mh-g/2],bl:[A.l,mh+g/2,mw-g/2,A.b],br:[mw+g/2,mh+g/2,A.r,A.b]}[z];
  return{left:R[0]+'px',top:R[1]+'px',width:(R[2]-R[0])+'px',height:(R[3]-R[1])+'px'}}
function snapPreview(z){let p=$('#snapprev');if(!p){p=document.createElement('div');p.id='snapprev';p.className='snapprev';document.body.append(p)}
  if(!z){p.classList.remove('on');p._z=null;return}if(p._z===z)return;
  if(!p._z){const r=snapRect(z);const cx=parseFloat(r.left)+parseFloat(r.width)/2,cy=parseFloat(r.top)+parseFloat(r.height)/2;p.style.transition='none';Object.assign(p.style,{left:cx+'px',top:cy+'px',width:'0px',height:'0px'});void p.offsetWidth;p.style.transition=''}
  p._z=z;Object.assign(p.style,snapRect(z));p.classList.add('on')}
function applySnap(el,w,z){if(!w.snap)w.pre={width:el.style.width||el.offsetWidth+'px',height:el.style.height||el.offsetHeight+'px'};w.snap=z;w.max=null;
  el.classList.add('snapping');Object.assign(el.style,snapRect(z));setTimeout(()=>el.classList.remove('snapping'),260);w.x=parseFloat(el.style.left);w.y=parseFloat(el.style.top)}
function toggleWin(app,arg){const w=UI.wins.find(x=>x.app===app&&x.arg===arg&&!x.min);if(w)return closeWin(w.id);openWin(app,arg)}
function winTitle(w){const d=S.desk.find(x=>x.id===w.arg);if(['folder','note','smart','file'].includes(w.app))return d?d.name:'Élément supprimé';
  if(w.app==='quote'){const q=S.docs.find(x=>x.id===w.arg);return q?docLabel(q)+' '+(q.num||'(brouillon)'):'Document supprimé'}if(w.app==='recv'){const r=(S.recv||[]).find(x=>x.id===w.arg);return r?'Reçue · '+r.sup+' '+r.num:'Facture reçue'}
  if(w.app==='contact'){const c=cOf(w.arg);return c?c.soc:'Contact'}if(w.app==='deal'){const d=S.deals.find(x=>x.id===w.arg);return d?'Affaire · '+d.t:'Affaire'}if(w.app==='sign'){const d=S.docs.find(x=>x.id===w.arg);return d?'Signature du devis '+d.num:'Signature'}if(w.app==='smartnew')return 'Nouveau dossier intelligent';return APPS[w.app].t}
function renderWins(){
  const host=$('#wins');const keep=new Set(UI.wins.map(w=>w.id));
  host.querySelectorAll('.win').forEach(el=>{if(!keep.has(el.dataset.w))el.remove()});
  UI.wins.forEach(w=>{let el=host.querySelector(`[data-w="${w.id}"]`);
    if(!el){el=document.createElement('section');el.className='win';el.dataset.w=w.id;el.setAttribute('role','dialog');el.style.cssText=`left:${w.x}px;top:${w.y}px;width:${w.w}px;height:${w.h}px`;
      el.innerHTML=`<div class="wbar"><div class="dots"><button class="x" data-wclose aria-label="Fermer"></button><button class="n" data-wmin aria-label="Réduire"></button><button class="z" data-wmax aria-label="Agrandir"></button></div><h2></h2></div><div class="wbody"></div>`;host.append(el)}
    el.style.zIndex=w.z;el.classList.toggle('min',!!w.min);const t=winTitle(w);el.querySelector('h2').textContent=t;el.setAttribute('aria-label',t);
    const html=VIEWS[w.app](w);const body=el.querySelector('.wbody');if(body._h!==html){body.innerHTML=html;body._h=html;const ms=body.querySelector('.msgs');if(ms)ms.scrollTop=ms.scrollHeight}});
}

