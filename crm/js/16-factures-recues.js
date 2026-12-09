/* ----- Factures reçues (réception obligatoire depuis le 1er septembre 2026) ----- */
const RECV_ACT=[[204,'Prendre en charge'],[205,'Approuver'],[207,'Mettre en litige'],[210,'Refuser'],[211,'Paiement transmis']];
function parseInvoiceXML(txt){const doc=new DOMParser().parseFromString(txt,'application/xml');if(doc.querySelector('parsererror'))return null;
  const q=(n,root)=>{const el=[...(root||doc).getElementsByTagName('*')].find(e=>e.localName===n);return el?el.textContent.trim():''};
  const qe=(n,root)=>[...(root||doc).getElementsByTagName('*')].find(e=>e.localName===n);
  const root=doc.documentElement.localName;const dt=s=>/^\d{8}$/.test(s)?s.slice(0,4)+'-'+s.slice(4,6)+'-'+s.slice(6):s;
  if(root==='CrossIndustryInvoice'){const sel=qe('SellerTradeParty'),sum=qe('SpecifiedTradeSettlementHeaderMonetarySummation');
    const lines=[...doc.getElementsByTagName('*')].filter(e=>e.localName==='IncludedSupplyChainTradeLineItem').map(li=>({d:q('Name',li),q:+q('BilledQuantity',li)||1,p:+q('ChargeAmount',li)||0}));
    return {num:q('ID',qe('ExchangedDocument')),type:q('TypeCode',qe('ExchangedDocument'))==='381'?'avoir':'facture',date:dt(q('DateTimeString',qe('IssueDateTime'))),due:dt(q('DateTimeString',qe('SpecifiedTradePaymentTerms'))||''),sup:q('Name',sel),siren:q('ID',qe('SpecifiedLegalOrganization',sel)),tva:q('ID',qe('SpecifiedTaxRegistration',sel)),ht:+q('TaxBasisTotalAmount',sum)||0,tx:+q('TaxTotalAmount',sum)||0,ttc:+q('GrandTotalAmount',sum)||0,fmt:'CII (Factur-X)',lines}}
  if(root==='Invoice'||root==='CreditNote'){const sp=qe('AccountingSupplierParty'),tot=qe('LegalMonetaryTotal');
    const lines=[...doc.getElementsByTagName('*')].filter(e=>e.localName===root+'Line').map(li=>({d:q('Name',li),q:+(q('InvoicedQuantity',li)||q('CreditedQuantity',li))||1,p:+q('PriceAmount',li)||0}));
    return {num:q('ID'),type:root==='CreditNote'?'avoir':'facture',date:q('IssueDate'),due:q('DueDate'),sup:q('RegistrationName',sp)||q('Name',sp),siren:q('CompanyID',qe('PartyLegalEntity',sp)),tva:q('CompanyID',qe('PartyTaxScheme',sp)),ht:+q('TaxExclusiveAmount',tot)||0,tx:+q('TaxAmount',qe('TaxTotal'))||0,ttc:+q('TaxInclusiveAmount',tot)||0,fmt:'UBL',lines}}
  return null}
async function xmlFromPDF(buf){const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);
  let m=s.indexOf('<rsm:CrossIndustryInvoice');if(m<0)m=s.indexOf('CrossIndustryInvoice');
  if(m>=0&&s.lastIndexOf('<?xml',m)>=0){const st=s.lastIndexOf('<?xml',m),en=s.indexOf('CrossIndustryInvoice>',m+30);if(en>0)return new TextDecoder().decode(b.slice(st,en+21))}
  const re=/stream\r?\n/g;let r;while((r=re.exec(s))){const st=r.index+r[0].length,en=s.indexOf('endstream',st);if(en<0)break;const dict=s.slice(Math.max(0,r.index-300),r.index);if(!/FlateDecode/.test(dict))continue;
    try{const ds=new Blob([b.slice(st,en)]).stream().pipeThrough(new DecompressionStream('deflate'));const txt=await new Response(ds).text();if(/CrossIndustryInvoice|urn:oasis:names:specification:ubl/.test(txt))return txt}catch(e){}}
  return null}
async function importRecv(f){let txt=null;if(/\.pdf$/i.test(f.name)||f.type==='application/pdf')txt=await xmlFromPDF(await f.arrayBuffer());else txt=await f.text();
  const inv=txt&&parseInvoiceXML(txt);if(!inv)return toast('Format non reconnu : importez un XML Factur-X/CII, UBL, ou un PDF Factur-X.');
  if((S.recv||[]).some(r=>r.num===inv.num&&r.siren===inv.siren))return toast('Cette facture a déjà été importée.');
  let id;commit('Recevoir la facture '+inv.num,s=>{s.recv=s.recv||[];id=uid();s.recv.push(Object.assign({id,life:[{c:202,t:new Date().toISOString(),by:'Votre plateforme agréée (simulé)'}],at:dPlus(0)},inv))});
  UI.docTab='recv';openWin('recv',id);notify('Facture reçue de '+inv.sup,inv.num+' · '+eur2(inv.ttc),{app:'recv',arg:id});toast('Facture '+inv.num+' de '+inv.sup+' reçue ('+inv.fmt+').')}
