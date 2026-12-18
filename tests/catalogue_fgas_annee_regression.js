// Thermosys - catalogue : plus d'allegation « F-Gas 2025 conforme / compliant » dans les caracteristiques des equipements (18/12/2026) ; le fait « R32 — GWP 675 » est conserve.
// Usage : node tests\catalogue_fgas_annee_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var ED=[["'RE2020');\n  s=s.replace(/\\bEU([3-9])\\s*\\(EN 779\\)/g", "'RE2020');\n  s=s.replace(/\\s*[—-]\\s*F-Gas\\s+20\\d\\d\\s+(?:conforme|compliant)\\b/gi,'');\n  s=s.replace(/\\bEU([3-9])\\s*\\(EN 779\\)/g"], ["\"R32 — GWP 675 — F-Gas 2025 compliant\": \"R32 — PCA 675 — conforme con F-Gas 2025\",", "\"R32 — GWP 675\": \"R32 — PCA 675\","]];
var NOM=['regle de nettoyage du catalogue (allegation F-Gas datee retiree)','dictionnaire espagnol : R32 — GWP 675'];
function regle(h){var m=h.match(/s=s\.replace\((\/\\s\*\[[^\n]*?F-Gas[^\n]*?\/gi),''\);/);if(!m)return null;try{return eval(m[1]);}catch(e){return null;}}
function fails(h){var r=[];
 ED.forEach(function(e,i){ if(cnt(h,e[1])!==1) r.push(NOM[i]+' : correction absente ou en double'); if(cnt(h,e[0])!==0) r.push(NOM[i]+' : ancien texte encore present'); });
 var re=regle(h);
 if(!re) r.push('regle introuvable'); else {
  var T=[['R32 \u2014 GWP 675 \u2014 F-Gas 2025 conforme','R32 \u2014 GWP 675'],['R32 \u2014 GWP 675 \u2014 F-Gas 2025 compliant','R32 \u2014 GWP 675'],['R32 GWP 675','R32 GWP 675'],['Fluide frigorigene certifie F-Gas 2025 (GWP <= 750)','Fluide frigorigene certifie F-Gas 2025 (GWP <= 750)'],['R290 \u2014 GWP 3 \u2014 F-Gas compliant 2030+','R290 \u2014 GWP 3 \u2014 F-Gas compliant 2030+']];
  T.forEach(function(t){ var o=t[0].replace(re,''); if(o!==t[1]) r.push('regle : « '+t[0]+' » donne « '+o+' » au lieu de « '+t[1]+' »'); });
 }
 if(cnt(h,'certifi\u00e9 F-Gas 2025 (GWP \u2264 750)')<3) r.push('element de checklist conserve : absent');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=ED.map(function(e,i){return ['retour a l ancien texte : '+NOM[i],function(h){return h.replace(e[1],e[0]);}];});
MUT.push(['regle trop large (retire aussi la checklist)',function(h){return h.replace('F-Gas\\s+20\\d\\d\\s+(?:conforme|compliant)\\b','F-Gas\\s+20\\d\\d').replace('(?:conforme|compliant)\\b','');}]);
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(' ; '));process.exit(1);}
console.log('catalogue_fgas_annee_regression : verifications OK, '+MUT.length+' mutations detectees');
