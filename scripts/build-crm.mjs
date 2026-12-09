// Assemble le socle du CRM à partir des modules de crm/ et écrit public/app/index.html.
// Les sources : crm/index.html (coquille), crm/styles/*.css et crm/js/*.js, concaténés dans l'ordre de leur numéro.
// Le résultat reste un fichier unique et autonome : il marche hors ligne, sur Vercel comme sur n'importe quel serveur.
// Usage : node scripts/build-crm.mjs (lancé aussi par npm run build et npm run dev).
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';

const ROOT=new URL('..',import.meta.url).pathname;
const read=p=>readFileSync(join(ROOT,p),'utf8');
const parts=dir=>readdirSync(join(ROOT,dir)).filter(f=>/^\d\d-.+\.(css|js)$/.test(f)).sort().map(f=>read(join(dir,f)));

export function buildCrm(){
  const shell=read('crm/index.html');
  const css=parts('crm/styles').join('').replace(/\n$/,'');
  const js=parts('crm/js').join('').replace(/\n$/,'');
  if(!shell.includes('<!--@styles-->')||!shell.includes('<!--@scripts-->'))throw new Error('crm/index.html : marqueurs <!--@styles--> ou <!--@scripts--> absents');
  // Fonction de remplacement : un « $ » dans le code ne doit pas être interprété par replace().
  return shell.replace('<!--@styles-->',()=>css).replace('<!--@scripts-->',()=>js);
}

if(import.meta.url===`file://${process.argv[1]}`){
  const out=buildCrm();
  mkdirSync(join(ROOT,'public/app'),{recursive:true});
  writeFileSync(join(ROOT,'public/app/index.html'),out);
  console.log(`public/app/index.html (${Math.round(out.length/1024)} Ko)`);
}
