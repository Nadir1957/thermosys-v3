// Thermosys - En-tete d impression : le nom du module apparait dans l en-tete des PDF imprimes (FR/EN/ES) pour toutes les pages dont le titre est dans une balise span.
// Usage : node tests\entete_impression_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=["if (!/[A-Za-zÀ-ÿ]/.test(tt)) { var sp = t.querySelector('span') || t; tt = ''; for (i = 0; i < sp.childNodes.length; i++) { if (sp.childNodes[i].nodeType === 3) { tt += sp.childNodes[i].textContent; } } } tt = tt.replace(/\\s+/g, ' ').replace(/^[^A-Za-zÀ-ÿ0-9]+/, '').trim(); }\n    e.textContent = (en ?"], OLD=["tt = tt.replace(/\\s+/g, ' ').trim(); }\n    e.textContent = (en ?"];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==1)r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('entete_impression_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
