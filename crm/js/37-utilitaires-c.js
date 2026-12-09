/* ----- Utilitaires étape C ----- */
function draftQuote(s,cid,lines,extra){const d=Object.assign({id:uid(),type:'devis',num:'D-'+new Date().getFullYear()+'-'+String(s.seq.devis++).padStart(3,'0'),cid,date:dPlus(0),st:'brouillon',lines:lines.map(l=>Object.assign({id:uid(),r:20,k:'PS'},l))},extra||{});s.docs.push(d);return d}
const pct=v=>(Math.round((+v||0)*10)/10).toLocaleString('fr-FR')+' %';
const sub2=(arr,id)=>(arr||[]).filter(x=>x.id!==id);

