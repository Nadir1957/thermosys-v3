// Thermosys - liste de mise en service (MAINT) : la ligne de protection electrique ne porte plus la formule In = In_moteur x 1.25 (21/12/2026).
// Usage : node tests\maint_protection_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var FR="Protection calibrée selon la plaque signalétique et la notice du fabricant (calibre maximal), cohérente avec la section du câble (Ib ≤ In ≤ Iz)", EN="Protection rated per the nameplate and the manufacturer's manual (maximum rating), consistent with the cable size (Ib ≤ In ≤ Iz)", ES="Protección calibrada según la placa de características y el manual del fabricante (calibre máximo), coherente con la sección del cable (Ib ≤ In ≤ Iz)";
function fails(h){var r=[];
 if(/In_moteur|In_motor/.test(h)) r.push('l ancienne formule In = In_moteur x 1.25 est revenue');
 if(cnt(h,FR)<4) r.push('texte francais de la ligne de protection absent (attendu au moins 4 fois)');
 if(cnt(h,EN)<3) r.push('texte anglais de la ligne de protection absent (attendu au moins 3 fois)');
 if(cnt(h,ES)<2) r.push('texte espagnol de la ligne de protection absent (attendu au moins 2 fois)');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['formule remise en francais',function(h){return h.split(FR).join('Disjoncteur de protection calibré (In = In_moteur × 1.25)');}],
 ['formule remise en anglais',function(h){return h.split(EN).join('Calibrated protection breaker (In = In_motor × 1.25)');}],
 ['texte espagnol supprime',function(h){return h.split(ES).join('Protección');}],
 ['texte francais supprime',function(h){return h.split(FR).join('Protection');}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(' ; '));process.exit(1);}
console.log('maint_protection_regression : verifications OK, '+MUT.length+' mutations detectees');
