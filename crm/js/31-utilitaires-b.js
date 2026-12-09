/* ----- Utilitaires étape B ----- */
const csvQ=v=>{v=String(v??'');return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const csvOut=(name,rows)=>saveFile(name,new Blob(['﻿'+rows.map(r=>r.map(csvQ).join(';')).join('\r\n')],{type:'text/csv'}));
const isWorkday=s=>{const g=pd(s).getDay();return g!==0&&g!==6};
const dayList=(a,b)=>{const out=[];if(!a)return out;let d=a;const e=b&&b>=a?b:a;let n=0;while(d<=e&&n<370){out.push(d);const x=pd(d);x.setDate(x.getDate()+1);d=ymd(x);n++}return out};
const isAdmin=()=>can('settings');

