/* Test : ESTIMATION HORAIRE dans PROJET (liste des modules, impression, aide FR/EN/ES). Usage (depuis files) : node tests/hourly_projet_regression.js */
'use strict';
const fs=require('fs');
let ok=0,ko=0;const t=(n,c)=>{if(c){ok++;}else{ko++;console.log('ECHEC : '+n);}};
const F=['dist/index.html','index.html'].filter(p=>fs.existsSync(p));
t('au moins un index.html',F.length>=1);
function mod(s,id){const a=s.indexOf('<script id="'+id+'">')+('<script id="'+id+'">').length;return s.slice(a,s.indexOf('</script>',a));}
for(const f of F){const s=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');const n=f;
 const p=mod(s,'proj-module');
 t(n+' : PROJET liste ESTIMATION HORAIRE (cle, fonction)',p.indexOf("id: 'hourly', key: 'thermosys_hourly_v1'")>0&&p.indexOf("fn: 'hzPrint'")>0&&p.indexOf('HOURLY ESTIMATE — heating and cooling')>0);
 const h=mod(s,'hourly-module');
 t(n+' : cle de stockage identique dans le module horaire',h.indexOf("KEY = 'thermosys_hourly_v1'")>0);
 const win={},noop=()=>{};let opened=0;
 const doc={getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({style:{},setAttribute:noop,appendChild:noop,addEventListener:noop}),head:{appendChild:noop},body:{appendChild:noop},addEventListener:noop};
 const ls={getItem:()=>null,setItem:noop};
 win.window=win;win.document=doc;win.localStorage=ls;win.open=()=>{opened++;return null;};
 let err=null;try{new Function('window','document','localStorage','setInterval','setTimeout','clearTimeout','navigator',h)(win,doc,ls,noop,noop,noop,{});}catch(e){err=e;}
 t(n+' : module horaire se charge sans erreur',!err);
 t(n+' : hzPrint exposee',typeof win.hzPrint==='function');
 if(typeof win.hzPrint==='function'){win.hzPrint();t(n+' : sans calcul, hzPrint n ouvre aucune note',opened===0);}
 t(n+' : meteo enregistree et relue (WXB, packWx, unpackWx, restoreWx)',h.indexOf('function packWx')>0&&h.indexOf('function unpackWx')>0&&h.indexOf('restoreWx();')>0&&h.indexOf('o.__wx = WXB')>0);
 t(n+' : aide FR (limites) mise a jour',s.indexOf('ESTIMATION HORAIRE est incluse dans les projets complets')>0&&s.indexOf('n’est pas encore incluse dans les projets complets')<0);
 t(n+' : aide EN mise a jour',s.indexOf('HOURLY ESTIMATE is included in full projects')>0&&s.indexOf('HOURLY ESTIMATE is not yet included')<0);
 const W0={I18N3:{dict:{}}};
 for(const m of s.match(/<script id="lang-es-[^"]*">/g)||[]){const id=m.slice(12,-2);try{new Function('window',mod(s,id))(W0);}catch(e){}}
 const E=W0.I18N3.dict.es||{};
 t(n+' : ES nom du module',E['HOURLY ESTIMATE — heating and cooling']==='ESTIMACIÓN HORARIA — calefacción y refrigeración');
 t(n+' : ES aide mise a jour',s.indexOf('ESTIMACIÓN HORARIA se incluye en los proyectos completos')>0&&s.indexOf('todavía no está incluida')<0);
}
console.log('hourly_projet : '+ok+' OK, '+ko+' echec(s)');process.exit(ko?1:0);
