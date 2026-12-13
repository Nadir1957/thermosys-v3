// Thermosys - textes normatifs : R290 (charge maximale), designation de l'EN 378-1, titre du protocole R290 (FR/EN/ES).
// Usage : node tests\normatif_r290_regression.js [dist\index.html]
// Verifie : (1) plus aucune valeur « ~ 8 g/m3 » mise en avant comme charge maximale du R290 ; (2) bandeau et phase de recharge renvoient a la notice et a l'EN 378-1 et listent les parametres du local, dans les 3 langues, avec le meme texte cote dictionnaire (cle EN -> valeur ES) ;
// (3) plus de « EN 378-1:2021 » (designation en vigueur : EN 378-1:2016+A1:2020) ; (4) le titre du protocole R290 ne porte plus d'annee.
// Limite : controle les textes dans le fichier ; ne remplace pas la lecture de la norme. Mutations : chaque regression reintroduite doit etre detectee.
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
var K={"BAN_FR": "⚠ R290 = GAZ INFLAMMABLE CLASSE A3 — LFL 2.1% / UFL 9.5% — CHARGE MAX : VOIR LA NOTICE DE L'APPAREIL ET L'EN 378-1 (FONCTION DU LOCAL)", "BAN_EN": "⚠ R290 = CLASS A3 FLAMMABLE GAS — LFL 2.1% / UFL 9.5% — MAX CHARGE: SEE THE APPLIANCE MANUAL AND EN 378-1 (DEPENDS ON THE ROOM)", "BAN_ES": "⚠ R290 = GAS INFLAMABLE CLASE A3 — LFL 2,1 % / UFL 9,5 % — CARGA MÁXIMA: CONSULTE EL MANUAL DEL APARATO Y LA EN 378-1 (SEGÚN EL LOCAL)", "PH_FR": "Charge max : selon la notice de l'appareil et l'EN 378-1 (classe du local, surface, hauteur d'installation, ventilation) ; ne pas déduire la charge d'une seule valeur en g/m³", "PH_EN": "Max charge: per the appliance manual and EN 378-1 (room class, floor area, installation height, ventilation); do not derive the charge from a single g/m³ value", "PH_ES": "Carga máx.: según el manual del aparato y la EN 378-1 (clase del local, superficie, altura de instalación, ventilación); no deduzca la carga de un único valor en g/m³", "OLD_BAN_FR": "⚠ R290 = GAZ INFLAMMABLE CLASSE A3 — LFL 2.1% / UFL 9.5% — CHARGE MAX SELON LE LOCAL (≈ 8 g/m³, EN 378-1)", "OLD_BAN_EN": "⚠ R290 = CLASS A3 FLAMMABLE GAS — LFL 2.1% / UFL 9.5% — MAX CHARGE DEPENDS ON ROOM (≈ 8 g/m³, EN 378-1)", "OLD_BAN_ES": "⚠ R290 = GAS INFLAMABLE CLASE A3 — LFL 2,1 % / UFL 9,5 % — LA CARGA MÁXIMA DEPENDE DEL LOCAL (≈ 8 g/m³, EN 378-1)", "OLD_PH_FR": "Charge max : selon le local (≈ 8 g/m³, EN 378-1) et la notice de l'appareil", "OLD_PH_EN": "Max charge: depends on the room (≈ 8 g/m³, EN 378-1) and the appliance manual", "OLD_PH_ES": "Carga máx.: depende del local (≈ 8 g/m³, EN 378-1) y del manual del aparato"};
function n(h,s){return h.split(s).length-1;}
function checks(h){
 return [
  ['aucune valeur « ≈ 8 g/m³ » mise en avant', n(h,'≈ 8 g/m³')===0],
  ['bandeau R290 FR : 2 occurrences (page + dictionnaire)', n(h,K.BAN_FR)===2],
  ['bandeau R290 EN : 2 occurrences (valeur du dictionnaire + cle ES)', n(h,K.BAN_EN)===2],
  ['bandeau R290 ES : 1 occurrence', n(h,K.BAN_ES)===1],
  ['phase 4 FR : 2 occurrences (page + dictionnaire)', n(h,K.PH_FR)===2],
  ['phase 4 EN : 2 occurrences (valeur du dictionnaire + cle ES)', n(h,K.PH_EN)===2],
  ['phase 4 ES : 1 occurrence', n(h,K.PH_ES)===1],
  ['aucune designation « EN 378-1:2021 »', n(h,'EN 378-1:2021')===0],
  ['designation EN 378-1:2016+A1:2020 presente (>= 27)', n(h,'EN 378-1:2016+A1:2020')>=27],
  ['titre du protocole R290 sans annee (FR/EN/ES)', n(h,'(PROPANE) — MAINTENANCE 2025')===0 && n(h,'PROTOCOLS — MAINTENANCE 2025')===0 && n(h,'(PROPANO) — MANTENIMIENTO 2025')===0]
 ];
}
function fails(h){return checks(h).filter(function(c){return !c[1];}).map(function(c){return c[0];});}
var base=fails(H);
var out=[];
if(base.length){base.forEach(function(b){out.push('ECHEC : '+b);});console.log(out.join('\n'));process.exit(1);}
function rep1(h,a,b){var i=h.indexOf(a);if(i<0)return null;return h.slice(0,i)+b+h.slice(i+a.length);}
var MUT=[
 ['bandeau FR remis a l\'ancien texte (8 g/m³)', function(h){return rep1(h,K.BAN_FR,K.OLD_BAN_FR);}],
 ['bandeau EN remis a l\'ancien texte', function(h){return rep1(h,K.BAN_EN,K.OLD_BAN_EN);}],
 ['bandeau ES remis a l\'ancien texte', function(h){return rep1(h,K.BAN_ES,K.OLD_BAN_ES);}],
 ['phase 4 FR remise a l\'ancien texte', function(h){return rep1(h,K.PH_FR,K.OLD_PH_FR);}],
 ['phase 4 EN : cle ES alteree (dictionnaire casse)', function(h){var i=h.lastIndexOf(K.PH_EN);return h.slice(0,i)+K.PH_EN.replace('room class','room clas')+h.slice(i+K.PH_EN.length);}],
 ['phase 4 ES supprimee', function(h){return rep1(h,K.PH_ES,'');}],
 ['une valeur « ≈ 8 g/m³ » reintroduite', function(h){return h+'\n<!-- ≈ 8 g/m³ -->';}],
 ['« EN 378-1:2021 » reintroduit', function(h){return rep1(h,'EN 378-1:2016+A1:2020','EN 378-1:2021');}],
 ['annee reintroduite dans le titre R290 (FR)', function(h){return rep1(h,'(PROPANE) — MAINTENANCE','(PROPANE) — MAINTENANCE 2025');}]
];
var surv=[];
MUT.forEach(function(m){var h2=m[1](H);if(h2===null||fails(h2).length===0)surv.push(m[0]);});
if(surv.length){surv.forEach(function(s){out.push('MUTATION NON DETECTEE : '+s);});console.log(out.join('\n'));process.exit(1);}
console.log('normatif_r290_regression : '+checks(H).length+' verifications, '+MUT.length+' mutations detectees');
