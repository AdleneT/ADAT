/* ----- Démarrage (toujours le dernier fichier) ----- */
/* Vocabulaire du métier : un préréglage peut renommer les applis, leurs champs, les widgets et les étapes du pipeline (PRE.rename). */
if(PRE&&PRE.rename){const R=PRE.rename;
  for(const k in R.mods||{}){const m=R.mods[k],g=GMOD[k];if(!g)continue;const {fieldL,...o}=m;Object.assign(g,o);if(MODS[k])Object.assign(MODS[k],{t:g.t,d:g.d,for:g.for});for(const f of g.fields||[])if(fieldL&&fieldL[f.id])f.l=fieldL[f.id]}
  for(const k in R.apps||{})if(APPS[k])APPS[k].t=R.apps[k];
  for(const k in R.widgets||{})if(WIDGETS[k])WIDGETS[k].t=R.widgets[k];
  STAGES.forEach(s=>{if(R.stages&&R.stages[s[0]])s[1]=R.stages[s[0]]})}
render();renderLock();if(CLOUD)CLOUD.start();
}
