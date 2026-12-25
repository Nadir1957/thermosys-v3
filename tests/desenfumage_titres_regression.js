// Thermosys - Page DESENFUMAGE, AIDE et MAINTENANCE : bouton Reset traduit en francais, symbole du bouton de verification en anglais, titres des pages AIDE et MAINTENANCE dans la bonne langue apres changement de langue.
// Usage : node tests\desenfumage_titres_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=["<button class=\"btn bs\" onclick=\"resetDesenfumage()\" data-fr=\"&#128465; Réinitialiser\" data-en=\"&#128465; Reset\">&#128465; Réinitialiser</button>", "[\"▶ Lancer la vérification\", \"▶ Run compliance check\", null, \"d\",", "<span id=\"t_mnt_title\" data-fr=\"MAINTENANCE PREVENTIVE HVAC\" data-en=\"PREVENTIVE MAINTENANCE HVAC\">MAINTENANCE PREVENTIVE HVAC</span>", "<span id=\"t_aide_title\" data-fr=\"AIDE\" data-en=\"HELP\">AIDE</span>", "\"AIDE / HELP\": \"AYUDA\", \"HELP\": \"AYUDA\", \"📖 Overview\""], OLD=["<button class=\"btn bs\" onclick=\"resetDesenfumage()\">&#128465; Reset</button>", "[\"▶ Lancer la vérification\", \"Run compliance check\", null, \"d\",", "<span id=\"t_mnt_title\">MAINTENANCE PREVENTIVE HVAC</span>", "<span id=\"t_aide_title\">AIDE / HELP</span>", "\"AIDE / HELP\": \"AYUDA\", \"📖 Overview\""];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==1)r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('desenfumage_titres_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
