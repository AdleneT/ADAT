/* ----- Écran de verrouillage par code PIN ----- */
function lockTo(id){UI.unlocking=false;document.body.classList.remove('unlocking');UI.locked=true;UI.lockUser=(CLOUD&&CLOUD.member)||id||S.me;UI.pin='';UI.lerr='';UI.menu=null;renderMB();renderLock()}
function renderLock(){const L=$('#lock');if(UI.unlocking)return;if(!UI.locked){L.innerHTML='';return}if(CLOUD&&CLOUD.needLogin){L.innerHTML=CLOUD.loginHTML();return}const u=(CLOUD&&CLOUD.member)||UI.lockUser||S.me;const d=new Date();
  L.innerHTML=`<div class="lock${UI.lerr?' err':''}" role="dialog" aria-modal="true" aria-label="Déverrouiller la session"><div class="lockin">
  <div class="lt">${d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</div><div class="ld">${esc(d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))}</div>
  <div class="lb2">${esc(S.brand)}</div>
  <div class="lusers" role="radiogroup" aria-label="Utilisateur">${TEAM.filter(t=>!CLOUD||t.id===u).map(t=>`<button type="button" role="radio" aria-checked="${t.id===u}" class="${t.id===u?'on':''}" data-lockuser="${t.id}">${av(t.id)}<span>${esc(t.nom)}</span></button>`).join('')}</div>
  <div class="hint" style="color:var(--ink)">${PINS[u]?'Code PIN de '+esc(tm(u).nom):UI.pinNew?'Confirmez votre nouveau code':'Choisissez votre code PIN (4 chiffres)'}</div>
  <div class="pdots" aria-live="polite" aria-label="${UI.pin.length} chiffre(s) saisi(s) sur 4">${[0,1,2,3].map(i=>`<i class="${i<UI.pin.length?'f':''}"></i>`).join('')}</div>
  <div class="lerr" role="alert">${esc(UI.lerr)}</div>
  <div class="keys">${['1','2','3','4','5','6','7','8','9','','0','⌫'].map(k=>k?`<button type="button" class="${k==='⌫'?'nk':''}" data-key="${k}" aria-label="${k==='⌫'?'Effacer':k}">${k}</button>`:'<span></span>').join('')}</div>
  ${CLOUD?CLOUD.lockHint():DEMO?`<div class="lhint">Démo : ${TEAM.map(t=>esc(t.nom)+' '+(PINS[t.id]===DEMO_PINS[t.id]?PINS[t.id]:'(code modifié)')).join(', ')}. Chacun peut changer son code dans Réglages.</div>`:''}</div></div>`}
/* Anti-essais : après 5 erreurs, attente de 30 s qui double à chaque nouvelle erreur (gardée après rechargement). */
const PFKEY=PKEY+'-fails';
function pinFail(add){let f={n:0,until:0};try{f=JSON.parse(localStorage.getItem(PFKEY))||f}catch(e){}
  if(!add)f={n:0,until:0};else{f.n++;if(f.n>=5)f.until=Date.now()+30000*2**Math.min(f.n-5,6)}
  try{localStorage.setItem(PFKEY,JSON.stringify(f))}catch(e){}return f.n}
function pinWait(){let f=null;try{f=JSON.parse(localStorage.getItem(PFKEY))}catch(e){}return f&&f.until>Date.now()?Math.ceil((f.until-Date.now())/1000):0}
const pinWeak=p=>/^(\d)\1{3}$/.test(p)||'01234567890'.includes(p)||'09876543210'.includes(p);
function pinKey(k){if(!UI.locked)return;if(k==='⌫'){UI.pin=UI.pin.slice(0,-1);UI.lerr='';return renderLock()}if(!/^\d$/.test(k)||UI.pin.length>=4)return;UI.pin+=k;UI.lerr='';
  if(UI.pin.length===4){const u=(CLOUD&&CLOUD.member)||UI.lockUser||S.me;
    if(!PINS[u]){/* Premier déverrouillage d'une vraie instance : le membre choisit son code, deux fois. */
      if(!UI.pinNew){if(pinWeak(UI.pin)){UI.pin='';UI.lerr='Code trop simple, choisissez-en un autre.'}else{UI.pinNew=UI.pin;UI.pin=''}return renderLock()}
      if(UI.pin!==UI.pinNew){UI.pin='';UI.pinNew='';UI.lerr='Les deux codes diffèrent, recommencez.';return renderLock()}
      PINS[u]=UI.pin;savePins();UI.pinNew='';renderLock();return unlockSlide(u)}
    const w=pinWait();if(w){UI.pin='';UI.lerr=`Trop d'essais. Réessayez dans ${w} s.`;return renderLock()}
    if(UI.pin===PINS[u]){pinFail(0);renderLock();return unlockSlide(u)}else{UI.pin='';const n=pinFail(1);UI.lerr=n>=5?`Trop d'essais. Réessayez dans ${pinWait()} s.`:'Code incorrect, réessayez.'}}
  renderLock()}
/* Animation d'ouverture propre à la marque (PRE.intro : {html, ms}), jouée à la connexion, par-dessus le bureau. Un clic la passe. */
function introPlay(){const I=PRE&&PRE.intro;if(!I||!I.html||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const o=document.createElement('div');o.className='intro';o.setAttribute('aria-hidden','true');o.innerHTML=I.html;document.body.append(o);
  let gone=false;const end=()=>{if(gone)return;gone=true;o.classList.add('out');setTimeout(()=>o.remove(),700)};const t=setTimeout(end,I.ms||2400);o.addEventListener('click',()=>{clearTimeout(t);end()})}
function unlockSlide(u){UI.unlocking=true;introPlay();const L=$('#lock'),el=L.firstElementChild;
  setTimeout(()=>{UI.locked=false;UI.pin='';UI.last=Date.now();if(u!==S.me)doSwitch(u);else render();
    const done=()=>{if(!UI.unlocking)return;UI.unlocking=false;document.body.classList.remove('unlocking');if(!UI.locked)L.innerHTML=''};
    if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches){done()}else{
      document.body.classList.add('unlocking');void el.offsetHeight;el.classList.add('out');
      el.addEventListener('transitionend',e=>{if(e.target===el&&e.propertyName==='transform')done()});setTimeout(done,900)}
    toast('Bonjour '+tm(u).nom);let td=null;try{td=localStorage.getItem('crmos-tour-done')}catch(e){}if(!td)setTimeout(()=>tourShow(0),700);else setTimeout(dailyDigest,1200);setTimeout(()=>aboRun(),1600)},140)}
document.addEventListener('pointerdown',()=>{UI.last=Date.now()},true);document.addEventListener('keydown',()=>{UI.last=Date.now()},true);
setInterval(()=>{if(UI.locked){const t=$('.lock .lt');if(t)t.textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});return}const m=+pref().autolock||0;if(m&&Date.now()-UI.last>m*60000)lockTo(S.me)},15000);

