// Thermosys - textes calcul horaire : ecart consigne air/operative mesure (24 a 25 pour cent, Alger et Madrid) ; mention six programmes retiree (FR/EN/ES).
// Usage : node tests\hourly_textes_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=["La consigne de l’air donne un besoin plus faible (environ 24 à 25 % de moins pour la maison par défaut, peu isolée, avec les fichiers météo d’Alger et de Madrid) ; elle sert à comparer avec la norme ASHRAE", "Air control gives a lower need (about 24 to 25 % less for the default, poorly insulated house, with the Algiers and Madrid weather files); it is used for comparison with ASHRAE 140.", "La consigna del aire da una necesidad menor (alrededor de un 24 a 25 % menos en la casa por defecto, poco aislada, con los archivos meteorológicos de Argel y de Madrid); sirve para comparar con ASHRAE 140.", "Les valeurs de référence sont les fourchettes d’exemple de la norme.", "Reference values are the example ranges of the standard.", "Los valores de referencia son los rangos de ejemplo de la norma."], OLD=["La consigne de l’air donne un besoin plus faible (environ 20 % de moins sur une maison peu isolée) ; elle sert à comparer avec la norme ASHRAE", "Air control gives a lower need (about 20 % less in a poorly insulated house); it is used for comparison with ASHRAE 140.", "La consigna del aire da una necesidad menor (alrededor de un 20 % menos en una casa poco aislada); sirve para comparar con ASHRAE 140.", "Les valeurs de référence sont les résultats d’exemple des six programmes.", "Reference values are the example results of the six programs.", "Los valores de referencia son los resultados de ejemplo de los seis programas."];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==1)r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('hourly_textes_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
