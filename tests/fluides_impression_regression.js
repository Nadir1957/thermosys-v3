// Thermosys - page FLUIDES : mise en page de l'impression PDF (tableaux sans colonne coupee) et titre de la table des refrigerants dans la langue choisie, sans annee (18/12/2026).
// Usage : node tests\fluides_impression_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var CSS="#pg-fluides .tw,#pg-fluides #fgasContent{overflow:visible!important;max-height:unset!important}#pg-fluides .tbl{display:table!important;width:100%!important;table-layout:auto!important}#pg-fluides .tbl th,#pg-fluides .tbl td{white-space:normal!important;overflow-wrap:break-word;font-size:7.5pt!important;padding:3pt 4pt!important;letter-spacing:0!important}#pg-fluides .tbl tr{break-inside:avoid}#fl0 .panel{break-inside:auto!important}#refTable td:nth-child(3),#refTable td:nth-child(4),#refTable td:nth-child(5){white-space:nowrap!important}";
var TIT="var th = document.getElementById('t_fl_ref_h');\n      if (th) { var wt = en() ? ((window.I18N3 && window.I18N3.ov && window.I18N3.ov()) ? 'BASE DE DATOS DE REFRIGERANTES' : 'REFRIGERANT DATABASE') : 'BASE DE DONN\u00c9ES R\u00c9FRIG\u00c9RANTS'; if (th.textContent !== wt) { th.textContent = wt; } }";
function fails(h){var r=[];
 if(cnt(h,".g4{grid-template-columns:1fr 1fr!important}"+CSS+";.thermosys-footer{display:block!important;")!==1)r.push('regles d impression de la page FLUIDES absentes, modifiees ou mal placees (apres .g4, avant .thermosys-footer)');
 if(cnt(h,".footer-copy{color:#555!important}#cr_in,#cr_out{break-inside:auto!important}.no-print-creator{display:none!important}#at_in,#at_out{break-inside:auto!important}}")!==1)r.push('suite de regles de fin de bloc d impression modifiee (tests print_coldroom et airtreat_affichage)');
 var i=h.indexOf('@media print{'),j=h.indexOf(CSS);
 if(i<0||j<i||h.slice(i+13,j).indexOf('@media')>=0)r.push('les regles ne sont pas dans le bloc @media print');
 if(cnt(h,"#pg-fluides .tbl{display:table!important;")!==1)r.push('tableau force en mode table a l impression');
 if(cnt(h,"#pg-fluides .tw,#pg-fluides #fgasContent{overflow:visible!important;")!==1)r.push('zone defilante non deployee a l impression (table, F-Gas)');
 if(cnt(h,"white-space:normal!important;overflow-wrap:break-word;font-size:7.5pt!important")!==1)r.push('retour a la ligne des cellules');
 if(CSS.indexOf('max-height:none')>=0)r.push('la regle contient max-height:none (le test charge_impression exige une seule occurrence dans le fichier)');
 if(cnt(h,TIT)!==1)r.push('titre de la table des refrigerants (langue, sans annee)');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['regles d impression retirees',function(h){return h.replace(CSS,'');}],
 ['regles inserees dans la fin du bloc',function(h){return h.replace(CSS+";.thermosys-footer",";.thermosys-footer").replace(".footer-copy{color:#555!important}#cr_in",".footer-copy{color:#555!important}"+CSS+"#cr_in");}],
 ['regles apres .no-print-creator',function(h){return h.replace(CSS+";.thermosys-footer",";.thermosys-footer").replace(".no-print-creator{display:none!important}#at_in,#at_out{break-inside:auto!important}}",".no-print-creator{display:none!important}"+CSS+"#at_in,#at_out{break-inside:auto!important}}");}],
 ['mode table retire',function(h){return h.replace('#pg-fluides .tbl{display:table!important;','#pg-fluides .tbl{');}],
 ['zone defilante F-Gas retiree',function(h){return h.replace('#pg-fluides .tw,#pg-fluides #fgasContent{overflow:visible','#pg-fluides .tw{overflow:visible');}],
 ['retour a la ligne retire',function(h){return h.replace('white-space:normal!important;overflow-wrap:break-word;font-size:7.5pt!important','font-size:7.5pt!important');}],
 ['regles hors du bloc d impression',function(h){var i=h.indexOf('@media print{');return h.slice(0,i)+h.slice(i).replace('@media print{','@media print{}@media screen{');}],
 ['titre espagnol retire',function(h){return h.replace("'BASE DE DATOS DE REFRIGERANTES'","'REFRIGERANT DATABASE'");}],
 ['titre anglais avec annee',function(h){return h.replace("'REFRIGERANT DATABASE')","'REFRIGERANT DATABASE 2024' + '-2025')");}],
 ['titre francais retire',function(h){return h.replace("'BASE DE DONN\u00c9ES R\u00c9FRIG\u00c9RANTS'","'BASE DE DONNEES'");}],
 ['titre non remis (condition)',function(h){return h.replace("if (th) { var wt","if (false) { var wt");}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('fluides_impression_regression : verifications OK, '+MUT.length+' mutations detectees');
