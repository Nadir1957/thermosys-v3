// Thermosys - diametres interieurs EN 10255 (serie moyenne) : le tableau PDC_EN10255 doit etre egal a diametre exterieur - 2 x epaisseur.
// Usage : node tests\en10255_dimensions_regression.js [dist\index.html]
// Reference (15/12/2026) : EN 10255:2004+A1:2007, tableau 2, serie moyenne (M), epaisseurs 2,3 ; 2,3 ; 2,6 ; 2,6 ; 3,2 ; 3,2 ; 3,2 ; 3,6 ; 3,6 ; 4,0 ; 4,5 ; 5,0 ; 5,0 mm pour DN 8 a 150 (texte lu dans une copie hebergee par un siderurgiste,
// recoupe avec Zickwolff (DIN EN 10255:2007-07), Tata Steel, Engineering Toolbox). Les anciennes epaisseurs (2,35 ; 2,65 ; 3,25 ; 3,65 ; 4,05 ; 4,85) sont celles de la DIN 2440, remplacee : elles ne doivent plus apparaitre.
// Limite : valeurs nominales ; tolerances d'epaisseur de la norme +/-10 % (soudes) et +/-12,5 % (sans soudure) ; exemplaire officiel de la norme non consulte.
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
var OD={8:13.5,10:17.2,15:21.3,20:26.9,25:33.7,32:42.4,40:48.3,50:60.3,65:76.1,80:88.9,100:114.3,125:139.7,150:165.1};
var T={8:2.3,10:2.3,15:2.6,20:2.6,25:3.2,32:3.2,40:3.2,50:3.6,65:3.6,80:4.0,100:4.5,125:5.0,150:5.0};
var DIN2440={8:2.35,10:2.35,15:2.65,20:2.65,25:3.25,32:3.25,40:3.25,50:3.65,65:3.65,80:4.05,100:4.5,125:4.85,150:4.85};
function table(h){var m=/var PDC_EN10255 = \{([^}]*)\};/.exec(h);if(!m)return null;var o={};m[1].split(',').forEach(function(p){var kv=p.split(':');if(kv.length===2)o[+kv[0]]=+kv[1];});return o;}
function fails(h){
 var r=[],t=table(h);if(!t)return ['tableau PDC_EN10255 introuvable'];
 var ks=Object.keys(OD);
 if(Object.keys(t).length!==ks.length)r.push('nombre de DN : '+Object.keys(t).length);
 ks.forEach(function(k){var ex=Math.round((OD[k]-2*T[k])*10)/10;if(t[k]!==ex)r.push('DN'+k+' : '+t[k]+' au lieu de '+ex);});
 var same=0;ks.forEach(function(k){if(t[k]===Math.round((OD[k]-2*DIN2440[k])*10)/10)same++;});
 if(same>3)r.push('le tableau reprend les epaisseurs de la DIN 2440 ('+same+' valeurs)');
 return r;}
var base=fails(H);
if(base.length){console.log(base.map(function(b){return 'ECHEC : '+b;}).join('\n'));process.exit(1);}
var t0=table(H),MUT=[];
function chg(k,delta){return function(h){return h.replace(new RegExp('(var PDC_EN10255 = \\{[^}]*?\\b)'+k+': '+t0[k].toFixed(1)),'$1'+k+': '+(t0[k]+delta).toFixed(1));};}
Object.keys(t0).forEach(function(k){MUT.push(['DN'+k+' +0,1 mm',chg(k,0.1)]);MUT.push(['DN'+k+' -0,1 mm',chg(k,-0.1)]);});
MUT.push(['retour aux valeurs DIN 2440',function(h){return h.replace(/var PDC_EN10255 = \{[^}]*\};/,'var PDC_EN10255 = { 8: 8.8, 10: 12.5, 15: 16.0, 20: 21.6, 25: 27.2, 32: 35.9, 40: 41.8, 50: 53.0, 65: 68.8, 80: 80.8, 100: 105.3, 125: 130.0, 150: 155.4 };');}]);
MUT.push(['DN retire',function(h){return h.replace(' 65: '+t0[65].toFixed(1)+',','');}]);
var surv=[];
MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)surv.push(m[0]);});
if(surv.length){console.log(surv.map(function(s){return 'MUTATION NON DETECTEE : '+s;}).join('\n'));process.exit(1);}
console.log('en10255_dimensions_regression : 13 diametres verifies, '+MUT.length+' mutations detectees');
