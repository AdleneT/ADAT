/* ----- Commandes ----- */
const uniq=(base,type)=>{let n=base,i=2;while(mine().some(d=>d.name===n&&d.type===type))n=base+' '+i++;return n};
function newItem(type,parent,extra){let item;const lab={folder:'Nouveau dossier',note:'Nouvelle note',postit:'Nouveau post-it',smart:'Nouveau dossier intelligent'}[type];
  commit(lab,s=>{item=Object.assign({id:uid(),type,name:type==='postit'?'Post-it':uniq(type==='smart'?'Dossier intelligent':lab,type),text:'',x:null,y:null,parent:parent||null,owner:s.me},extra||{});if(type==='postit')item.color='jaune';s.desk.push(item);UI.sel=item.id});
  if(type==='postit'){setTimeout(()=>{const el=$(`[data-postit="${item.id}"]`);el&&el.focus()},30);return item}
  openWin(type,item.id);setTimeout(()=>{const el=document.querySelector(`[data-rename="${item.id}"]`);if(el){el.focus();el.select()}},30);return item}
