// Thermosys - textes groupes froids : comparaison a 9 groupes non tracable retiree (ESEER/COP 1,27 a 1,48) ; comparaison Carrier conservee (FR/EN/ES).
// Usage : node tests\groupes_textes_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var CNT=[2, 2, 1, 1, 1, 1];
var NEW=["Vérification de la loi à capacité variable : comparée à une seule unité", "Check of the variable-capacity law: compared with a single two-stage unit", "Verificación de la ley de capacidad variable: comparada con una sola unidad de dos etapas", "d’écart avec la formule. Sous 25 % de charge", "from the formula. Below 25 % load", "diferencia con la fórmula. Por debajo del 25 % de carga"], OLD=["Vérification de la loi à capacité variable : sur 9 groupes froids de constructeurs, elle se situe près de la borne basse de la fourchette relevée (liste à publier) ; comparée à une unité", "Check of the variable-capacity law: on 9 manufacturer chillers, it is close to the lower end of the range found (list to be published); compared with one two-stage unit", "Verificación de la ley de capacidad variable: en 9 enfriadoras de fabricantes, se sitúa cerca del extremo inferior del intervalo observado (lista por publicar); comparada con una unidad de dos etapas", "d’écart avec la formule. Pour 9 groupes froids de constructeurs (données de catalogues, liste détaillée à publier), le rapport ESEER/COP relevé va de 1,27 à 1,48 ; la loi à capacité variable donne 1,29, près de la borne basse de cette fourchette. Sous 25 % de charge", "from the formula. For 9 manufacturer chillers (catalogue data, detailed list to be published), the ESEER/COP ratio ranges from 1.27 to 1.48; the variable-capacity law gives 1.29, close to the lower end of that range. Below 25 % load", "diferencia con la fórmula. Para 9 enfriadoras de fabricantes (datos de catálogos, lista detallada por publicar), la relación ESEER/COP va de 1,27 a 1,48; la ley de capacidad variable da 1,29, cerca del extremo inferior de ese intervalo. Por debajo del 25 % de carga"];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==CNT[i])r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('groupes_textes_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
