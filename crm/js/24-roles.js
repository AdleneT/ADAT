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
  <p class="hint">Ces droits filtrent l’interface dans ce navigateur. Ils deviendront une vraie sécurité avec le serveur, qui les vérifiera aussi de son côté.</p>`}

