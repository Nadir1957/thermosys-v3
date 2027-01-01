/* Test : les fourchettes d'ecart avec EnergyPlus 23.2 publiees dans l'application sont recalculees a partir des
   resultats EnergyPlus enregistres dans tests\hourly_regression.js (12 maisons) et tests\hourly_climats_regression.js (18 maisons).
   Si un chiffre du texte ne correspond plus aux donnees, ou si une donnee change, ce test echoue.
   Usage (depuis files) : node tests/energyplus_fourchettes_regression.js */
'use strict';
const fs=require('fs'),path=require('path');
const dir=__dirname;
const html=fs.readFileSync(process.argv[2]||path.join(dir,'..','dist','index.html'),'utf8').replace(/\r\n/g,'\n');
let ok=0,ko=0;const t=(n,c,d)=>{if(c){ok++;}else{ko++;console.log('ECHEC : '+n+(d?'  '+d:''));}};
function load(f){
  const s=fs.readFileSync(path.join(dir,f),'utf8'),out=[];
  const re=/\{\s*ville:\s*'(\w+)',\s*v:\s*'(\w+)',\s*app:\s*\[([^\]]*)\],\s*ep:\s*\[([^\]]*)\]/g;let m;
  while((m=re.exec(s))){out.push({ville:m[1],v:m[2],a:m[3].split(',').map(Number),e:m[4].split(',').map(Number)});}
  return out;
}
const A=load('hourly_regression.js'),B=load('hourly_climats_regression.js');
t('12 maisons lues',A.length===12,String(A.length));
t('18 maisons lues',B.length===18,String(B.length));
t('30 cas au total',A.length+B.length===30);
const ecart=(c,i)=>(c.a[i]/c.e[i]-1)*100;
function plage(cas,i,filtre){const v=cas.filter(filtre).map(c=>ecart(c,i));return v.length?[Math.min.apply(null,v),Math.max.apply(null,v)]:null;}
const grand=i=>c=>c.e[i]>=1000,petit=i=>c=>c.e[i]>0&&c.e[i]<1000,pointe=i=>c=>c.e[i]>0.5;
const toluca=c=>c.ville==='Toluca',horsT=c=>c.ville!=='Toluca';
function proche(nom,r,pub,tol){t(nom+' : recalcule '+r.map(x=>x.toFixed(2))+' vs publie '+pub,r&&Math.abs(r[0]-pub[0])<=tol&&Math.abs(r[1]-pub[1])<=tol);}
/* 12 maisons */
proche('12 maisons, chauffage',plage(A,0,grand(0)),[4,11],0.5);
const fAll=plage(A,1,c=>c.e[1]>0),fBig=plage(A,1,grand(1));proche('12 maisons, froid (minimum toutes quantites, maximum au-dessus de 1000 kWh)',[fAll[0],fBig[1]],[-2,5],0.6); /* tolerance 0,6 : le minimum vient d'une maison a 136 kWh dont les valeurs stockees sont entieres */
proche('12 maisons, pointes de chauffage',plage(A,2,pointe(2)),[-13,3],0.5);
proche('12 maisons, pointes de froid',plage(A,3,pointe(3)),[4,12],0.5);
proche('12 maisons, chauffage sous 1000 kWh/an',plage(A,0,petit(0)),[20,29],0.5);
const pf=plage(A,1,petit(1));t('12 maisons, froid sous 1000 kWh/an : maximum +14 %',Math.abs(pf[1]-14)<=0.5,pf[1].toFixed(2));
/* 18 maisons */
proche('18 maisons, chauffage (hors Toluca)',plage(B,0,c=>horsT(c)&&c.e[0]>=1000),[0.4,9],0.5);
proche('18 maisons, froid',plage(B,1,c=>c.e[1]>=1000),[2,8],0.5);
proche('18 maisons, pointes de chauffage (avec Toluca)',plage(B,2,pointe(2)),[-15,1],0.5);
proche('18 maisons, pointes de froid',plage(B,3,pointe(3)),[-1,12],0.5);
proche('Toluca, chauffage',plage(B,0,toluca),[14,32],0.5);
/* le texte publie contient ces chiffres */
const FR=['de +4 % à +11 %','de −2 % à +5 %','de −13 % à +3 %','de +4 % à +12 %','de +0,4 % à +9 %','de +2 % à +8 %','de −15 % à +1 %','de −1 % à +12 %','de +14 % à +32 %','sur 12 maisons','18 maisons'];
FR.forEach(x=>t('texte FR publie contient : '+x,html.indexOf(x)>=0));
['heating +4 % to +11 %','cooling −2 % to +5 %','heating peaks −13 % to +3 %','cooling peaks +4 % to +12 %','heating +0.4 % to +9 %','cooling +2 % to +8 %','heating peaks −15 % to +1 %','cooling peaks −1 % to +12 %','+14 % to +32 %','18 houses'].forEach(x=>t('texte EN publie contient : '+x,html.indexOf(x)>=0));
console.log('energyplus_fourchettes : '+ok+' OK, '+ko+' echec(s)');process.exit(ko?1:0);
