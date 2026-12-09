/* ----- Bureau ----- */
const gap=()=>({s:88,m:102,l:120}[pref().icon]||102);
const cellW=()=>({s:84,m:96,l:110}[pref().icon]||96);
const wcolW=()=>innerWidth>=700&&pref().widgets.length?316:0;
function layout(){const L={},mobl=innerWidth<700,g=mobl?Math.min(gap(),94):gap(),cell=cellW();const right=innerWidth-wcolW()-cell-(mobl?4:12),per=Math.max(1,Math.floor((innerHeight-(mobl?100:150))/g));
  const icons=onDesk().filter(d=>!d.parent&&d.type!=='postit'),posts=onDesk().filter(d=>!d.parent&&d.type==='postit');const taken=[];
  const cx=x=>Math.max(0,Math.min(x,innerWidth-cell)),cy=y=>Math.max(0,Math.min(y,innerHeight-150));
  icons.forEach(d=>{if(d.x!=null){const p={x:cx(d.x),y:cy(d.y)};taken.push(p);L[d.id]=p}});
  let i=0;icons.forEach(d=>{if(d.x!=null)return;let p;do{const col=Math.floor(i/per),row=i%per;p={x:right-col*(cell+4),y:14+row*g};i++}while(taken.some(t=>Math.abs(t.x-p.x)<cell*.6&&Math.abs(t.y-p.y)<g*.6)&&i<400);taken.push(p);L[d.id]=p});
  let k=0;const mob=innerWidth<700,acols=Math.ceil(Object.keys(APPS).length/per),sx=14+acols*(cell+4)+(mob?0:16),pw=mob?160:212,ph=mob?146:190,cols=mob?1:2;posts.forEach(d=>{L[d.id]=d.x!=null?{x:Math.max(0,Math.min(d.x,innerWidth-pw)),y:cy(d.y)}:{x:sx+(k%cols)*pw,y:14+Math.floor(k/cols)*ph};k++});
  return L}
function renderDesk(){
  const pr=pref(),g=gap();const L=layout();
  const per=Math.max(1,Math.floor((innerHeight-(innerWidth<700?100:150))/g)),cw=cellW();const apps=Object.keys(APPS).map((k,i)=>{const p=pr.appPos[k]||{x:14+Math.floor(i/per)*(cw+4),y:14+(i%per)*g};return `<button class="icon dicon" type="button" data-app="${k}" data-open="${k}" style="left:${p.x}px;top:${p.y}px">${tile(k)}<span class="lb">${esc(APPS[k].t)}</span>${k==='tasks'&&lateCount()?`<b class="badge">${lateCount()}</b>`:''}${k==='inbox'&&unreadCount()?`<b class="badge">${unreadCount()}</b>`:''}</button>`}).join('');
  const items=onDesk().filter(d=>!d.parent).map(d=>{const p=L[d.id];
    if(d.type==='postit')return `<div class="postit${UI.sel===d.id?' sel':''}" data-id="${d.id}" style="left:${p.x}px;top:${p.y}px;background:${PCOL[d.color]||PCOL.jaune}"><div class="ph">${Object.keys(PCOL).map(c=>`<button class="pc${d.color===c?' on':''}" style="background:${PCOL[c]}" data-cmd="pcolor" data-id="${d.id}" data-c="${c}" aria-label="Couleur ${c}"></button>`).join('')}<span class="sp"></span><button class="px" data-cmd="del-item" data-id="${d.id}" aria-label="Supprimer le post-it">✕</button></div><textarea data-postit="${d.id}" aria-label="Post-it" placeholder="Écrivez…">${esc(d.text)}</textarea></div>`;
    const cnt=d.type==='smart'&&RULES[d.rule]?RULES[d.rule].items().length:0;
    return `<button class="icon dicon ditem${UI.sel===d.id?' sel':''}" type="button" data-id="${d.id}" data-type="${d.type}" style="left:${p.x}px;top:${p.y}px">${glyph(d)}<span class="lb">${esc(d.name)}</span>${cnt?`<b class="badge">${cnt}</b>`:''}</button>`}).join('');
  const w=pr.widgets.length?`<aside class="wcol" aria-label="Widgets">${pr.widgets.filter(k=>WIDGETS[k]).map(k=>`<section class="wg wg-${k}" data-widget="${k}" aria-label="${esc(WIDGETS[k].t)}">${WIDGETS[k].h()}</section>`).join('')}</aside>`:'';
  $('#desk').innerHTML=apps+items+w;fitLabels();
}
function renderDock(){$('#dock').innerHTML=Object.keys(APPS).map(k=>`<button type="button" data-open="${k}" class="${UI.wins.some(w=>w.app===k)?'open':''}" aria-label="${esc(APPS[k].t)}" title="${esc(APPS[k].t)}">${tile(k)}${k==='inbox'&&unreadCount()?`<b class="badge">${unreadCount()}</b>`:''}</button>`).join('')}
function applyPrefs(){const p=Object.assign({},pref(),FX),root=document.documentElement;
  if(p.theme==='auto')root.removeAttribute('data-theme');else root.dataset.theme=p.theme;
  root.style.setProperty('--accent',p.accent||S.accent||'#0a64d6');
  document.body.classList.remove('ic-s','ic-m','ic-l');document.body.classList.add('ic-'+p.icon);document.body.classList.toggle('nodock',!p.dock);
  if(p.wall==='custom'&&p.wallImg){const k='wall-'+S.me;const set=u=>{document.body.style.background=`url("${u}") center/cover no-repeat`;loadWallSample(u)};if(URLS[k])set(URLS[k]);else getBlob(k).then(b=>{if(b){URLS[k]=URL.createObjectURL(b);if(pref().wall==='custom')set(URLS[k])}})}
  else{document.body.style.background=(WALLS[p.wall]||WALLS.brume)[1];WALLSAMP.img=null;WALLSAMP.u=null;fitLabels()}}
