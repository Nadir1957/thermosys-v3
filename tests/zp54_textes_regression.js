// Thermosys - textes Copeland ZP54 : chiffres non reproductibles retires (0,67 % / 2,4 % et 23 points) ; ecart a publier quand il pourra etre reproduit (FR/EN/ES).
// Usage : node tests\zp54_textes_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var CNT=[1, 2, 1, 1, 2, 1, 1, 1, 1];
var NEW=["(rapports de pression de 1,88 à 6,52)", "(pressure ratios from 1.88 to 6.52)", "(relaciones de presión de 1,88 a 6,52)", "Pour le Copeland ZP54, aucun écart chiffré n’est encore publié par rapport aux données du constructeur.", "For the Copeland ZP54, no deviation figure is published yet against the manufacturer", "Para el Copeland ZP54, aún no se publica ninguna desviación cifrada respecto a los datos del fabricante.", "Copeland ZP54 : aucun écart chiffré publié pour l’instant par rapport aux données du constructeur.", "Copeland ZP54: no deviation figure published yet against the manufacturer’s data.", "Copeland ZP54: aún no se publica ninguna desviación cifrada respecto a los datos del fabricante."], OLD=["(23 points de fonctionnement, rapports de pression de 1,88 à 6,52)", "(23 operating points, pressure ratios from 1.88 to 6.52)", "(23 puntos de funcionamiento, relaciones de presión de 1,88 a 6,52)", "Pour le Copeland ZP54, la capacité calculée est à 0,67 % en moyenne et 2,4 % au maximum des données du constructeur.", "For the Copeland ZP54, calculated capacity is within 0.67 % on average and 2.4 % at most of the manufacturer", "Para el Copeland ZP54, la capacidad calculada está a 0,67 % de media y 2,4 % como máximo de los datos del fabricante.", "Copeland ZP54 : capacité à 0,67 % en moyenne et 2,4 % au maximum des données du constructeur.", "Copeland ZP54: capacity within 0.67 % on average and 2.4 % at most of the manufacturer’s data.", "Copeland ZP54: capacidad al 0,67 % de media y 2,4 % como máximo de los datos del fabricante."];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==CNT[i])r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('zp54_textes_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
