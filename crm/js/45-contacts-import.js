/* ----- Import et export des contacts ----- */
function parseCSV(text){text=text.replace(/^﻿/,'');const first=text.split(/\r?\n/)[0]||'';const sep=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?';':(first.includes('\t')?'\t':',');
  const rows=[];let row=[],cur='',q=false;for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
    else if(ch==='"')q=true;else if(ch===sep){row.push(cur);cur=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cur);cur='';if(row.some(x=>x.trim()))rows.push(row);row=[]}else cur+=ch}
  row.push(cur);if(row.some(x=>x.trim()))rows.push(row);return rows}
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const COLS={soc:['societe','entreprise','company','organisation','organization','organization name','organization 1 name','raison sociale','client'],nom:['nom complet','name','full name','contact','interlocuteur','display name'],first:['prenom','first name','given name'],last:['nom','last name','family name','surname'],mail:['email','e mail','mail','courriel','e mail address','e mail 1 value','email address','adresse e mail'],tel:['telephone','phone','tel','mobile','portable','business phone','mobile phone','phone 1 value','primary phone','numero'],ville:['ville','city','business city','home city','address 1 city','localite']};
function rowsToContacts(rows){if(rows.length<2)return [];const head=rows[0].map(norm);const idx={};
  Object.keys(COLS).forEach(k=>{let i=head.findIndex(x=>COLS[k].includes(x));if(i<0)i=head.findIndex(x=>COLS[k].some(c=>x.startsWith(c+' ')||x===c));idx[k]=i});
  return rows.slice(1).map(r=>{const g=k=>idx[k]>=0?String(r[idx[k]]||'').trim():'';let nom=g('nom');const fl=[g('first'),g('last')].filter(Boolean).join(' ');if(!nom||(idx.first>=0&&fl))nom=fl||nom;
    return {soc:g('soc')||nom,nom,mail:g('mail'),tel:g('tel'),ville:g('ville')}}).filter(c=>c.soc)}
function parseVCF(text){return text.split(/BEGIN:VCARD/i).slice(1).map(card=>{const lines=card.replace(/\r?\n[ \t]/g,'').split(/\r?\n/);const get=k=>{const l=lines.find(x=>new RegExp('^'+k+'[;:]','i').test(x));return l?l.slice(l.indexOf(':')+1).replace(/\\,/g,',').replace(/\;/g,';').trim():''};
  const fn=get('FN')||get('N').split(';').reverse().filter(Boolean).join(' ');const org=get('ORG').split(';')[0];const adr=get('ADR').split(';');return {soc:org||fn,nom:fn,mail:get('EMAIL'),tel:get('TEL'),ville:adr[3]||''}}).filter(c=>c.soc)}
function importContacts(list,src){const seen=new Set(S.c.map(c=>(c.mail||'').toLowerCase()).filter(Boolean)),seenS=new Set(S.c.map(c=>norm(c.soc)));const add=[];let dup=0;
  list.forEach(c=>{const m=(c.mail||'').toLowerCase();if((m&&seen.has(m))||(!m&&seenS.has(norm(c.soc)))){dup++;return}if(m)seen.add(m);seenS.add(norm(c.soc));add.push({id:uid(),...c})});
  if(!add.length)return toast(dup?'Aucun nouveau contact : '+dup+' déjà présent'+(dup>1?'s':'')+'.':'Aucun contact trouvé dans ce fichier.');
  commit('Importer '+add.length+' contact'+(add.length>1?'s':''),s=>{s.c.push(...add)});toast(add.length+' contact'+(add.length>1?'s importés':' importé')+(src?' depuis '+src:'')+(dup?', '+dup+' doublon'+(dup>1?'s ignorés':' ignoré'):''))}
function exportContacts(){const q=v=>{v=String(v??'');return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const csv='﻿'+[['Société','Interlocuteur','E-mail','Téléphone','Adresse','Code postal','Ville','SIREN','TVA',...(S.cf.c||[]).map(f=>f.l)],...S.c.map(c=>[c.soc,c.nom,c.mail,c.tel,c.adr,c.cp,c.ville,c.siren,c.tva,...(S.cf.c||[]).map(f=>cfShow(f,(c.cf||{})[f.id])??'')])].map(r=>r.map(q).join(';')).join('\r\n');
  saveFile('contacts-'+dPlus(0)+'.csv',new Blob([csv],{type:'text/csv'}))}