const WALLSAMP={img:null,u:null,cv:null,key:''};
function loadWallSample(u){if(WALLSAMP.u===u&&WALLSAMP.img)return fitLabels();WALLSAMP.u=u;const im=new Image();im.onload=()=>{if(WALLSAMP.u!==u)return;WALLSAMP.img=im;WALLSAMP.key='';fitLabels()};im.src=u}
function wallCanvas(){const im=WALLSAMP.img,W=innerWidth,H=innerHeight,f=4,key=W+'x'+H;if(WALLSAMP.key===key)return WALLSAMP.cv;
  const cv=document.createElement('canvas');cv.width=Math.ceil(W/f);cv.height=Math.ceil(H/f);const x=cv.getContext('2d',{willReadFrequently:true});
  const sc=Math.max(W/im.naturalWidth,H/im.naturalHeight),dw=im.naturalWidth*sc,dh=im.naturalHeight*sc;x.drawImage(im,(W-dw)/2/f,(H-dh)/2/f,dw/f,dh/f);
  WALLSAMP.cv={x,f};WALLSAMP.key=key;return WALLSAMP.cv}
function lumAt(r){const c=wallCanvas(),f=c.f;const x0=Math.max(0,Math.floor(r.left/f)),y0=Math.max(0,Math.floor(r.top/f)),w=Math.max(1,Math.ceil(r.width/f)),h=Math.max(1,Math.ceil(r.height/f));
  let d;try{d=c.x.getImageData(x0,y0,w,h).data}catch(e){return null}let t=0,n=0;const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
  for(let i=0;i<d.length;i+=4){t+=.2126*lin(d[i])+.7152*lin(d[i+1])+.0722*lin(d[i+2]);n++}return n?t/n:null}
function fitLabels(){const els=[...document.querySelectorAll('#desk .icon'),...document.querySelectorAll('.demo')];const on=pref().wall==='custom'&&WALLSAMP.img;
  els.forEach(el=>{el.classList.remove('lb-w','lb-k');if(!on)return;const t=el.querySelector('.lb')||el;const L=lumAt(t.getBoundingClientRect());if(L==null)return;
    el.classList.add(L>.18?'lb-k':'lb-w')})}

