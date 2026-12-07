// Instantané de l'activité git d'un dépôt pour le module Projets d'ADAT (champ `git` d'un projet).
// Usage : node scripts/git-stats.mjs <chemin du dépôt> [nom affiché]  → imprime l'objet JSON à coller dans un préréglage.
// Les robots (dependabot, github-actions) sont exclus. 12 dernières semaines, de la plus ancienne à la plus récente.
import {execFileSync} from 'node:child_process';
const [dir,name]=process.argv.slice(2);if(!dir)throw new Error('Chemin du dépôt manquant');
const log=execFileSync('git',['-C',dir,'log','--all','--no-merges','--since=84.days','--format=%an\t%cd','--date=short'],{encoding:'utf8'}).split('\n').filter(Boolean).map(l=>l.split('\t')).filter(([a])=>!/\[bot\]/.test(a));
const last=execFileSync('git',['-C',dir,'log','--all','-1','--format=%cd','--date=short'],{encoding:'utf8'}).trim();
const today=new Date(),day=86400000,weeks=Array(12).fill(0),by={};let c30=0;
for(const [a,d] of log){const age=Math.floor((today-new Date(d+'T12:00:00'))/day);if(age<84)weeks[11-Math.floor(age/7)]++;if(age<30){c30++;by[a]=(by[a]||0)+1}}
console.log(JSON.stringify({src:name||dir,at:today.toISOString().slice(0,10),last,c30,weeks,by:Object.entries(by).sort((a,b)=>b[1]-a[1])}));
