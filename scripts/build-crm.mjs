// Assemble le socle du CRM à partir des modules de crm/ et écrit public/app/index.html.
// Les sources : crm/index.html (coquille), crm/styles/*.css et crm/js/*.js, concaténés dans l'ordre de leur numéro.
// Le résultat reste un fichier unique et autonome : il marche hors ligne, sur Vercel comme sur n'importe quel serveur.
// Usage : node scripts/build-crm.mjs (lancé aussi par npm run build et npm run dev).
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT=fileURLToPath(new URL('..',import.meta.url));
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

/** Manifeste d'appli installable (écran d'accueil, plein écran, hors ligne via /adat-sw.js). */
export function manifest(name,short,start){return JSON.stringify({name,short_name:short.slice(0,12),start_url:start,scope:start,id:start,display:'standalone',orientation:'portrait',background_color:'#eef0f4',theme_color:'#eef0f4',lang:'fr',
  icons:[{src:'/pwa/icon-192.png',sizes:'192x192',type:'image/png'},{src:'/pwa/icon-512.png',sizes:'512x512',type:'image/png'},{src:'/pwa/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},null,1)}

if(fileURLToPath(import.meta.url)===process.argv[1]){
  const out=buildCrm();
  mkdirSync(join(ROOT,'public/app'),{recursive:true});
  writeFileSync(join(ROOT,'public/app/index.html'),out);
  writeFileSync(join(ROOT,'public/app/manifest.webmanifest'),manifest('ADAT','ADAT','/app'));
  console.log(`public/app/index.html (${Math.round(out.length/1024)} Ko)`);
}
