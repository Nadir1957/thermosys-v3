// Thermosys - Textes publics ASHRAE 140 et PSYCHRO : formulation plus exacte (comparaison avec les 28 resultats dont 27 dans la fourchette ; humidite absolue a moins de 0,7 pour cent de CoolProp, ecart mesure jusqu a 0,62 pour cent).
// Usage : node tests\textes_comparaisons_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=["humidité absolue à moins de 0,7 % des propriétés de référence CoolProp", "Accuracy: humidity ratio within 0.7 % of CoolProp reference properties; dew point within 0.02 K.') + '</p>", "Accuracy: humidity ratio within 0.7 % of CoolProp reference properties; dew point within 0.02 K.\": \"", "humedad absoluta a menos del 0,7 % de las propiedades", "Comparaison avec les 28 résultats de référence de la norme ASHRAE 140 (cas 600 à 985, 12 cas chauffés/refroidis et 2 cas en flottement libre), publiés pour six programmes : le moteur est dans la fourchette pour 27 sur 28,", "Comparison with the 28 ASHRAE 140 reference results (cases 600 to 985: 12 heated/cooled cases and 2 free-floating cases) published for six programs: the engine is inside the range for 27 of 28,", "Comparación con los 28 resultados de referencia de la norma ASHRAE 140 (casos 600 a 985: 12 casos calefactados/refrigerados y 2 en flotación libre) publicados para seis programas: el motor está dentro del rango en 27 de 28,"], OLD=["humidité absolue à moins de 0,6 % des propriétés de référence CoolProp", "Accuracy: humidity ratio within 0.6 % of CoolProp reference properties; dew point within 0.02 K.') + '</p>", "Accuracy: humidity ratio within 0.6 % of CoolProp reference properties; dew point within 0.02 K.\": \"", "humedad absoluta a menos del 0,6 % de las propiedades", "Vérifié : le moteur reproduit les 28 résultats de référence de la norme ASHRAE 140 (cas 600 à 985, 12 cas chauffés/refroidis et 2 cas en flottement libre) comparés aux six programmes publiés : 27 sur 28 dans la fourchette,", "Checked: the engine reproduces the 28 ASHRAE 140 reference results (cases 600 to 985: 12 heated/cooled cases and 2 free-floating cases) against the six published programs: 27 of 28 inside the range,", "Verificado: el motor reproduce los 28 resultados de referencia de la norma ASHRAE 140 (casos 600 a 985: 12 casos calefactados/refrigerados y 2 en flotación libre) comparados con los seis programas publicados: 27 de 28 dentro del rango,"];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==1)r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('textes_comparaisons_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
