/* ----- PDF avec XML Factur-X intégré (pièce jointe factur-x.xml, métadonnées XMP Factur-X) ----- */
const WIN={'€':128,'‚':130,'„':132,'…':133,'Œ':140,'‘':145,'’':146,'“':147,'”':148,'•':149,'–':150,'—':151,'œ':156,'Ÿ':159};
const pdfTxt=s=>{let o='';for(const ch of String(s==null?'':s)){let c=ch.charCodeAt(0);if(ch===' '||ch===' ')c=32;else if(WIN[ch])c=WIN[ch];else if(c>255)c=63;const b=String.fromCharCode(c);o+=b==='('||b===')'||b==='\\'?'\\'+b:b}return o};
const HW={' ':278,',':278,'.':278,'-':333,'%':889,'€':556,'/':278,'(':333,')':333,':':278};
const tw=(s,sz,bold)=>{let w=0;for(const ch of String(s)){w+=/[0-9]/.test(ch)?556:HW[ch]||(ch===' '?278:/[A-Z]/.test(ch)?680:/[mwMW]/.test(ch)?800:/[il]/.test(ch)?240:540)}return w*sz/1000*(bold?1.04:1)};
function wrap(s,sz,max){const out=[];String(s||'').split('\n').forEach(par=>{let line='';par.split(' ').forEach(w=>{const t=line?line+' '+w:w;if(tw(t,sz)>max&&line){out.push(line);line=w}else line=t});out.push(line)});return out}
function buildPDF(d,xml){const co=d.snap.co,c=d.snap.c,t=docTot(d),cat=d.cat||docCat(d),av=d.type==='avoir';const W=595,H=842,M=48;
  const pages=[];let ops=[],y=0;const newPage=()=>{ops=[];pages.push(ops);y=H-M};
  const T=(x,yy,s,sz,b,rgb)=>ops.push(`BT /${b?'F2':'F1'} ${sz} Tf ${rgb||'0.11 0.11 0.12'} rg ${x.toFixed(1)} ${yy.toFixed(1)} Td (${pdfTxt(s)}) Tj ET`);
  const TR=(xr,yy,s,sz,b,rgb)=>T(xr-tw(s,sz,b),yy,s,sz,b,rgb);
  const line=(x1,y1,x2,y2,g)=>ops.push(`${g||'0.85'} G 0.6 w ${x1} ${y1} m ${x2} ${y2} l S`);
  const e2=n=>eur2(n).replace(/ /g,' ');
  newPage();
  T(M,y,co.rs,15,true);y-=16;[fullAdr(co),'SIREN '+co.siren+' · TVA '+co.tva].forEach(l=>{T(M,y,l,9,false,'0.4 0.4 0.42');y-=12});
  TR(W-M,H-M,(av?'AVOIR ':'FACTURE ')+d.num,15,true);TR(W-M,H-M-16,'Date d’émission : '+fdate(d.date),9,false,'0.4 0.4 0.42');
  if(!av)TR(W-M,H-M-28,'Échéance : '+fdate(d.due),9,false,'0.4 0.4 0.42');if(d.refNum)TR(W-M,H-M-40,'Avoir sur la facture '+d.refNum,9,false,'0.4 0.4 0.42');
  y-=22;const bx=W/2+10;T(bx,y,'Client',8,true,'0.45 0.45 0.47');let yy=y-13;
  [c.soc,c.nom,fullAdr(c),c.siren&&scopeOf(c)==='B2B'?'SIREN '+c.siren:'',c.tva?'TVA '+c.tva:''].filter(Boolean).forEach(l=>{T(bx,yy,l,10,l===c.soc);yy-=13});
  T(M,y,'Opération',8,true,'0.45 0.45 0.47');let y2=y-13;[CATS[cat],d.dl?'Date de '+(cat==='PS'?'réalisation':'livraison')+' : '+fdate(d.dl):'',d.po?'Commande : '+d.po:''].filter(Boolean).forEach(l=>{T(M,y2,l,10);y2-=13});
  if(cat!=='PS'){T(M,y2-4,'Livraison',8,true,'0.45 0.45 0.47');y2-=17;wrap(d.livr||fullAdr(c),10,W/2-M-20).forEach(l=>{T(M,y2,l,10);y2-=13})}
  y=Math.min(yy,y2)-18;
  const head=()=>{line(M,y+12,W-M,y+12,'0.75');T(M,y,'Désignation',8,true,'0.45 0.45 0.47');TR(330,y,'Qté',8,true,'0.45 0.45 0.47');TR(410,y,'Prix unitaire HT',8,true,'0.45 0.45 0.47');TR(460,y,'TVA',8,true,'0.45 0.45 0.47');TR(W-M,y,'Total HT',8,true,'0.45 0.45 0.47');y-=8;line(M,y,W-M,y);y-=14};
  head();
  d.lines.forEach(l=>{const ls=wrap(l.d,10,240);if(y-ls.length*13<150){newPage();head()}const r=l.r==null?20:+l.r;
    TR(330,y,String(+l.q||0),10);TR(410,y,e2(+l.p||0),10);TR(460,y,String(r).replace('.',',')+' %',10);TR(W-M,y,e2((+l.q||0)*(+l.p||0)),10);
    ls.forEach((s,i)=>{T(M,y,s,10);if(i<ls.length-1)y-=13});T(M,y-11,l.k==='LB'?'Bien':'Service',7.5,false,'0.55 0.55 0.57');y-=26;line(M,y+10,W-M,y+10,'0.92')});
  if(y<190){newPage()}y-=6;const tx=360;
  t.rates.forEach(x=>{T(tx,y,'TVA '+String(x.r).replace('.',',')+' % sur '+e2(x.base),9,false,'0.4 0.4 0.42');TR(W-M,y,e2(x.tva),9);y-=14});
  T(tx,y,'Total HT',10);TR(W-M,y,e2(t.ht),10);y-=14;T(tx,y,'Total TVA',10);TR(W-M,y,e2(t.tva),10);y-=6;line(tx,y,W-M,y,'0.6');y-=16;
  T(tx,y,av?'Total de l’avoir TTC':'Net à payer TTC',12,true);TR(W-M,y,e2(t.ttc),12,true);
  let fy=M+76;const legal=[(av?'':'Paiement par virement au plus tard le '+fdate(d.due)+(co.iban?' · IBAN '+co.iban+(co.bic?' · BIC '+co.bic:''):'')),
    'En cas de retard de paiement : pénalités de '+co.penal+' et indemnité forfaitaire pour frais de recouvrement de 40 € (art. L441-10 du Code de commerce). Pas d’escompte pour paiement anticipé.',
    co.regime==='deb'&&cat!=='LB'?'Option pour le paiement de la taxe d’après les débits.':'',
    t.rates.some(x=>x.r===0)?'Exonération de TVA sur les lignes à 0 %.':'',
    co.rs+', '+co.forme+' au capital de '+co.capital+' € · RCS '+co.rcs+' '+co.siren+' · TVA '+co.tva,
    'Facture électronique au format Factur-X (EN 16931) : les données structurées sont jointes au fichier (factur-x.xml). Empreinte '+d.hash].filter(Boolean);
  let fl=[];legal.forEach(s=>fl=fl.concat(wrap(s,7.5,W-2*M)));fy=M+fl.length*10;line(M,fy+8,W-M,fy+8,'0.85');fl.forEach(s=>{T(M,fy-4,s,7.5,false,'0.4 0.4 0.42');fy-=10});
  pages.forEach((p,i)=>{if(pages.length>1)p.push(`BT /F1 7.5 Tf 0.55 0.55 0.57 rg ${W-M-40} 24 Td (${pdfTxt('Page '+(i+1)+'/'+pages.length)}) Tj ET`)});
  // Assemble
  const enc=new TextEncoder(),xb=enc.encode(xml);let xs='';for(let i=0;i<xb.length;i++)xs+=String.fromCharCode(xb[i]);
  const now=new Date(),pd2=n=>String(n).padStart(2,'0'),pdfDate=`D:${now.getFullYear()}${pd2(now.getMonth()+1)}${pd2(now.getDate())}${pd2(now.getHours())}${pd2(now.getMinutes())}${pd2(now.getSeconds())}`;
  const iso=now.toISOString().replace(/\.\d+Z$/,'Z');
  const xmp=`<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:pdfaid="http://www.aiim.org/pdfa/ns/id/"><pdfaid:part>3</pdfaid:part><pdfaid:conformance>B</pdfaid:conformance></rdf:Description>
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xe((av?'Avoir ':'Facture ')+d.num)}</rdf:li></rdf:Alt></dc:title><dc:creator><rdf:Seq><rdf:li>${xe(co.rs)}</rdf:li></rdf:Seq></dc:creator></rdf:Description>
<rdf:Description rdf:about="" xmlns:xmp="http://ns.adobe.com/xap/1.0/"><xmp:CreatorTool>CRM-OS</xmp:CreatorTool><xmp:CreateDate>${iso}</xmp:CreateDate><xmp:ModifyDate>${iso}</xmp:ModifyDate></rdf:Description>
<rdf:Description rdf:about="" xmlns:pdf="http://ns.adobe.com/pdf/1.3/"><pdf:Producer>CRM-OS</pdf:Producer></rdf:Description>
<rdf:Description rdf:about="" xmlns:fx="urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#"><fx:DocumentType>INVOICE</fx:DocumentType><fx:DocumentFileName>factur-x.xml</fx:DocumentFileName><fx:Version>1.0</fx:Version><fx:ConformanceLevel>EN 16931</fx:ConformanceLevel></rdf:Description>
<rdf:Description rdf:about="" xmlns:pdfaExtension="http://www.aiim.org/pdfa/ns/extension/" xmlns:pdfaSchema="http://www.aiim.org/pdfa/ns/schema#" xmlns:pdfaProperty="http://www.aiim.org/pdfa/ns/property#"><pdfaExtension:schemas><rdf:Bag><rdf:li rdf:parseType="Resource"><pdfaSchema:schema>Factur-X PDFA Extension Schema</pdfaSchema:schema><pdfaSchema:namespaceURI>urn:factur-x:pdfa:CrossIndustryDocument:invoice:1p0#</pdfaSchema:namespaceURI><pdfaSchema:prefix>fx</pdfaSchema:prefix><pdfaSchema:property><rdf:Seq>${['DocumentFileName','DocumentType','Version','ConformanceLevel'].map(n=>`<rdf:li rdf:parseType="Resource"><pdfaProperty:name>${n}</pdfaProperty:name><pdfaProperty:valueType>Text</pdfaProperty:valueType><pdfaProperty:category>external</pdfaProperty:category><pdfaProperty:description>${n}</pdfaProperty:description></rdf:li>`).join('')}</rdf:Seq></pdfaSchema:property></rdf:li></rdf:Bag></pdfaExtension:schemas></rdf:Description>
</rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
  let xmpS='';const xmpB=enc.encode(xmp);for(let i=0;i<xmpB.length;i++)xmpS+=String.fromCharCode(xmpB[i]);
  const objs=[];const add=s=>{objs.push(s);return objs.length};
  const nP=pages.length;const firstPage=7;// 1 catalog,2 pages,3 F1,4 F2,5 embedded,6 filespec, then metadata, info, pages...
  const ids={cat:1,pages:2,f1:3,f2:4,ef:5,fs:6,meta:7,info:8};const pageIds=[],contIds=[];let k=9;pages.forEach(()=>{pageIds.push(k++);contIds.push(k++)});
  const O={};
  O[ids.cat]=`<< /Type /Catalog /Pages 2 0 R /Metadata 7 0 R /Names << /EmbeddedFiles << /Names [(factur-x.xml) 6 0 R] >> >> /AF [6 0 R] /PageMode /UseAttachments /Lang (fr-FR) >>`;
  O[ids.pages]=`<< /Type /Pages /Kids [${pageIds.map(i=>i+' 0 R').join(' ')}] /Count ${nP} >>`;
  O[ids.f1]=`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`;
  O[ids.f2]=`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`;
  O[ids.ef]=`<< /Type /EmbeddedFile /Subtype /text#2Fxml /Params << /ModDate (${pdfDate}) /Size ${xs.length} >> /Length ${xs.length} >>\nstream\n${xs}\nendstream`;
  O[ids.fs]=`<< /Type /Filespec /F (factur-x.xml) /UF (factur-x.xml) /Desc (Factur-X) /AFRelationship /Data /EF << /F 5 0 R /UF 5 0 R >> >>`;
  O[ids.meta]=`<< /Type /Metadata /Subtype /XML /Length ${xmpS.length} >>\nstream\n${xmpS}\nendstream`;
  O[ids.info]=`<< /Title (${pdfTxt((av?'Avoir ':'Facture ')+d.num)}) /Author (${pdfTxt(co.rs)}) /Creator (CRM-OS) /Producer (CRM-OS) /CreationDate (${pdfDate}) /ModDate (${pdfDate}) >>`;
  pages.forEach((p,i)=>{const cs=p.join('\n');O[pageIds[i]]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contIds[i]} 0 R >>`;O[contIds[i]]=`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`});
  let out='%PDF-1.7\n%\xe2\xe3\xcf\xd3\n';const off=[];for(let i=1;i<k;i++){off[i]=out.length;out+=`${i} 0 obj\n${O[i]}\nendobj\n`}
  const xr=out.length;const fid=fnv(d.num+d.hash).padEnd(32,'0');out+=`xref\n0 ${k}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('');
  out+=`trailer\n<< /Size ${k} /Root 1 0 R /Info 8 0 R /ID [<${fid}> <${fid}>] >>\nstartxref\n${xr}\n%%EOF\n`;
  const bytes=new Uint8Array(out.length);for(let i=0;i<out.length;i++)bytes[i]=out.charCodeAt(i)&255;return bytes}
function exportDoc(id,fmt){const d=S.docs.find(x=>x.id===id);if(!d||!d.iss)return;const base=(d.type==='avoir'?'avoir-':'facture-')+d.num;
  if(fmt==='cii')return saveFile(base+'-factur-x.xml',new Blob([buildCII(d)],{type:'application/xml'}));
  if(fmt==='ubl')return saveFile(base+'-ubl.xml',new Blob([buildUBL(d)],{type:'application/xml'}));
  return saveFile(base+'.pdf',new Blob([buildPDF(d,buildCII(d))],{type:'application/pdf'}))}

