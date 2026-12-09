/* ----- Données utiles ----- */
const cOf=id=>S.c.find(x=>x.id===id);
const docTot=d=>{const by={};let ht=0;d.lines.forEach(l=>{const v=Math.round((+l.q||0)*(+l.p||0)*100)/100,r=l.r==null?20:+l.r;ht+=v;by[r]=(by[r]||0)+v});const rates=Object.keys(by).map(Number).sort((a,b)=>b-a).map(r=>({r,base:Math.round(by[r]*100)/100,tva:Math.round(by[r]*r)/100}));const tva=Math.round(rates.reduce((s,x)=>s+x.tva,0)*100)/100;ht=Math.round(ht*100)/100;return {ht,tva,ttc:Math.round((ht+tva)*100)/100,rates}};
const openTasks=()=>S.tasks.filter(t=>!t.done);
const isLate=t=>!t.done&&pd(t.due)<pd(dPlus(0));
const lateCount=()=>openTasks().filter(isLate).length;
const folderOf=it=>it&&it.parent?S.desk.find(x=>x.id===it.parent):null;
const clientOfItem=it=>{const f=folderOf(it);return f&&f.cid?cOf(f.cid):null};
const docRow=d=>{const c=cOf(d.cid);return `<div class="row click" data-open="quote" data-arg="${d.id}"><span>${esc(docNum(d))} <small>· ${esc(c?c.soc:'—')}</small></span><b>${eur(docTot(d).ttc)}</b></div>`};
const RULES={
  unpaid:{n:'Factures à encaisser',d:'Toutes les factures envoyées et pas encore payées.',items:()=>S.docs.filter(d=>d.type==='facture'&&d.st==='attente'),row:docRow},
  pending:{n:'Devis en attente',d:'Les devis envoyés qui attendent la réponse du client.',items:()=>S.docs.filter(d=>d.type==='devis'&&d.st==='envoye'),row:docRow},
  late:{n:'Tâches en retard',d:'Les tâches dont l’échéance est passée.',items:()=>openTasks().filter(isLate).sort((a,b)=>a.due.localeCompare(b.due)),row:t=>`<div class="row click" data-open="tasks"><span>${esc(t.t)} <small>· ${esc(tm(t.o).nom)}</small></span><span class="due late">${fday(t.due)}</span></div>`},
  week:{n:'Rendez-vous de la semaine',d:'Les rendez-vous des 7 prochains jours.',items:()=>S.events.filter(e=>e.d>=dPlus(0)&&e.d<=dPlus(7)).sort((a,b)=>(a.d+a.h).localeCompare(b.d+b.h)),row:e=>{const c=cOf(e.cid);return `<div class="row click" data-cmd="calday" data-id="${e.d}"><span>${esc(e.t)} <small>· ${esc(c?c.soc:'Interne')}</small></span><span class="due">${esc(dayLabel(e.d))} · ${esc(e.allday?'Journée':e.h)}</span></div>`}},
  msgs:{n:'Messages clients non lus',d:'Les conversations WhatsApp et e-mail qui attendent une réponse.',items:()=>(S.inbox||[]).filter(x=>x.unread&&cOf(x.cid)),row:x=>`<div class="row click" data-cmd="conv-open" data-id="${x.id}"><span>${chBadge(x.ch)} ${esc(cOf(x.cid).soc)}</span><b>${x.unread}</b></div>`},
  remind:{n:'Fichiers à rappeler',d:'Les fichiers pour lesquels un rappel est programmé.',items:()=>mine().filter(f=>f.type==='file'&&f.remind).sort((a,b)=>a.remind.localeCompare(b.remind)),row:f=>`<div class="row click" data-open="file" data-arg="${f.id}"><span>${esc(f.name)}</span><span class="due${f.remind<dPlus(0)?' late':''}">${fday(f.remind)}</span></div>`}};

