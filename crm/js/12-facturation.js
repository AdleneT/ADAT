/* ----- Facturation électronique (réforme française 2026-2027) ----- */
const TVA_RATES=[20,10,5.5,2.1,0];
const CATS={LB:'Livraison de biens',PS:'Prestation de services',LBPS:'Livraison de biens et prestation de services'};
const CADRE={LB:'B1',PS:'S1',LBPS:'M1'};
const LIFE={200:'Déposée',201:'Émise',202:'Reçue',203:'Mise à disposition',204:'Prise en charge',205:'Approuvée',206:'Approuvée partiellement',207:'En litige',208:'Suspendue',209:'Complétée',210:'Refusée',211:'Paiement transmis',212:'Encaissée',213:'Rejetée'};
const LIFE_REQ=[200,210,212,213];
const r2=x=>Math.round((+x||0)*100)/100;
const sirenOk=s=>{s=String(s||'').replace(/\s/g,'');if(!/^\d{9}$/.test(s))return false;let t=0;for(let i=0;i<9;i++){let n=+s[8-i];if(i%2)n*=2;if(n>9)n-=9;t+=n}return t%10===0};
const tvaOf=siren=>{const s=String(siren||'').replace(/\s/g,'');if(!/^\d{9}$/.test(s))return '';return 'FR'+String((12+3*(+s%97))%97).padStart(2,'0')+s};
const tvaOk=(v,siren)=>{v=String(v||'').replace(/\s/g,'').toUpperCase();if(/^FR/.test(v))return v===tvaOf(siren||v.slice(4));return /^[A-Z]{2}[0-9A-Z]{2,13}$/.test(v)};
const docCat=d=>{const k=new Set(d.lines.map(l=>l.k||'PS'));return k.size>1?'LBPS':([...k][0]||'PS')};
const scopeOf=c=>!c?'B2B':c.kind==='part'?'B2C':c.kind==='etr'?'INTL':'B2B';
const fullAdr=o=>[o.adr,[o.cp,o.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ');
const docLabel=d=>d.type==='avoir'?'Avoir':d.type==='devis'?'Devis':'Facture';
const docNum=d=>d.num||'Brouillon';
const fdate=s=>s?pd(String(s).slice(0,10)).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'';
const DEF_CO=()=>({rs:'Votre entreprise',forme:'SAS',capital:'10 000',siren:'843217654',tva:'FR62843217654',rcs:'Paris',adr:'12 rue de l’Exemple',cp:'75011',ville:'Paris',iban:'FR76 3000 6000 0112 3456 7890 189',bic:'AGRIFRPPXXX',regime:'enc',delai:30,penal:'trois fois le taux d’intérêt légal',pa:'',paAddr:'843217654'});
function fnv(str){let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}

/* Contrôle des mentions obligatoires (CGI art. 242 nonies A, C. com. L441-9, réforme 2026) */
function checkDoc(d){const co=d.snap?d.snap.co:S.co,c=d.snap?d.snap.c:cOf(d.cid),sc=scopeOf(c),cat=docCat(d),L=[];
  const add=(g,l,ok,fix)=>L.push({g,l,ok:!!ok,fix});
  add('Vendeur','Dénomination, forme juridique et capital',co.rs&&co.forme&&co.capital,'Réglages › Facturation');
  add('Vendeur','SIREN valide',sirenOk(co.siren),'Réglages › Facturation');
  add('Vendeur','N° de TVA intracommunautaire',tvaOk(co.tva,co.siren),'Réglages › Facturation');
  add('Vendeur','Adresse complète',co.adr&&co.cp&&co.ville,'Réglages › Facturation');
  add('Vendeur','Ville du RCS',co.rcs,'Réglages › Facturation');
  add('Client','Nom ou dénomination',c&&c.soc,'Fiche contact');
  add('Client','Adresse de facturation',c&&c.adr&&c.cp&&c.ville,'Fiche contact');
  if(sc==='B2B'){add('Client','SIREN valide (nouvelle mention 2026)',c&&sirenOk(c.siren),'Fiche contact');add('Client','N° de TVA intracommunautaire',c&&tvaOk(c.tva,c.siren),'Fiche contact')}
  if(sc==='INTL')add('Client','N° de TVA ou identifiant du pays',c&&c.tva,'Fiche contact');
  add('Facture','Date d’émission',d.date,'');
  add('Facture','Au moins une ligne avec désignation, quantité et prix',d.lines.length&&d.lines.every(l=>String(l.d||'').trim()&&+l.q>0),'Lignes');
  add('Facture','Taux de TVA sur chaque ligne',d.lines.every(l=>TVA_RATES.includes(l.r==null?20:+l.r)),'Lignes');
  add('Facture','Catégorie d’opération (nouvelle mention 2026)',CATS[cat],'');
  if(cat!=='PS')add('Facture','Adresse de livraison des biens (nouvelle mention 2026)',d.livr||(c&&c.adr),'Champ « Livraison »');
  add('Facture','Date d’échéance du paiement',d.due&&d.due>=d.date,'Champ « Échéance »');
  add('Facture','Pénalités de retard et indemnité de 40 €',co.penal,'Réglages › Facturation');
  if(d.type==='avoir')add('Facture','Référence de la facture d’origine',d.refNum,'');
  return L}
const docErrors=d=>checkDoc(d).filter(x=>!x.ok);

function issueDoc(id){if(!can('invoice'))return toast('Votre rôle ne permet pas d’émettre des factures. Demandez à un administrateur.');const d0=S.docs.find(x=>x.id===id);if(!d0||d0.iss)return;const errs=docErrors(d0);if(errs.length)return toast('Il manque '+errs.length+' mention'+(errs.length>1?'s':'')+' obligatoire'+(errs.length>1?'s':'')+'.');
  let num='';commit('Émettre '+docLabel(d0).toLowerCase(),s=>{const d=s.docs.find(x=>x.id===id);const y=new Date().getFullYear();const av=d.type==='avoir';
    if(av){s.seq.avoir=s.seq.avoir||1;num='A-'+y+'-'+String(s.seq.avoir++).padStart(3,'0')}else num='F-'+y+'-'+String(s.seq.facture++).padStart(3,'0');
    d.num=num;d.iss=new Date().toISOString();d.date=d.date||dPlus(0);const c=s.c.find(x=>x.id===d.cid)||{};d.snap={co:Object.assign({},s.co),c:Object.assign({},c)};d.cat=docCat(d);
    d.st=av?'emise':'attente';d.life=[{c:200,t:d.iss,by:'Votre plateforme agréée (simulé)'}];if(!av)fire(s,'invoice-issued',{cid:d.cid,title:'Facture '+num,amount:docTot(d).ttc,open:{app:'quote',arg:d.id}});
    const prev=s.docs.filter(x=>x.iss&&x.hash&&x.id!==d.id).sort((a,b)=>a.iss.localeCompare(b.iss)).pop();
    d.prev=prev?prev.hash:'0';d.hash=fnv(d.prev+'|'+JSON.stringify({n:d.num,dt:d.date,c:d.snap.c.siren,l:d.lines,t:docTot(d).ttc}));
    if(av){const o=s.docs.find(x=>x.id===d.ref);if(o)(o.avoirs=o.avoirs||[]).push(d.id)}else stockOut(d).forEach(a=>{fire(s,'stock-low',{title:a.n,open:{app:'stock'}});if(!s.tasks.some(t=>t.sku===a.id&&!t.done))s.tasks.push({id:uid(),t:'Réapprovisionner '+a.n,due:dPlus(1),o:s.me,done:false,sku:a.id})})});
  U.length=0;R.length=0;toast(d0.type==='avoir'?'Avoir '+num+' émis. Il ne peut plus être modifié ni supprimé.':'Facture '+num+' émise. Elle ne peut plus être modifiée ni supprimée : toute correction passe par un avoir.')}

function newInvoice(src){let d;const co=S.co;commit('Nouvelle facture',s=>{const c=src?src.cid:(s.c[0]&&s.c[0].id)||'';
  d={id:uid(),type:'facture',num:'',cid:c,date:dPlus(0),due:dPlus(+co.delai||30),st:'brouillon',from:src?src.id:'',deal:src?src.deal:'',
    lines:src?src.lines.map(l=>Object.assign({},l,{id:uid()})):[{id:uid(),d:'Prestation',q:1,p:0,r:20,k:'PS'}]};s.docs.push(d);
  if(src){const q=s.docs.find(x=>x.id===src.id);q.inv=d.id;if(q.st!=='accepte')q.st='accepte';s.tasks.forEach(t=>{if(t.doc===src.id)t.done=true})}});openWin('quote',d.id)}
function newAvoir(id){if(!can('invoice'))return toast('Votre rôle ne permet pas de créer des avoirs.');const o=S.docs.find(x=>x.id===id);if(!o||!o.iss)return;let d;commit('Créer un avoir',s=>{d={id:uid(),type:'avoir',num:'',cid:o.cid,date:dPlus(0),due:dPlus(0),st:'brouillon',ref:o.id,refNum:o.num,lines:o.lines.map(l=>Object.assign({},l,{id:uid()}))};s.docs.push(d)});openWin('quote',d.id);toast('Avoir préparé : ajustez les lignes à créditer puis émettez-le.')}
function addLife(id,code,by){commit(LIFE[code],s=>{const d=s.docs.find(x=>x.id===id);(d.life=d.life||[]).push({c:code,t:new Date().toISOString(),by:by||'Plateforme du client (simulé)'});if(code===212)d.st='paye'})}

