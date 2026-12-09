// Relie un projet d'un préréglage à son dépôt git : activité (12 semaines) et journal de « ce qui a été fait ».
// Usage : node scripts/git-journal.mjs <préréglage.js> <clé> <dossier du dépôt> <owner/repo> [branche]
// Le bloc /*GIT:<clé>*/ … /*END:<clé>*/ du préréglage est réécrit. Relancer puis `node scripts/build-demos.mjs` pour rafraîchir.
// Robots (dependabot, github-actions) et commits de fusion exclus.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
const [preset,key,dir,slug,branch]=process.argv.slice(2);if(!slug)throw new Error('Usage : préréglage clé dossier owner/repo [branche]');
const ref=branch||'HEAD';
const raw=execFileSync('git',['-C',dir,'log',ref,'--no-merges','--format=%h%x09%ad%x09%an%x09%s','--date=short'],{encoding:'utf8'}).split('\n').filter(Boolean).map(l=>l.split('\t')).filter(([,,a])=>!/\[bot\]/.test(a));
const today=new Date(),day=86400000,weeks=Array(12).fill(0),by={};let c30=0;
for(const [,d,a] of raw){const age=Math.floor((today-new Date(d+'T12:00:00'))/day);if(age<84)weeks[11-Math.floor(age/7)]++;if(age<30){c30++;by[a]=(by[a]||0)+1}}
const data={repo:slug,git:{src:slug,at:today.toISOString().slice(0,10),last:raw[0]?raw[0][1]:'',c30,weeks,by:Object.entries(by).sort((a,b)=>b[1]-a[1])},log:raw.map(([h,d,a,s])=>[d,a.split(' ')[0],s,h])};
const src=readFileSync(preset,'utf8'),re=new RegExp(`/\\*GIT:${key}\\*/[\\s\\S]*?/\\*END:${key}\\*/`);
if(!re.test(src))throw new Error(`Bloc /*GIT:${key}*/ … /*END:${key}*/ introuvable dans ${preset}`);
writeFileSync(preset,src.replace(re,`/*GIT:${key}*/${JSON.stringify(key)}:${JSON.stringify(data).replace(/<\//g,"<\\/")},/*END:${key}*/`));
console.log(`${key} : ${raw.length} commits, ${c30} sur 30 jours, dernier le ${data.git.last}`);
