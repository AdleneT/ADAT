/* ----- Fichiers à télécharger (capacité de l'artifact, lien en secours) ----- */
async function saveFile(filename,data){let dl=null;try{dl=window.claude&&await window.claude.use('downloads')}catch(e){}
  if(!dl){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));const a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true}
  try{await dl.save({filename,data});return true}catch(e){const c=e&&e.code;if(c!=='declined')toast(c==='rejected_extension'?'Ce format ne peut pas être téléchargé ici.':'Téléchargement impossible dans cette vue.');return false}}

