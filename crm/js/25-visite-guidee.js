/* ----- Visite guidée ----- */
const TOUR=[[null,'Bienvenue dans votre CRM','Il fonctionne comme un ordinateur : des applis sur le bureau, des fenêtres, des dossiers et des notes. Faisons le tour en 1 minute.'],
  ['#dock','Le dock','Vos applis : contacts, pipeline, tâches, devis et factures, tableau de bord, messages clients. Un clic ouvre, un second clic ferme.'],
  ['[data-menu="file"]','Fichier et Édition','Créez dossiers, notes et post-its. ⌘Z annule la dernière action, ⇧⌘Z la rétablit.'],
  ['#desk .ditem','Dossiers et fichiers','Les dossiers clients se remplissent tout seuls. Glissez-y des PDF ou des images, avec une date de rappel si besoin.'],
  ['.wcol','Les widgets','Agenda, objectif du mois, pipeline… Choisissez-les avec le bouton Widgets en haut.'],
  ['.mb .bell','Notifications','Messages de clients, paiements, automatisations : tout arrive ici.'],
  ['#spaces','Plusieurs bureaux','Créez un bureau par sujet avec +. Passez de l’un à l’autre avec ⌃← ⌃→ ou en glissant deux doigts.'],
  ['[data-app="store"]','App Store','Ajoutez des modules selon le métier : réservations, stock, interventions.'],
  ['[data-app="settings"]','Réglages','Votre bureau, votre entreprise, la facturation, les champs, les automatisations et l’équipe.'],
  [null,'C’est parti !','Les données affichées sont des exemples. Pour démarrer avec un CRM vide : Réglages › Données. Vous pouvez revoir cette visite depuis le menu à gauche de la barre du haut.']];
function tourShow(i){UI.tour=i;let o=$('#tour');if(i==null||i>=TOUR.length){if(o)o.remove();UI.tour=null;try{localStorage.setItem('crmos-tour-done','1')}catch(e){}return}
  if(!o){o=document.createElement('div');o.id='tour';document.body.append(o)}const [sel,t,d]=TOUR[i];const el=sel&&[...document.querySelectorAll(sel)].find(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed');const r=el&&el.getBoundingClientRect();
  const pad=6;const hole=r?`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px`:'left:50%;top:50%;width:0;height:0';
  let bx=innerWidth/2-170,by=innerHeight/2-90;if(r){bx=Math.min(innerWidth-356,Math.max(12,r.left+r.width/2-170));by=r.top>innerHeight/2?Math.max(40,r.top-200):Math.min(innerHeight-210,r.bottom+14)}
  o.className='tour';o.innerHTML=`<div class="thole" style="${hole}"></div><div class="tbox" role="dialog" aria-modal="true" aria-label="${esc(t)}" style="left:${bx}px;top:${by}px"><small>${i+1} / ${TOUR.length}</small><b>${esc(t)}</b><p>${esc(d)}</p><div class="tool">${i<TOUR.length-1?'<button class="btn" data-cmd="tour-end">Passer</button>':''}<span class="sp"></span>${i>0?'<button class="btn" data-cmd="tour-prev">Précédent</button>':''}<button class="btn p" data-cmd="tour-next">${i<TOUR.length-1?'Suivant':'Terminer'}</button></div></div>`;
  const nb=o.querySelector('[data-cmd="tour-next"]');nb&&nb.focus()}
function wipeDemo(){commit('Démarrer avec un CRM vide',s=>{s.c=[];s.deals=[];s.tasks=[];s.events=[];s.docs=[];s.inbox=[];s.recv=[];s.resa=[];s.interv=[];s.stock=[];s.moves=[];s.notifs=[];s.seq={devis:1,facture:1,avoir:1};s.desk=s.desk.filter(d=>d.type==='smart');s.goal=0;s.gm={};s.timers={};s.noDemo=true});U.length=0;R.length=0;UI.wins=[];render();toast('Le CRM est vide : à vous de jouer. Pensez à remplir Réglages › Facturation.')}

rolesSeed(S);
