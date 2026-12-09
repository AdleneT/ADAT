/* ----- Palette ⌘K ----- */
function palItems(raw){const q=raw.toLowerCase();const r=[];
  Object.keys(APPS).forEach(k=>r.push({l:APPS[k].t,s:'Application',go:()=>openWin(k)}));
  [['Nouveau dossier','new-folder'],['Nouveau dossier intelligent','new-smart'],['Nouvelle note','new-note'],['Nouveau post-it','new-postit'],['Importer des fichiers','pick-files'],['Nouveau devis','new-quote'],['Annuler','undo'],['Rétablir','redo']].forEach(([l,c])=>r.push({l,s:'Commande',go:()=>cmd(c)}));
  S.c.forEach(c=>r.push({l:c.soc,s:'Contact · '+c.nom,go:()=>openWin('contact',c.id)}));
  S.deals.forEach(d=>r.push({l:d.t,s:'Affaire · '+eur(d.m),go:()=>openWin('deal',d.id)}));
  S.docs.forEach(d=>r.push({l:d.num,s:(d.type==='devis'?'Devis':'Facture')+' · '+((cOf(d.cid)||{}).soc||''),go:()=>openWin('quote',d.id)}));
  S.events.forEach(e=>r.push({l:e.t,s:'Rendez-vous · '+dayLabel(e.d)+' '+e.h,go:()=>cmd('calday',{dataset:{id:e.d}})}));
  mine().filter(d=>d.type!=='postit').forEach(d=>r.push({l:d.name,s:{folder:'Dossier',smart:'Dossier intelligent',note:'Note',file:'Fichier'}[d.type],go:()=>openWin(d.type,d.id)}));
  mine().filter(d=>d.type==='postit'&&d.text).forEach(d=>r.push({l:d.text.slice(0,60),s:'Post-it',go:()=>{UI.sel=d.id;renderDesk()}}));
  if(q)r.push(...palCommands());
  return q?[...palRank(r,q).slice(0,30),...palActions(raw)]:r.slice(0,40)}
function openPal(){closePal();const sc=document.createElement('div');sc.className='scrim';sc.innerHTML=`<div class="pal" role="dialog" aria-label="Recherche"><input id="palq" role="combobox" aria-expanded="true" aria-controls="pall" placeholder="Rechercher, ou tapez ce qu’il faut créer : « Rappeler Paul demain @Hugo »" autocomplete="off" aria-label="Rechercher"><ul id="pall" role="listbox"></ul></div>`;document.body.append(sc);UI.pal={i:0,items:[]};
  const q=sc.querySelector('input');const draw=()=>{UI.pal.items=palItems(q.value);UI.pal.i=Math.min(UI.pal.i,Math.max(0,UI.pal.items.length-1));q.setAttribute('aria-activedescendant','pi'+UI.pal.i);sc.querySelector('ul').innerHTML=UI.pal.items.map((x,i)=>`<li role="option" id="pi${i}" aria-selected="${i===UI.pal.i}" data-pi="${i}" class="${i===UI.pal.i?'on':''}${x.act?' act':''}"><span>${x.act?'<b class="plus" aria-hidden="true">+</b>':''}${esc(x.l)}</span><small>${esc(x.s)}</small></li>`).join('')||'<li><small>Aucun résultat</small></li>'};
  q.addEventListener('input',()=>{UI.pal.i=0;draw()});q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){UI.pal.i++;draw();e.preventDefault()}if(e.key==='ArrowUp'){UI.pal.i=Math.max(0,UI.pal.i-1);draw();e.preventDefault()}if(e.key==='Enter'){const it=UI.pal.items[UI.pal.i];closePal();it&&it.go()}});
  sc.addEventListener('click',e=>{const li=e.target.closest('[data-pi]');if(li){const it=UI.pal.items[+li.dataset.pi];closePal();it.go()}else if(e.target===sc)closePal()});draw();q.focus()}
function closePal(){const s=$('.scrim');if(s)s.remove();UI.pal=null}

