// Thermosys - page RE2020 : libelles EN/ES de la liste d'audit, du protocole 8 etapes et de MES hydraulique (21/12/2026).
// Usage : node tests\re2020_libelles_en_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
function fails(h){var r=[];
 if(cnt(h,'PPE disponibles sur site')!==0) r.push('cle de traduction « PPE disponibles sur site » (le texte source dit EPI)');
 if(cnt(h,'["EPI disponibles sur site (lunettes + gants cryogéniques)","PPE available on site (goggles + cryogenic gloves)"]')!==2) r.push('paires EPI/PPE : attendu 2');
 ["['Measurement pressions HP/BP (si circuit accessible)','Measurement HP/LP pressures (if circuit accessible)']",
  "['Measurement températures (AT, SAT, surchauffe, sous-refroidissement)','Measurement temperatures (AT, SAT, superheat, subcooling)']",
  "['Measurement jeu paliers compresseur (selon spec. constructeur)','Measurement of compressor bearing clearance (per manufacturer spec.)']",
  "['Balancing robinets : ΔT uniforme sur tous circuits ±1°C','Valve balancing: uniform ΔT on all circuits ±1°C']",
  "['PPE disponibles en obra','EPI disponibles en obra']","['PPE OBLIGATORIOS','EPI OBLIGATORIOS']"].forEach(function(x){ if(cnt(h,x)!==1) r.push('regle de correction absente : '+x.slice(0,50)); });
 if(cnt(h,'• Complete visual inspection (leaks, corrosion, cables) • Measurement HP/LP pressures (if circuit accessible) • Measurement temperatures (AT, SAT, superheat, subcooling) • Voltage and current readings before/during startup": "• Inspección visual completa')!==1) r.push('cle espagnole du pas 3 corrigee absente');
 if(cnt(h,'• Measurement of compressor bearing clearance (per manufacturer spec.) • DC bus voltage check (VFD, if applicable)": "• Resistencia')!==1) r.push('cle espagnole du pas 4 corrigee absente');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['cle PPE remise',function(h){return h.split('["EPI disponibles sur site').join('["PPE disponibles sur site');}],
 ['regle pressions supprimee',function(h){return h.replace("['Measurement pressions HP/BP (si circuit accessible)','Measurement HP/LP pressures (if circuit accessible)']","['x','y']");}],
 ['regle jeu paliers supprimee',function(h){return h.replace("['Measurement jeu paliers compresseur (selon spec. constructeur)',","['x',");}],
 ['regle EPI espagnol supprimee',function(h){return h.replace("['PPE disponibles en obra',","['x',");}],
 ['regle robinets supprimee',function(h){return h.replace("['Balancing robinets : ΔT uniforme sur tous circuits ±1°C',","['x',");}],
 ['cle espagnole pas 3 supprimee',function(h){return h.replace('• Measurement HP/LP pressures (if circuit accessible) • Measurement temperatures','• Measurement X');}],
 ['cle espagnole pas 4 supprimee',function(h){return h.replace('• Measurement of compressor bearing clearance (per manufacturer spec.) • DC','• Measurement X • DC');}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(' ; '));process.exit(1);}
console.log('re2020_libelles_en_regression : verifications OK, '+MUT.length+' mutations detectees');