function recvAct(id,code){const r=(S.recv||[]).find(x=>x.id===id);if(!r)return;let msg='';
  commit(LIFE[code]+' · '+r.num,s=>{const x=s.recv.find(y=>y.id===id);x.life.push({c:code,t:new Date().toISOString(),by:tm(s.me).nom});
    if(code===205&&x.due&&!s.tasks.some(t=>t.recv===id)){s.tasks.push({id:uid(),t:'Payer la facture '+x.num+' · '+x.sup,due:x.due<dPlus(0)?dPlus(0):x.due,o:s.me,done:false,recv:id});msg='tâche de paiement créée pour le '+fday(x.due)}
    if(code===211)s.tasks.forEach(t=>{if(t.recv===id)t.done=true})});
  toast(LIFE[code]+' : statut transmis au fournisseur via la plateforme (simulé).'+(msg?' Automatisation : '+msg+'.':''))}
const lifeBadge=l=>{const x=l&&l[l.length-1];if(!x)return '';const bad=[210,213,207].includes(x.c),ok=[205,212,211].includes(x.c);return `<span class="chip" style="color:${bad?'var(--bad)':ok?'var(--ok)':'var(--warn)'}"><i></i><span style="color:var(--ink)">${LIFE[x.c]}</span></span>`};
const lifeList=l=>`<ol class="life">${(l||[]).map(x=>`<li class="${[210,213,207].includes(x.c)?'bad':''}"><b>${LIFE[x.c]}</b> <small>${x.c}${LIFE_REQ.includes(x.c)?' · obligatoire':''}</small><span>${new Date(x.t).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${esc(x.by||'')}</span></li>`).join('')}</ol>`;
const DEMO_C={'Atelier Morel':['529147381','8 rue Mercière','69002'],'Groupe Verlaine':['791304629','45 avenue de l’Opéra','75002'],'Studio Nord':['438751208','3 place du Théâtre','59000'],'Maison Caradec':['316498575','21 quai Duguay-Trouin','35000'],'Clinique du Parc':['662083948','155 boulevard de Stalingrad','69006'],'Transports Rives':['905172839','60 boulevard des Dames','13002']};
function einvMigrate(s){if(!s.co)s.co=DEF_CO();s.co.rs=s.co.rs||s.brand;s.seq.avoir=s.seq.avoir||1;
  s.c.forEach(c=>{const m=DEMO_C[c.soc];if(m&&c.siren==null){c.siren=m[0];c.tva=tvaOf(m[0]);c.adr=m[1];c.cp=m[2]}if(!c.kind)c.kind='fr';if(!c.pays)c.pays=c.kind==='etr'?'':'FR'});
  s.docs.forEach(d=>{d.lines.forEach(l=>{if(l.r==null)l.r=20;if(!l.k)l.k='PS'});if(d.type==='facture'&&d.num&&!d.iss&&d.st!=='brouillon'){const c=s.c.find(x=>x.id===d.cid)||{};
    d.iss=d.date+'T09:00:00.000Z';d.due=d.due||ymd(new Date(pd(d.date).getTime()+30*864e5));d.snap={co:Object.assign({},s.co),c:Object.assign({},c)};d.cat=docCat(d);d.life=[{c:200,t:d.iss,by:'Votre plateforme agréée (simulé)'}];
    if(d.st==='paye')d.life.push({c:212,t:new Date(pd(d.date).getTime()+12*864e5).toISOString(),by:'Vous'});d.prev='0';d.hash=fnv(d.num+JSON.stringify(d.lines))}});
  if(!s.recv)s.recv=[{id:uid(),num:'LUM-2026-1187',type:'facture',date:dPlus(-2),due:dPlus(28),sup:'Imprimerie Lumen',siren:'451098768',tva:tvaOf('451098768'),ht:640,tx:128,ttc:768,fmt:'CII (Factur-X)',at:dPlus(-2),lines:[{d:'Cartes de visite (lot de 500)',q:4,p:85},{d:'Plaquettes A4 recto verso',q:1,p:300}],life:[{c:202,t:new Date(Date.now()-2*864e5).toISOString(),by:'Votre plateforme agréée (simulé)'}]}]}
einvMigrate(S);

