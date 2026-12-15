// Thermosys - calculateur de degres-heures : libelles sans « EN 15251 », seuils de DH presentes comme indicatifs (T_int : EN 16798-1), traduits FR/EN/ES.
// Usage : node tests\degres_heures_regression.js [dist\index.html]
// Verifie : (1) les anciens libelles du calculateur (titre, categorie, seuils : page, paires FR-EN, dictionnaire ES) ont disparu ; (2) les nouveaux libelles sont presents aux 3 endroits ; (3) garde-fou : les mentions legitimes « Remplace l'EN 15251 » de la page Normes sont conservees.

// Limite : controle les textes du fichier, pas leur rendu a l'ecran. Mutations : chaque regression reintroduite doit etre detectee.
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
var K={"EXTRA": ["data-fr=\"CALCULATEUR DEGRÉS-HEURES — EN 15251\" data-en=\"DEGREE-HOURS CALCULATOR — EN 15251\">CALCULATEUR DEGRÉS-HEURES — EN 15251</div>", "data-fr=\"Catégorie EN 15251 :\" data-en=\"EN 15251 Category:\">Catégorie EN 15251 :</span>", "data-fr=\"SEUILS EN 15251\" data-en=\"EN 15251 THRESHOLDS\">SEUILS EN 15251</div>", "[\"CALCULATEUR DEGR\\u00c9S-HEURES \\u2014 EN 15251\",\"DEGREE-HOURS CALCULATOR \\u2014 EN 15251\"]", "[\"Cat\\u00e9gorie EN 15251 :\",\"EN 15251 Category:\"]", "[\"SEUILS EN 15251\",\"EN 15251 THRESHOLDS\"]", "\"DEGREE-HOURS CALCULATOR — EN 15251\": \"CALCULADORA DE GRADOS-HORA — EN 15251\"", "\"EN 15251 Category:\": \"Categoría EN 15251:\"", "\"EN 15251 THRESHOLDS\": \"UMBRALES EN 15251\""], "NEW": [["data-fr=\"CALCULATEUR DEGRÉS-HEURES — EN 15251\" data-en=\"DEGREE-HOURS CALCULATOR — EN 15251\">CALCULATEUR DEGRÉS-HEURES — EN 15251</div>", "data-fr=\"CALCULATEUR DEGRÉS-HEURES (INDICATIF)\" data-en=\"DEGREE-HOURS CALCULATOR (INDICATIVE)\">CALCULATEUR DEGRÉS-HEURES (INDICATIF)</div>", 1], ["data-fr=\"Catégorie EN 15251 :\" data-en=\"EN 15251 Category:\">Catégorie EN 15251 :</span>", "data-fr=\"Catégorie de confort :\" data-en=\"Comfort category:\">Catégorie de confort :</span>", 1], ["data-fr=\"SEUILS EN 15251\" data-en=\"EN 15251 THRESHOLDS\">SEUILS EN 15251</div>", "data-fr=\"SEUILS (T_int : EN 16798-1 ; DH : indicatifs)\" data-en=\"THRESHOLDS (T_int: EN 16798-1; DH: indicative)\">SEUILS (T_int : EN 16798-1 ; DH : indicatifs)</div>", 1], ["[\"CALCULATEUR DEGR\\u00c9S-HEURES \\u2014 EN 15251\",\"DEGREE-HOURS CALCULATOR \\u2014 EN 15251\"]", "[\"CALCULATEUR DEGR\\u00c9S-HEURES (INDICATIF)\",\"DEGREE-HOURS CALCULATOR (INDICATIVE)\"]", 1], ["[\"Cat\\u00e9gorie EN 15251 :\",\"EN 15251 Category:\"]", "[\"Cat\\u00e9gorie de confort :\",\"Comfort category:\"]", 1], ["[\"SEUILS EN 15251\",\"EN 15251 THRESHOLDS\"]", "[\"SEUILS (T_int : EN 16798-1 ; DH : indicatifs)\",\"THRESHOLDS (T_int: EN 16798-1; DH: indicative)\"]", 1], ["\"DEGREE-HOURS CALCULATOR — EN 15251\": \"CALCULADORA DE GRADOS-HORA — EN 15251\"", "\"DEGREE-HOURS CALCULATOR (INDICATIVE)\": \"CALCULADORA DE GRADOS-HORA (INDICATIVO)\"", 1], ["\"EN 15251 Category:\": \"Categoría EN 15251:\"", "\"Comfort category:\": \"Categoría de confort:\"", 1], ["\"EN 15251 THRESHOLDS\": \"UMBRALES EN 15251\"", "\"THRESHOLDS (T_int: EN 16798-1; DH: indicative)\": \"UMBRALES (T_int: EN 16798-1; GH: indicativos)\"", 1]], "KEEP": ["Remplace l’EN 15251.", "Replaces EN 15251.", "Sustituye a EN 15251."], "KEEPMIN": [1, 2, 1]};
function n(h,s){return h.split(s).length-1;}
function checks(h){
 var r=[];
 K.EXTRA.forEach(function(s){r.push(['ancien libelle absent : '+s,n(h,s)===0]);});
 K.NEW.forEach(function(e){r.push(['libelle present (>= '+e[2]+') : '+e[1],n(h,e[1])>=e[2]]);});
 K.KEEP.forEach(function(s,i){r.push(['element conserve : '+s,n(h,s)>=K.KEEPMIN[i]]);});
 return r;
}
function fails(h){return checks(h).filter(function(c){return !c[1];}).map(function(c){return c[0];});}
var base=fails(H);
if(base.length){console.log(base.map(function(b){return 'ECHEC : '+b;}).join('\n'));process.exit(1);}
var MUT=[];
K.EXTRA.forEach(function(s){MUT.push(['ancien libelle reintroduit : '+s,function(h){return h+'\n<!-- '+s+' -->';}]);});
K.NEW.forEach(function(e){MUT.push(['libelle remis a l\'ancien : '+e[1],function(h){return h.split(e[1]).join(e[0]);}]);});
K.KEEP.forEach(function(s){MUT.push(['element conserve supprime : '+s,function(h){return h.split(s).join('');}]);});
var surv=[];
MUT.forEach(function(m){var h2=m[1](H);if(h2===null||h2===H||fails(h2).length===0)surv.push(m[0]);});
if(surv.length){console.log(surv.map(function(s){return 'MUTATION NON DETECTEE : '+s;}).join('\n'));process.exit(1);}
console.log('degres_heures_regression : '+checks(H).length+' verifications, '+MUT.length+' mutations detectees');
