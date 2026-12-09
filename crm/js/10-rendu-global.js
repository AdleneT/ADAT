/* ----- Rendu global ----- */
function render(){
  syncApps();S.desk.forEach(d=>{if(d.ds==null&&d.owner===S.me&&!d.parent)d.ds=UI.desk});if(UI.desk>=deskCount())UI.desk=deskCount()-1;applyPrefs();
  const a=document.activeElement,aid=a&&(a.id||a.dataset.notetext||a.dataset.rename||a.dataset.postit||(a.hasAttribute&&a.hasAttribute('data-qnote')?'qnote':'')),ss=a&&a.selectionStart;
  renderMB();renderDesk();renderDock();renderWins();renderChat();hydrate();renderSpaces();if(UI.nc)renderNC();sigBind();
  if(aid&&document.activeElement!==a){const el=document.getElementById(aid)||document.querySelector(`[data-notetext="${aid}"],[data-rename="${aid}"],[data-postit="${aid}"]`)||(aid==='qnote'?$('[data-qnote]'):null);if(el){el.focus();try{el.setSelectionRange(ss,ss)}catch(e){}}}
}

