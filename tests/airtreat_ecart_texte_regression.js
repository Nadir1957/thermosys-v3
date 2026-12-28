// Thermosys - TRAITEMENT D AIR : le tableau des sources indique un ecart de psychrometrie de 0,7 % (ecart reel mesure 0,617 % sur 390 points CoolProp).
// Usage : node tests\airtreat_ecart_texte_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=["Psychrométrie (écart ≤ 0,7 % sur l\\'humidité absolue face à CoolProp)", ", 'Psychrometrics (≤ 0.7 % on humidity ratio versus CoolProp)'), 'ver']", "\"Psychrometrics (≤ 0.7 % on humidity ratio versus CoolProp)\": \"Psicrometría (≤ 0,7 % en humedad absoluta respecto a CoolProp)\""], OLD=["Psychrométrie (écart ≤ 0,6 % sur l\\'humidité absolue face à CoolProp)", ", 'Psychrometrics (≤ 0.6 % on humidity ratio versus CoolProp)'), 'ver']", "\"Psychrometrics (≤ 0.6 % on humidity ratio versus CoolProp)\": \"Psicrometría (≤ 0,6 % en humedad absoluta respecto a CoolProp)\""];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==1)r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('airtreat_ecart_texte_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
