// Génère les démos clientes à partir du socle /app/index.html et des préréglages de demos/presets/,
// puis calcule les empreintes SHA-256 des scripts en ligne pour la politique de sécurité (CSP) de next.config.ts.
// Usage : node scripts/build-demos.mjs (lancé aussi par npm run build et npm run dev, après build-crm.mjs).
import {readFileSync,writeFileSync,mkdirSync,readdirSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {manifest} from './build-crm.mjs';

const base=readFileSync('public/app/index.html','utf8');
const pages={'/app':base};
for(const f of readdirSync('public/demos/presets').filter(f=>f.endsWith('.js'))){
  const name=f.replace(/\.js$/,''),js=readFileSync('public/demos/presets/'+f,'utf8');
  const fonts=(js.match(/fonts:'([^']+)'/)||[])[1];
  const css=(js.match(/css:`([^`]+)`/)||[])[1]||'';
  const title=(js.match(/title:'([^']+)'/)||[])[1];
  let out=base.replace(/<title>[^<]*<\/title>/,()=>`<title>${title}</title>`);
  out=out.replace('</head>',()=>`${fonts?`<link href="${fonts}" rel="stylesheet">\n`:''}<style>${css}</style>\n<script>\n${js}\n</script>\n</head>`);
  if(out===base)throw new Error('injection impossible pour '+name);
  out=out.replace('href="/app/manifest.webmanifest"',()=>`href="/demos/${name}/manifest.webmanifest"`);
  mkdirSync('public/demos/'+name,{recursive:true});writeFileSync(`public/demos/${name}/index.html`,out);
  writeFileSync(`public/demos/${name}/manifest.webmanifest`,manifest(title||name,(title||name).split(/\s+[·|—-]\s+/)[0],'/demos/'+name));console.log('public/demos/'+name+'/index.html');
  pages['/demos/'+name]=out;
}

// Les scripts imbriqués dans des gabarits (pages de devis, formulaires) ferment par <\/script> : seul le vrai </script> termine un bloc.
const hashes={};
for(const [path,html] of Object.entries(pages)){
  hashes[path]=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+createHash('sha256').update(m[1],'utf8').digest('base64')+"'");
  if(!hashes[path].length)throw new Error('aucun script trouvé dans '+path);
}
if(!existsSync('.generated'))mkdirSync('.generated');
writeFileSync('.generated/csp-hashes.json',JSON.stringify(hashes,null,1));
console.log('.generated/csp-hashes.json ('+Object.keys(hashes).length+' pages)');
