// Génère les démos clientes à partir du socle /app/index.html et des préréglages de demos/presets/.
// Usage : node scripts/build-demos.mjs (à relancer après chaque modification du socle ou d'un préréglage).
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
const base=readFileSync('public/app/index.html','utf8');
for(const f of readdirSync('public/demos/presets').filter(f=>f.endsWith('.js'))){
  const name=f.replace(/\.js$/,''),js=readFileSync('public/demos/presets/'+f,'utf8');
  const fonts=(js.match(/fonts:'([^']+)'/)||[])[1];
  const css=(js.match(/css:`([^`]+)`/)||[])[1]||'';
  const title=(js.match(/title:'([^']+)'/)||[])[1];
  let out=base.replace(/<title>[^<]*<\/title>/,`<title>${title}</title>`);
  out=out.replace('</head>',`${fonts?`<link href="${fonts}" rel="stylesheet">\n`:''}<style>${css}</style>\n<script>\n${js}\n</script>\n</head>`);
  if(out===base)throw new Error('injection impossible pour '+name);
  mkdirSync('public/demos/'+name,{recursive:true});writeFileSync(`public/demos/${name}/index.html`,out);console.log('public/demos/'+name+'/index.html');
}
