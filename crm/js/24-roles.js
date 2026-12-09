/* ----- Rôles et permissions ----- */
const PERMS=[['write','Peut modifier les données'],['delete','Peut supprimer'],['invoice','Peut émettre factures et avoirs'],['seeInv','Voit les devis et factures'],['dash','Voit le tableau de bord'],['settings','Accède aux réglages de l’entreprise'],['store','Installe des modules']];
const ROLE_N={admin:'Administrateur',commercial:'Commercial',tech:'Technicien',lecture:'Lecture seule'};
function rolesSeed(s){if(!s.roleDefs)s.roleDefs={admin:{write:1,delete:1,invoice:1,seeInv:1,dash:1,settings:1,store:1},commercial:{write:1,delete:0,invoice:0,seeInv:1,dash:1,settings:0,store:0},tech:{write:1,delete:0,invoice:0,seeInv:0,dash:0,settings:0,store:0},lecture:{write:0,delete:0,invoice:0,seeInv:1,dash:1,settings:0,store:0}};
  if(!s.roles)s.roles={cam:'admin',hug:'commercial',ine:'commercial',mal:'tech'}}
const roleOf=u=>(S.roles&&S.roles[u||S.me])||'admin';
const can=p=>{const r=S.roleDefs&&S.roleDefs[roleOf()];return !r||!!r[p]};
let COMMIT_FREE=false;
const ADMIN_TABS=['marque','factu','champs','objets','pipes','modules','auto','donnees','equipe'];
function teamSettings(){return `<p class="hint" style="margin-top:0">Choisissez le rôle de chaque membre, puis ce que chaque rôle peut faire. Les changements s’appliquent tout de suite.</p>
  <div class="lst">${TEAM.map(t=>`<div class="row"><span>${av(t.id)} ${esc(t.nom)}</span><select class="in" data-role="${t.id}" style="width:auto" ${t.id===S.me?'disabled title="Vous ne pouvez pas changer votre propre rôle"':''}>${opt(Object.entries(ROLE_N),roleOf(t.id))}</select></div>`).join('')}</div>
  <h4>Droits par rôle</h4><table class="perm"><thead><tr><th></th>${Object.values(ROLE_N).map(n=>`<th>${esc(n)}</th>`).join('')}</tr></thead><tbody>${PERMS.map(([k,l])=>`<tr><td>${esc(l)}</td>${Object.keys(ROLE_N).map(r=>`<td><input type="checkbox" data-perm="${r}|${k}" ${S.roleDefs[r][k]?'checked':''} ${r==='admin'?'disabled':''} aria-label="${esc(ROLE_N[r]+' : '+l)}"></td>`).join('')}</tr>`).join('')}</tbody></table>
  <p class="hint">${CLOUD?'Ces droits sont aussi vérifiés par le serveur : un membre ne peut pas les contourner, même en dehors de l’appli. Une facture émise ne peut plus être modifiée ni supprimée.':'Ces droits filtrent l’interface dans ce navigateur. Reliée au cloud ADAT, l’instance les fait aussi vérifier par le serveur.'}</p>`}
/* Fiche réservée (cloud) : visible par toute l'équipe, ou seulement par son créateur et les admins. Vérifié par la base (acl). */
function aclCtl(k,x){if(!CLOUD||!x)return '';const priv=Array.isArray(x.acl);
  return `<label class="hint" style="display:inline-flex;align-items:center;gap:6px;margin-left:auto">Visible par <select class="in" data-acl="${esc(k)}|${esc(x.id)}" style="width:auto"><option value="all"${priv?'':' selected'}>toute l’équipe</option><option value="me"${priv?' selected':''}>moi et les admins</option></select></label>`}
document.addEventListener('change',e=>{const el=e.target.closest&&e.target.closest('[data-acl]');if(!el)return;const [k,id]=el.dataset.acl.split('|');
  commit(el.value==='me'?'Réserver la fiche':'Partager la fiche',s=>{const arr=k==='c'?s.c:k==='deals'?s.deals:null;const x=arr&&arr.find(y=>String(y.id)===id);if(!x)return;if(el.value==='me')x.acl=[];else delete x.acl});
  toast(el.value==='me'?'Fiche réservée : seuls vous et les administrateurs la voient.':'Fiche visible par toute l’équipe.')});

