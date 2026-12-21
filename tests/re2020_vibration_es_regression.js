// Thermosys - page RE2020 / MES hydraulique : la ligne « Vibration within acceptable limit (< 2.8 mm/s per ISO 20816-3) » (texte anglais affiche) a sa traduction espagnole (cle au singulier).
// Usage : node tests\\re2020_vibration_es_regression.js [dist\\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var K='"Vibration within acceptable limit (< 2.8 mm/s per ISO 20816-3)": "Vibraciones dentro del límite aceptable (< 2,8 mm/s según ISO 20816-3)"';
function fails(h){var r=[];
 if(cnt(h,K)!==1)r.push('traduction ES de la ligne vibrations : absente ou en double');
 if(cnt(h,'"Vibration within acceptable limit (< 2.8 mm/s per ISO 20816-3)":"Vibration within acceptable limit')!==1&&cnt(h,'"Vibration within acceptable limit (< 2.8 mm/s per ISO 20816-3)":"Vibration within acceptable limit (< 2.8 mm/s per ISO 20816-3)"')<1&&cnt(h,'"Vibrations en limite acceptable (< 2.8 mm/s selon ISO 20816-3)":"Vibration within acceptable limit (< 2.8 mm/s per ISO 20816-3)"')!==1)r.push('regle FR->EN de la ligne vibrations');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[['cle supprimee',function(h){return h.replace(K,'');}],['cle au pluriel',function(h){return h.replace('"Vibration within acceptable limit (< 2.8 mm/s per ISO 20816-3)": "Vibraciones','"Vibrations within acceptable limit (< 2.8 mm/s per ISO 20816-3)": "Vibraciones');}]];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('re2020_vibration_es_regression : verifications OK, '+MUT.length+' mutations detectees');
