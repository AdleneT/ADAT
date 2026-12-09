/* ----- Abonnements ----- */
const PER={mois:[1,'Mensuel'],trim:[3,'Trimestriel'],an:[12,'Annuel']};
const addMonths=(s,n)=>{const d=pd(s);const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return ymd(d)};
gmReg('abo',{t:'Abonnements',c:'#34c759',cat:'univ',for:'Logiciels, maintenance, contrats récurrents, salles de sport',d:'Facturation récurrente automatique : chaque échéance prépare la facture toute seule. Suivi du revenu mensuel récurrent.',
  icon:'<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4h-4"/><path d="M9 12h6M12 9v6"/>',size:[960,640],title:'t',newL:'Nouvel abonnement',
  st:{actif:['Actif','var(--ok)'],suspendu:['Suspendu','var(--warn)'],resilie:['Résilié','var(--bad)']},
  fields:[{id:'t',l:'Offre',type:'text',w:2,def:'Abonnement'},{id:'cid',l:'Client',type:'client'},{id:'st',l:'Statut',type:'select',opts:[['actif','Actif'],['suspendu','Suspendu'],['resilie','Résilié']],def:'actif'},{id:'p',l:'Prix HT par période',type:'money',def:0},{id:'per',l:'Périodicité',type:'select',opts:Object.entries(PER).map(([k,v])=>[k,v[1]]),def:'mois'},{id:'start',l:'Début',type:'date',def:()=>dPlus(0)},{id:'next',l:'Prochaine facture',type:'date',def:()=>dPlus(0)},{id:'auto',l:'Émettre automatiquement si conforme',type:'check',def:false}],
  cols:['t','cid','p','per','next','st'],sort:(a,b)=>String(a.next).localeCompare(String(b.next)),
  summary(L){const a=L.filter(r=>r.st==='actif');const mrr=a.reduce((s,r)=>s+(+r.p||0)/PER[r.per||'mois'][0],0);const due=a.filter(r=>r.next&&r.next<=dPlus(7));return kpi('Revenu mensuel récurrent',eur(mrr),'MRR, HT')+kpi('Revenu annuel récurrent',eur(mrr*12),'ARR, HT')+kpi('Abonnés actifs',a.length,due.length?due.length+' facture'+(due.length>1?'s':'')+' sous 7 jours':'Aucune échéance proche')},
  detail(r){const inv=S.docs.filter(d=>d.abo===r.id);return `<h4>Factures générées</h4>${inv.length?`<div class="lst">${inv.map(docRow).join('')}</div>`:'<div class="hint">Aucune pour l’instant. La première sera préparée le '+fdate(r.next)+'.</div>'}`},
  actions:[{id:'now',l:'Générer la facture maintenant',p:true,show:r=>r.st==='actif',run:r=>{aboRun(r.id,true)}}],
  seed(s){const c=s.c;return [{id:uid(),t:'Maintenance site et hébergement',cid:c[0]&&c[0].id,st:'actif',p:90,per:'mois',start:dPlus(-60),next:dPlus(2),auto:false,created:dPlus(-60)},{id:uid(),t:'Licence logiciel de rendez-vous',cid:c[4]&&c[4].id,st:'actif',p:1800,per:'an',start:dPlus(-300),next:dPlus(65),auto:false,created:dPlus(-300)},{id:uid(),t:'Support prioritaire',cid:c[1]&&c[1].id,st:'actif',p:450,per:'trim',start:dPlus(-95),next:dPlus(-5),auto:false,created:dPlus(-95)}]}});
function aboRun(onlyId,force){if(!S.mods||!S.mods.abo)return 0;const L=gmL('abo').filter(r=>r.st==='actif'&&r.cid&&(onlyId?r.id===onlyId:r.next&&r.next<=dPlus(0)));if(!L.length)return 0;const made=[];
  commit('Factures d’abonnement',s=>{L.forEach(r0=>{const r=s.gm.abo.find(x=>x.id===r0.id);let guard=0;do{const n=PER[r.per||'mois'][0];const end=addMonths(r.next,n);
    const d=draftInvoice(s,r.cid,[{d:r.t+' · période du '+fdate(r.next)+' au '+fdate(addMonths(end,0)).replace(/^/,''),q:1,p:+r.p||0}],{abo:r.id,date:dPlus(0)});made.push([d,r]);r.next=end;guard++}while(!onlyId&&r.next<=dPlus(0)&&guard<12)})});
  let issued=0;made.forEach(([d,r])=>{if(r.auto&&can('invoice')&&!docErrors(d).length){issueDoc(d.id);issued++}});
  notify(made.length+' facture'+(made.length>1?'s':'')+' d’abonnement préparée'+(made.length>1?'s':''),issued?issued+' émise'+(issued>1?'s':'')+' automatiquement':'À vérifier puis émettre dans Devis & factures',{app:'docs'});
  if(force&&made[0])openWin('quote',made[0][0].id);return made.length}

