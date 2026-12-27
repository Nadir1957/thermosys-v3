// Thermosys - Aide : le mot prouvent remplace par montrent (FR EN ES) et accent de Verification corrige dans deux rubriques.
// Usage : node tests\aide_textes_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=["des erreurs volontaires (« mutations ») montrent que les tests détectent les fautes", "deliberate errors (“mutations”) show that the tests detect faults", "los errores voluntarios («mutaciones») muestran que las pruebas detectan fallos", "Vérification de conformité aux seuils RE2020 (2025)", "Vérification de conformité aux exigences réglementaires RE2020 seuil 2025"], OLD=["des erreurs volontaires (« mutations ») prouvent que les tests détectent les fautes", "deliberate errors (“mutations”) prove that the tests detect faults", "los errores voluntarios («mutaciones») demuestran que las pruebas detectan fallos", "Verification de conformité aux seuils RE2020 (2025)", "Verification de conformité aux exigences réglementaires RE2020 seuil 2025"];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==1)r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('aide_textes_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
