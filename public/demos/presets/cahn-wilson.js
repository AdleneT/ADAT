/* Démo « Cahn Wilson » : cabinet d'avocats d'affaires spéciales (prévention, procédures collectives, reprises, contentieux).
   Démo de prospection construite sur l'instance YOLOAD (suivi des dossiers par avancement, jalons, feuille de route),
   sans aucune donnée YOLOAD ni Supabase : tout tourne dans le navigateur. Clients, dossiers, équipe et montants sont FICTIFS. */
window.ADAT_PRESET={
  key:'adat-demo-cahn-wilson-v4',
  metier:'avocats',
  /* Mode clair seul et fond de la marque : pas de personnalisation (demande de Rade, 9 déc. 2026). */
  fixed:{theme:'light',wall:'cahnwilson',accent:'#0b0b0b'},
  title:'Cahn Wilson · CRM sur mesure ADAT',
  fonts:'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&display=swap',
  css:`:root{--solid:light-dark(#fff,#0b0b0b);--cw-d:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;--cw-filet:light-dark(rgba(0,0,0,.14),rgba(255,255,255,.16));--accent:light-dark(#0b0b0b,#f4f4f4)!important;--accent-ink:var(--ink);--ok:light-dark(#111,#ededed);--warn:light-dark(#7c7c7c,#a3a3a3);--bad:#b3261e}
.lock{background:light-dark(rgba(255,255,255,.55),rgba(0,0,0,.6));backdrop-filter:blur(18px) grayscale(1);-webkit-backdrop-filter:blur(18px) grayscale(1)}
.lockin{width:min(380px,100%);gap:16px}
.lock .lb2{order:-1;font-family:var(--cw-d);font-weight:500;font-size:28px;letter-spacing:.42em;text-transform:uppercase;margin:0 0 6px;padding-left:.42em;display:grid;justify-items:center;gap:14px}
.lock .lb2::before{content:'';width:36px;height:1px;background:var(--ink);order:2}
.lock .lb2::after{content:'Avocats · Barreau de Paris';order:3;font-size:10.5px;font-weight:400;letter-spacing:.3em;color:var(--ink2);padding-left:.3em}
.lock .lt{font-family:var(--cw-d);font-weight:300;font-size:60px;letter-spacing:-.02em}
.lusers .av{width:48px;height:48px}.lusers button.on .av{outline:1px solid var(--ink);outline-offset:4px}
.keys button{border:.5px solid var(--cw-filet)!important;background:light-dark(rgba(255,255,255,.6),rgba(255,255,255,.05))!important;font-family:var(--cw-d);font-weight:300}
.mb{background:#0b0b0b;color:#fff;border-bottom:.5px solid rgba(255,255,255,.12)}
.mb .m{color:inherit}.mb .m[aria-expanded=true],.mb .m:hover{background:rgba(255,255,255,.12)}
.mb .m.brand{font-family:var(--cw-d);font-weight:500;font-size:12px;letter-spacing:.36em;text-transform:uppercase}
.win{border-radius:12px;background:light-dark(rgba(255,255,255,.9),rgba(12,12,12,.9));border:.5px solid var(--cw-filet)}
.wbar{box-shadow:inset 0 -.5px 0 var(--cw-filet)}
.wbar h2{font-family:var(--cw-d);font-weight:500;font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:var(--ink)}
.dots button{background:light-dark(rgba(0,0,0,.16),rgba(255,255,255,.2))!important;transition:background .15s}
.wbar:hover .dots button{background:var(--ink)!important}
.wbody{padding-top:10px}
.wg{border-radius:16px;background:light-dark(rgba(255,255,255,.74),rgba(10,10,10,.66));border:.5px solid var(--cw-filet)}
.wg h3{font-family:var(--cw-d);font-weight:500;font-size:10.5px;letter-spacing:.28em;text-transform:uppercase;color:var(--ink)}
.dock{background:light-dark(rgba(255,255,255,.6),rgba(10,10,10,.6));border:.5px solid var(--cw-filet);border-radius:20px}
.ic.app{background:light-dark(#0b0b0b,#f4f4f4)!important;box-shadow:inset 0 0 0 .5px light-dark(rgba(255,255,255,.18),rgba(0,0,0,.2))!important}
.ic.app svg{stroke:light-dark(#fff,#0b0b0b)!important;stroke-width:1.5!important;filter:none!important}
.icon .gl path[opacity=".45"]{fill:light-dark(#9a9a9a,#5c5c5c)}.icon .gl path[opacity=".88"]{fill:light-dark(#1a1a1a,#e8e8e8);opacity:1}
.icon .gl text{fill:light-dark(#fff,#0b0b0b);font-family:var(--cw-d);font-weight:500;letter-spacing:.1em}.icon .gl path[fill="#fff"]{fill:light-dark(#fff,#0b0b0b)}
.btn.p{background:var(--accent);color:light-dark(#fff,#0b0b0b)}
.kpi b,.avcalc b{font-family:var(--cw-d);font-weight:400;letter-spacing:-.01em}
.avdj{border-color:var(--cw-filet)}.avdj b{font-family:var(--cw-d);font-weight:400}
.pcard,.kpi{border-color:var(--cw-filet)!important}
.postit{background:light-dark(#fff,#141414)!important;color:var(--ink);border:.5px solid var(--cw-filet);border-radius:6px;box-shadow:inset 0 2px 0 var(--ink)}
.av,.postit .pc{filter:grayscale(1)}
.lock .lb2{font-size:0!important;color:transparent;background:url("/assets/cahn-wilson-logo.svg") center top/auto 40px no-repeat;padding-top:58px!important;letter-spacing:0!important}
.lock .lb2::before{width:28px}
.mb .m.brand{font-size:0!important;width:112px;background:url("/assets/cahn-wilson-logo-blanc.svg") 10px center/auto 13px no-repeat}
.cw-intro{width:min(620px,72vw)}
.cw-logo{display:block;width:100%;height:auto;overflow:visible}
.cw-logo path{transform-box:fill-box}
.cw-s{transform-origin:50% 100%;animation:cwSlash .7s cubic-bezier(.65,0,.25,1) .15s both}
.cw-l{animation:cwL 1s cubic-bezier(.2,.8,.2,1) .7s both}
.cw-r{animation:cwR 1s cubic-bezier(.2,.8,.2,1) .7s both}
.intro.out .cw-intro{transform:scale(.985);transition:transform .6s ease}
@media (max-width:700px){.lock .lb2{background-size:auto 26px;padding-top:34px!important;gap:8px;margin:0!important}.lock .lb2::before{display:none}.lock .lb2::after{font-size:9.5px}.lock .lt{font-size:46px}.lockin{gap:12px}.cw-intro{width:82vw}}
@keyframes cwSlash{from{clip-path:inset(100% 0 0 0)}to{clip-path:inset(0)}}
@keyframes cwL{from{clip-path:inset(0 0 0 100%);transform:translateX(9%)}to{clip-path:inset(0);transform:none}}
@keyframes cwR{from{clip-path:inset(0 100% 0 0);transform:translateX(-9%)}to{clip-path:inset(0);transform:none}}`,
  intro:{ms:2500,html:'<div class="cw-intro"><svg class="cw-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1642 386" role="img" aria-label="Cahn Wilson"><path class="cw-l" fill="currentColor" fill-rule="evenodd" d="M77.00 282.48C58.17 278.61 40.72 269.02 26.87 254.91C2.13 229.73 -5.45 195.24 6.81 163.66C18.30 134.07 47.18 110.76 79.43 105.05C87.89 103.55 104.31 103.78 112.47 105.51C121.25 107.37 132.54 112.69 137.80 117.44C142.20 121.42 142.04 121.51 143.52 114.19C144.34 110.14 147.80 108.19 151.73 109.57L154.37 110.50L154.47 137.00C154.52 151.58 154.16 164.06 153.66 164.75C153.16 165.44 151.79 166.00 150.60 166.00C146.42 166.00 144.37 163.40 142.55 155.80C134.98 124.20 110.97 106.65 84.68 113.50C76.19 115.71 71.15 118.64 64.97 124.95C48.75 141.53 41.90 176.88 47.10 217.24C52.51 259.33 76.29 282.33 106.31 274.51C126.74 269.19 137.87 255.49 143.65 228.53C144.71 223.58 148.50 221.00 152.22 222.69L154.62 223.78L154.50 250.19C154.43 264.71 154.04 277.13 153.63 277.80C152.65 279.38 146.53 279.35 145.20 277.74C144.63 277.05 143.86 275.14 143.49 273.49C141.91 266.47 142.17 266.62 137.95 270.43C132.51 275.34 123.43 279.69 113.75 282.01C104.03 284.34 87.12 284.55 77.00 282.48ZM165.00 278.04C165.00 275.42 165.49 274.93 169.25 273.82C175.04 272.11 181.63 265.12 186.13 255.92C191.16 245.66 240.07 123.32 243.03 113.63C244.79 107.86 246.02 105.49 247.64 104.75C250.63 103.39 254.66 104.54 256.43 107.27C257.23 108.49 271.68 142.57 288.55 183.00C305.42 223.43 320.28 258.52 321.58 261.00C325.13 267.79 326.99 269.72 333.00 272.82C337.37 275.08 338.50 276.16 338.50 278.08L338.50 280.50L298.50 280.50L258.50 280.50L258.50 277.58C258.50 274.86 258.88 274.57 263.79 273.46C269.73 272.12 273.55 269.13 274.30 265.24C275.01 261.50 272.84 254.06 266.77 239.36L261.45 226.50L235.35 226.23L209.25 225.97L204.02 239.23C196.59 258.08 196.79 264.10 205.06 270.17C206.40 271.15 209.96 272.57 212.96 273.33C218.68 274.77 220.74 276.62 219.69 279.36C219.13 280.82 216.13 281.00 192.03 281.00L165.00 281.00L165.00 278.04ZM349.00 277.83C349.00 275.59 349.54 274.93 351.75 274.47C361.91 272.39 364.73 270.45 366.86 264.10C367.67 261.69 368.00 241.11 368.00 193.56L368.00 126.42L365.75 121.97C363.48 117.48 359.66 115.17 351.75 113.53C349.56 113.08 349.00 112.41 349.00 110.23L349.00 107.50L388.75 107.61C425.25 107.70 428.53 107.85 428.83 109.40C429.30 111.79 427.17 114.00 424.40 114.00C420.09 114.00 414.45 116.96 412.45 120.28C410.66 123.24 410.48 125.84 410.19 152.75L409.89 182.00L443.94 182.00L478.00 182.00L478.00 154.21C478.00 127.38 477.92 126.27 475.75 121.97C473.49 117.49 469.63 115.16 461.86 113.56C459.13 113.00 457.71 110.93 458.54 108.75C458.92 107.78 467.81 107.52 498.76 107.61C535.25 107.70 538.53 107.85 538.83 109.40C539.32 111.87 537.15 114.00 534.13 114.02C532.68 114.03 529.66 114.88 527.41 115.90C519.75 119.38 520.00 116.77 520.00 194.31L520.00 262.58L522.25 267.04C524.55 271.59 525.20 271.96 536.00 274.87C537.79 275.36 538.50 276.23 538.50 277.97L538.50 280.39L498.79 280.51C457.31 280.63 457.06 280.61 458.64 276.49C458.96 275.66 460.41 274.74 461.86 274.45C471.87 272.41 474.74 270.43 476.86 264.10C477.63 261.81 478.00 249.13 478.00 225.35L478.00 190.00L444.00 190.00L410.00 190.00L410.00 226.29C410.00 261.93 410.04 262.66 412.25 267.04C414.55 271.59 415.20 271.96 426.00 274.87C427.79 275.36 428.50 276.23 428.50 277.97L428.50 280.39L388.75 280.51L349.00 280.63L349.00 277.83ZM553.43 279.88C552.20 277.89 554.28 275.06 557.80 273.94C563.66 272.06 567.62 268.47 570.67 262.26L573.50 256.50L573.82 194.00C574.04 150.31 573.79 129.93 573.00 126.30C571.51 119.40 567.07 115.34 559.97 114.40C554.72 113.71 552.44 111.62 553.61 108.57C554.14 107.19 557.84 107.00 584.09 107.00L613.97 107.00L616.91 109.75C618.53 111.26 632.32 128.47 647.56 148.00C662.79 167.53 675.68 184.03 676.20 184.68C676.82 185.46 674.68 193.84 669.95 209.18C665.99 222.01 662.47 233.02 662.13 233.66C661.77 234.32 644.58 213.29 622.50 185.16L583.50 135.50L583.24 192.94C583.02 242.13 583.21 251.26 584.53 256.44C587.13 266.62 592.13 272.02 600.55 273.77C604.61 274.61 606.67 276.80 605.73 279.27C605.22 280.60 601.67 280.81 579.56 280.80C565.47 280.79 553.73 280.38 553.43 279.88ZM255.91 212.75C248.64 194.24 235.60 162.37 235.04 161.73C234.67 161.31 229.39 173.80 223.32 189.48L212.27 218.00L235.12 218.00L257.97 218.00L255.91 212.75ZM692.54 126.26C690.21 120.61 685.20 116.40 678.44 114.44C673.34 112.96 672.91 112.61 673.19 110.16L673.50 107.50L687.00 107.84C694.42 108.02 700.64 108.31 700.81 108.48C700.99 108.65 699.59 113.68 697.70 119.65L694.28 130.50L692.54 126.26Z"/><path class="cw-s" fill="currentColor" fill-rule="evenodd" d="M649.00 384.63C649.00 383.68 767.88 1.79 768.31 1.36C768.58 1.09 770.36 1.01 772.27 1.18L775.74 1.50L716.16 193.25L656.58 385.00L652.79 385.00C650.70 385.00 649.00 384.84 649.00 384.63Z"/><path class="cw-r" fill="currentColor" fill-rule="evenodd" d="M1203.11 283.91C1187.80 281.56 1176.80 275.98 1165.97 265.08C1160.25 259.32 1157.42 255.43 1154.18 248.88C1151.84 244.14 1149.66 238.69 1149.35 236.79L1148.79 233.32L1159.38 229.66C1165.20 227.65 1170.17 226.00 1170.41 226.00C1170.65 226.00 1171.38 227.69 1172.04 229.75C1175.86 241.69 1186.11 253.88 1196.22 258.49C1210.79 265.15 1229.59 263.51 1241.32 254.57C1250.20 247.80 1253.23 233.18 1247.70 223.75C1243.04 215.79 1237.00 212.67 1210.36 204.43C1187.36 197.31 1175.65 191.61 1167.49 183.57C1157.18 173.40 1153.52 162.12 1155.17 145.61C1157.70 120.38 1184.37 102.42 1216.48 104.32C1233.59 105.33 1246.92 110.93 1257.62 121.60C1263.88 127.85 1271.79 141.49 1270.74 144.23C1270.46 144.97 1265.80 147.36 1260.38 149.54C1254.97 151.72 1250.24 153.63 1249.88 153.80C1249.52 153.96 1248.72 152.61 1248.09 150.80C1246.19 145.29 1240.03 137.19 1234.83 133.37C1225.10 126.23 1211.20 124.15 1198.81 127.98C1179.43 133.96 1173.70 153.90 1187.51 167.32C1193.12 172.76 1200.97 176.29 1224.32 183.88C1236.32 187.78 1249.32 192.64 1253.20 194.68C1270.89 203.97 1278.46 218.85 1275.90 239.25C1273.34 259.67 1256.95 276.79 1234.50 282.50C1226.77 284.46 1211.27 285.16 1203.11 283.91ZM1368.50 283.60C1349.52 280.41 1334.35 272.58 1320.96 259.04C1304.44 242.35 1296.04 220.75 1296.01 194.86C1295.99 174.59 1300.48 158.18 1310.08 143.47C1321.97 125.26 1337.31 113.86 1358.71 107.33C1366.63 104.92 1369.04 104.65 1383.00 104.65C1397.03 104.65 1399.36 104.91 1407.50 107.38C1431.81 114.77 1450.24 130.64 1461.07 153.50C1468.32 168.81 1469.49 174.49 1469.49 194.50C1469.49 214.32 1468.32 220.10 1461.34 235.00C1452.18 254.57 1437.60 268.99 1418.34 277.54C1404.63 283.62 1383.78 286.16 1368.50 283.60ZM741.31 260.51L735.12 240.04L741.52 219.40C745.04 208.04 748.09 198.57 748.31 198.35C748.53 198.14 751.75 208.66 755.46 221.73C759.18 234.80 762.50 245.81 762.86 246.20C763.21 246.58 772.95 215.64 784.50 177.43L805.50 107.96L819.40 108.23L833.30 108.50L854.40 177.73C866.00 215.81 875.73 246.97 876.00 246.96C876.27 246.96 882.28 226.61 889.34 201.73C896.41 176.85 905.44 145.70 909.40 132.50L916.62 108.50L930.27 108.22L943.92 107.94L942.99 110.72C942.49 112.25 931.46 148.38 918.50 191.00C905.53 233.62 894.00 271.31 892.88 274.75L890.84 281.00L876.07 281.00L861.31 281.00L850.69 247.25C844.84 228.69 835.44 198.06 829.79 179.20C822.78 155.79 819.28 145.47 818.76 146.70C818.34 147.69 813.71 163.12 808.46 181.00C800.89 206.77 786.56 253.40 778.71 277.75L777.66 281.00L762.58 280.99L747.50 280.97L741.31 260.51ZM968.00 194.50L968.00 108.00L980.00 108.00L992.00 108.00L992.00 194.50L992.00 281.00L980.00 281.00L968.00 281.00L968.00 194.50ZM1034.00 194.50L1034.00 108.00L1046.00 108.00L1058.00 108.00L1058.00 183.50L1058.00 259.00L1099.00 259.00L1140.00 259.00L1140.00 270.00L1140.00 281.00L1087.00 281.00L1034.00 281.00L1034.00 194.50ZM1501.24 194.25L1501.50 107.50L1514.15 107.22L1526.80 106.94L1553.26 145.22C1567.81 166.27 1588.22 196.01 1598.61 211.29L1617.50 239.09L1617.76 173.04L1618.01 107.00L1630.01 107.00L1642.00 107.00L1642.00 194.00L1642.00 281.00L1629.20 281.00L1616.41 281.00L1583.33 233.75C1565.14 207.76 1544.91 178.71 1538.38 169.20L1526.50 151.89L1526.24 216.45L1525.99 281.00L1513.49 281.00L1500.99 281.00L1501.24 194.25ZM1396.90 260.46C1413.23 256.61 1429.21 243.63 1436.84 228.00C1442.87 215.65 1444.45 208.69 1444.45 194.50C1444.45 180.35 1442.86 173.32 1436.93 161.22C1426.54 140.03 1406.05 126.86 1383.51 126.90C1366.34 126.92 1353.86 132.14 1341.44 144.49C1332.55 153.34 1327.80 161.30 1323.85 174.00C1321.91 180.23 1321.52 183.70 1321.52 194.50C1321.52 205.30 1321.91 208.77 1323.85 215.00C1331.07 238.22 1347.53 254.79 1369.00 260.42C1376.24 262.32 1388.92 262.34 1396.90 260.46Z"/></svg></div>'},
  team:[{nom:'Antoine',job:'Associé',c:'#111111'},{nom:'Claire',job:'Associée',c:'#4a4a4a'},{nom:'Julien',job:'Collaborateur',c:'#6e6e6e'},{nom:'Margaux',job:'Juriste',c:'#8c8c8c'}],
  walls:{cahnwilson:['Colonnade','url("/assets/cahn-wilson-fond.jpg") center/cover no-repeat,#dcdcdc']},
  rename:{
    mods:{projets:{t:'Dossiers',newL:'Nouveau dossier',for:'Cabinets d’avocats, conseil, tout travail par dossier',d:'Dossiers par client, jalons procéduraux, échéances, avancement et temps passé.',fieldL:{t:'Intitulé du dossier',tag:'Objet',budget:'Honoraires prévus HT'}},
      temps:{t:'Diligences',newL:'Nouvelle diligence',fieldL:{desc:'Diligence',proj:'Dossier',rate:'Taux horaire HT'}}},
    apps:{pipeline:'Mandats',docs:'Honoraires',inbox:'Correspondance'},
    widgets:{projets:'Avancement des dossiers',monTemps:'Mon temps facturable',pipeline:'Mandats en cours',invoices:'Honoraires à encaisser'},
    stages:{nouveau:'Premier contact',qualifie:'Conflits vérifiés',proposition:'Proposition d’honoraires',nego:'Négociation',gagne:'Lettre de mission signée',perdu:'Non retenu'}},
  phases:[['ouverture','Ouverture'],['analyse','Analyse'],['procedure','Procédure'],['audience','Audience'],['cloture','Clôture']],
  seed(s,{uid,dPlus,DEF_PREFS,TEAM}){
    /* Clients fictifs. */
    const c=[['Groupe Méridien Industrie','Hélène Garnier · directrice financière','h.garnier@meridien-industrie.fr','06 18 42 77 30','Lyon'],
      ['Halden Logistique','Bruno Lefèvre · président','b.lefevre@halden-logistique.fr','06 52 10 84 39','Roissy-en-France'],
      ['Arcadie Retournement','Nicolas Perrin · associé gérant','n.perrin@arcadie-partners.fr','01 53 22 61 08','Paris 8e'],
      ['M. Laurent Vasseur','Laurent Vasseur · ancien dirigeant','laurent.vasseur@orange.fr','06 71 35 02 64','Saint-Cloud'],
      ['Galerie Orsini','Valentina Orsini · directrice','v.orsini@galerie-orsini.fr','01 42 60 18 95','Paris 6e'],
      ['Brasseries du Vexin','Pierre-Yves Delaunay · gérant','py.delaunay@brasseries-vexin.fr','06 30 58 91 47','Magny-en-Vexin'],
      ['Holding Valmont','Sophie Valmont · présidente','s.valmont@holding-valmont.fr','06 44 26 13 82','Neuilly-sur-Seine']]
      .map(([soc,nom,mail,tel,ville])=>({id:uid(),soc,nom,mail,tel,ville}));
    const deals=[['Conciliation · dette bancaire 38 M€',0,85000,'gagne','cam'],['Sauvegarde accélérée',1,120000,'gagne','hug'],['Reprise à la barre · Atelier Verrier Saint-Clair',2,64000,'gagne','cam'],
      ['Mandat ad hoc · renégociation fournisseurs',5,28000,'proposition','hug'],['Audit d’acquisition · cible en difficulté',2,45000,'nego','cam'],['Assurance RC des dirigeants · défense',3,36000,'qualifie','ine'],
      ['Litige d’associés · cession bloquée',6,22000,'nouveau','hug'],['Prévention · tension de trésorerie',1,18000,'perdu','ine']]
      .map(([t,ci,m,st,o])=>({id:uid(),t,cid:c[ci].id,m,st,o}));
    const tasks=[['Finaliser la note de synthèse pour la réunion des créanciers',0,'cam',false],['Relancer le pool bancaire sur le projet de term sheet',1,'cam',false],
      ['Contrôler la liste des créances déclarées · Halden',-2,'mal',false],['Rédiger le dire à l’expert · Galerie Orsini',4,'ine',false],
      ['Préparer l’offre améliorée · Atelier Verrier',2,'hug',false],['Requête en désignation d’un mandataire ad hoc',3,'hug',false],
      ['Vérifier les conflits d’intérêts · Holding Valmont',0,'mal',false],['Conclusions en défense · M. Vasseur',-6,'ine',true]]
      .map(([t,d,o,done])=>({id:uid(),t,due:dPlus(d),o,done}));
    const events=[['Réunion des créanciers · Méridien',2,'10:00',0],['Point dossiers hebdomadaire',1,'09:00',null],
      ['Audience d’examen des offres · Saint-Clair · Tribunal des activités économiques',9,'14:00',2],['Rendez-vous client · Brasseries du Vexin',3,'11:30',5],
      ['Comité des classes de parties affectées · Halden',6,'15:00',1],['Déjeuner · Arcadie Retournement',4,'12:30',2]]
      .map(([t,d,h,ci])=>({id:uid(),t,d:dPlus(d),h,cid:ci==null?'':c[ci].id}));
    const L=(d,q,p)=>({id:uid(),d,q,p});
    const docs=[{id:uid(),type:'devis',num:'CH-2026-019',cid:c[5].id,deal:deals[3].id,date:dPlus(-3),st:'envoye',lines:[L('Mandat ad hoc : honoraires forfaitaires de la mission',1,22000),L('Rédaction du protocole de sortie',1,6000)]},
      {id:uid(),type:'facture',num:'H-2026-142',cid:c[0].id,date:dPlus(-5),st:'attente',lines:[L('Provision sur honoraires · conciliation',1,30000)]},
      {id:uid(),type:'facture',num:'H-2026-141',cid:c[1].id,date:dPlus(-12),st:'attente',lines:[L('Diligences de novembre · procédure de sauvegarde (heures)',62,450)]},
      {id:uid(),type:'facture',num:'H-2026-137',cid:c[6].id,date:dPlus(-34),st:'paye',lines:[L('Pacte d’associés et garantie d’actif et de passif',1,18500)]}];
    const desk=[];const F=o=>{const it=Object.assign({id:uid(),x:null,y:null,parent:null,owner:'cam',text:''},o);desk.push(it);return it};
    const fm=F({type:'folder',name:'Méridien · Conciliation',cid:c[0].id});
    F({type:'note',name:'Stratégie de négociation',parent:fm.id,text:'Dette bancaire : 38 M€ sur 6 établissements.\nObjectif : rééchelonnement sur 7 ans, abandon partiel de 15 % des intérêts.\nPoint dur : le prêteur subordonné. Prévoir un scénario de sauvegarde accélérée en repli.'});
    F({type:'folder',name:'Halden · Sauvegarde',cid:c[1].id});
    F({type:'folder',name:'Arcadie · Reprise Saint-Clair',cid:c[2].id});
    F({type:'folder',name:'Vasseur · Insuffisance d’actif',cid:c[3].id});
    F({type:'folder',name:'Orsini · Contentieux',cid:c[4].id});
    F({type:'smart',name:'Échéances en retard',rule:'late'});
    F({type:'smart',name:'Honoraires à encaisser',rule:'unpaid'});
    F({type:'note',name:'Délais à surveiller',text:'Déclaration des créances : 2 mois après la publication au BODACC.\nOffres de reprise : dépôt au plus tard 2 jours ouvrés avant l’audience.\nConciliation : 4 mois, prorogeable d’un mois.'});
    F({type:'postit',name:'Post-it',text:'Appeler l’administrateur judiciaire avant 11 h',color:'jaune'});
    F({type:'postit',name:'Post-it',text:'Term sheet bancaire : relire la clause de retour à meilleure fortune',color:'bleu'});
    TEAM.slice(1).forEach(t=>{F({type:'folder',name:'Mes dossiers',owner:t.id});F({type:'smart',name:'Échéances en retard',rule:'late',owner:t.id});F({type:'postit',name:'Post-it',owner:t.id,text:'Bienvenue '+t.nom+' ! Ce bureau est le vôtre : fond, couleurs et widgets se règlent dans Réglages.',color:'bleu'})});
    const P=(w)=>DEF_PREFS(Object.assign({wall:'cahnwilson',theme:'light'},w));
    Object.assign(s,{brand:'Cahn Wilson',accent:'#0b0b0b',c,deals,tasks,events,docs,desk,seq:{devis:20,facture:143},goal:180000,
      prefs:{cam:P({widgets:['delais','audiences','projets','monTemps'],favs:[c[0].id,c[2].id,c[1].id]}),hug:P({widgets:['delais','projets','audiences']}),ine:P({widgets:['delais','monTemps','projets']}),mal:P({widgets:['delais','tasks','invoices']})}});
    const ago=h=>new Date(Date.now()-h*36e5).toISOString();
    s.inbox=[{id:uid(),cid:c[0].id,ch:'mail',subj:'Réunion des créanciers · documents',unread:1,m:[{w:'out',t:'Madame,\n\nVous trouverez ci-joint l’ordre du jour de la réunion de jeudi et le projet de plan d’affaires révisé.\n\nBien à vous,\nAntoine',at:ago(26),by:'cam',st:'read'},{w:'in',t:'Bonjour Maître,\n\nMerci. Le prêteur subordonné demande un appel préalable. Seriez-vous disponible demain à 9 h ?\n\nHélène Garnier',at:ago(2)}]},
      {id:uid(),cid:c[2].id,ch:'mail',subj:'Saint-Clair · amélioration de l’offre',unread:1,m:[{w:'in',t:'Maître,\n\nNous sommes prêts à reprendre 12 salariés de plus. Pouvez-vous nous dire si cela suffit face à l’offre concurrente ?\n\nNicolas Perrin',at:ago(5)}]}];
    return s},
  chat:{grp:{u:1,m:[{w:'hug',t:'Halden : l’administrateur valide le calendrier des classes, vote dans quatre semaines.'},{w:'cam',t:'Parfait. Méridien : réunion des créanciers jeudi, je diffuse la note demain matin.'},{w:'mal',t:'Liste des créances Halden en cours de rapprochement, deux écarts à vérifier.'}]},
    'cam-hug':{u:1,m:[{w:'hug',t:'Tu peux relire l’offre améliorée d’Arcadie avant envoi à l’administrateur ?'}]},'cam-ine':{u:0,m:[{w:'ine',t:'Dire à l’expert Orsini : premier jet dans le dossier.'}]}},
  after(s,{uid,dPlus}){
    s.mods.projets=true;s.mods.temps=true;s.mods.delais=true;s.mods.conflits=true;s.mods.pieces=true;
    s.co=Object.assign(s.co||{},{rs:'Cahn Wilson',forme:'Société d’avocats',adr:'19, avenue du Président Wilson',cp:'75116',ville:'Paris',rate:450});
    const c=s.c,J=(t,d,u,done)=>({t,d:d==null?'':dPlus(d),u:u||'',done:!!done,dd:''});
    const P=o=>Object.assign({id:uid(),st:'run',phase:'analyse',budget:0,note:'',created:dPlus(-30),kpis:[]},o);
    const meridien=P({t:'Conciliation · Méridien',cid:c[0].id,tag:'Renégociation de la dette bancaire (38 M€)',u:'cam',phase:'procedure',start:dPlus(-40),end:dPlus(35),budget:85000,
      adv:'Banque Ravel, Crédit Saint-Honoré, Fonds Kestrel Mezzanine',note:'Procédure confidentielle. Six établissements bancaires et un prêteur subordonné.',
      ms:[J('Ouverture de la conciliation',-38,'cam',1),J('Plan d’affaires révisé et data room',-20,'ine',1),J('Réunion des créanciers',2,'cam'),J('Term sheet bancaire signé',12,'cam'),J('Homologation de l’accord',35,'cam')],
      kpis:[{l:'Créanciers favorables',v:4,g:7},{l:'Dette rééchelonnée',v:23,g:38,u:'M€'}]});
    const halden=P({t:'Sauvegarde accélérée · Halden',cid:c[1].id,tag:'Plan de sauvegarde, 420 salariés',u:'hug',phase:'procedure',start:dPlus(-70),end:dPlus(60),budget:120000,
      adv:'Locabail Équipements, Transports Mercier',note:'Classes de parties affectées : banques, crédit-bailleurs, fournisseurs stratégiques.',
      ms:[J('Jugement d’ouverture',-68,'hug',1),J('Vérification des créances déclarées',-2,'mal'),J('Constitution des classes de parties affectées',6,'hug'),J('Vote des classes',28,'hug'),J('Arrêté du plan par le tribunal',60,'hug')],
      kpis:[{l:'Créances vérifiées',v:214,g:310}]});
    const stclair=P({t:'Reprise · Atelier Verrier Saint-Clair',cid:c[2].id,tag:'Offre de reprise en redressement judiciaire',u:'cam',phase:'audience',start:dPlus(-25),end:dPlus(9),budget:64000,
      adv:'Glaswerk Brenner GmbH',note:'Concurrence d’un industriel allemand. Enjeu : nombre d’emplois repris et prix de cession.',
      ms:[J('Audit d’acquisition',-18,'ine',1),J('Offre déposée auprès de l’administrateur',-6,'cam',1),J('Offre améliorée',4,'hug'),J('Audience d’examen des offres',9,'cam')],
      kpis:[{l:'Emplois repris',v:86,g:110}]});
    const vasseur=P({t:'Insuffisance d’actif · M. Vasseur',cid:c[3].id,tag:'Défense de l’ancien dirigeant, assureur RC des dirigeants',adv:'SELARL Morand, liquidateur judiciaire',u:'ine',phase:'analyse',start:dPlus(-120),end:dPlus(48),budget:36000,
      ms:[J('Conclusions en défense',-6,'ine',1),J('Analyse des pièces du liquidateur',-1,'ine',1),J('Conclusions récapitulatives',14,'ine'),J('Plaidoiries',48,'cam')]});
    const orsini=P({t:'Contentieux · Galerie Orsini',cid:c[4].id,tag:'Authenticité d’une œuvre, nullité de la vente',adv:'Fondation Lessard, M. Édouard Lessard',u:'ine',phase:'analyse',start:dPlus(-200),end:dPlus(110),budget:42000,
      ms:[J('Assignation',-190,'ine',1),J('Expertise judiciaire ordonnée',-90,'ine',1),J('Dire à l’expert',4,'ine'),J('Rapport d’expertise',80),J('Audience de plaidoiries',110,'cam')]});
    const vexin=P({t:'Mandat ad hoc · Brasseries du Vexin',cid:c[5].id,tag:'Prévention confidentielle, renégociation fournisseurs',u:'hug',st:'todo',phase:'ouverture',start:dPlus(5),end:dPlus(95),budget:28000,
      ms:[J('Lettre de mission',3,'hug'),J('Requête au président du tribunal',8,'hug'),J('Désignation du mandataire ad hoc',15)]});
    const valmont=P({t:'Pacte d’associés · Holding Valmont',cid:c[6].id,tag:'Corporate et contrats',u:'hug',st:'done',phase:'cloture',start:dPlus(-90),end:dPlus(-30),budget:18500,
      ms:[J('Négociation du pacte',-60,'hug',1),J('Signature',-30,'hug',1)]});
    s.gm.projets=[meridien,stclair,halden,vasseur,orsini,vexin,valmont];
    /* Délais de procédure (échéances recalculées par l'appli à l'ouverture). */
    const D=(type,p,dep,u,st)=>({id:uid(),type,proj:p.id,dep:dPlus(dep),n:15,u,st:st||'avenir',note:'',t:'',created:dPlus(dep)});
    s.gm.delais=[D('creances',halden,-58,'mal'),D('revend',halden,-55,'hug'),D('concil',meridien,-38,'cam'),D('appelpc',stclair,-2,'cam'),D('conclapp',vasseur,-80,'ine'),D('cass',orsini,-55,'ine'),D('forclusion',halden,-58,'mal'),D('ip',valmont,-40,'hug','fait')];
    /* Vérifications de conflits déjà tracées. */
    s.gm.conflits=[{id:uid(),t:'Brasseries du Vexin',d:dPlus(-4),u:'mal',st:'libre',note:'Aucune correspondance. Mandat accepté.',created:dPlus(-4)},{id:uid(),t:'Glaswerk Brenner',d:dPlus(-21),u:'hug',st:'bad',note:'Partie adverse dans le dossier Reprise · Atelier Verrier Saint-Clair. Mandat refusé.',created:dPlus(-21)}];
    /* Bordereaux de pièces. */
    s.gm.pieces=[{id:uid(),t:'Bordereau de communication de pièces n° 2',proj:vasseur.id,dest:'SELARL Morand, liquidateur judiciaire',st:'prep',d:'',created:dPlus(-3),items:[{t:'Extrait Kbis de la société',d:dPlus(-120)},{t:'Procès-verbaux des assemblées 2023 et 2024',d:''},{t:'Rapport du commissaire aux comptes, exercice 2024',d:''},{t:'Échanges avec la banque sur le plan de trésorerie',d:''},{t:'Attestation de l’expert-comptable',d:dPlus(-40)}]}];
    /* Diligences : temps passé facturable au taux horaire. */
    const T=(desc,p,u,d,h,rate,billed)=>({id:uid(),desc,cid:p.cid,proj:p.id,u,d:dPlus(d),h,rate,bill:true,billed:!!billed,created:dPlus(d)});
    s.gm.temps=[T('Note de synthèse pour la réunion des créanciers',meridien,'cam',0,2.5,650),T('Appel avec l’administrateur judiciaire',stclair,'cam',0,1,650),T('Préparation de la réunion des créanciers',meridien,'cam',-1,3.5,650),T('Revue du plan d’affaires révisé',meridien,'ine',-3,5,380),T('Appels avec le pool bancaire',meridien,'cam',-4,2,650),
      T('Rapprochement des créances déclarées',halden,'mal',-1,6,220),T('Note sur la composition des classes',halden,'hug',-2,4,600),
      T('Rédaction de l’offre de reprise',stclair,'cam',-7,6.5,650),T('Audit social et contrats clés',stclair,'ine',-9,7,380),
      T('Conclusions en défense',vasseur,'ine',-6,8,380),T('Analyse du rapport d’étape de l’expert',orsini,'ine',-12,3,380)];
    (s.events=s.events||[]).push(...s.gm.projets.filter(p=>p.end&&p.st!=='done').map(p=>({id:uid(),t:'Échéance dossier · '+p.t,d:p.end,h:'18:00',cid:p.cid,gm:'proj-'+p.id})));
  }
};
