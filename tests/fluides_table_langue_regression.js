// Thermosys - page FLUIDES : la table des refrigerants, les huiles et l'onglet F-Gas gardent leur contenu a jour en FR, EN et ES quand on change de page apres un changement de langue (18/12/2026). En anglais, les decimales utilisent le point.
// Usage : node tests\fluides_table_langue_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
function fails(h){var r=[];
 if(cnt(h,"function tdr(a) { return '<tr data-f38=\"1\">'")!==1)r.push('lignes de donnees sans marqueur data-f38');
 if(cnt(h,"function thr(a) { return '<tr data-f38=\"1\">'")!==1)r.push('lignes d en-tete sans marqueur data-f38');
 if(cnt(h,"h.ref = '<tr data-f38=\"1\">' + [L('Réfrigérant', 'Refrigerant')")!==1)r.push('en-tete de la table sans marqueur data-f38');
 if(cnt(h,"function put(el, html) { if (el && (el.__f38 !== html || (html.indexOf('data-f38') > -1 && !el.querySelector('[data-f38]'))) ||")!==1)r.push('reecriture du contenu a jour quand l ancien affichage revient');
 if(cnt(h,"function dec(x) { return (en() && !(window.I18N3 && window.I18N3.ov && window.I18N3.ov())) ? String(x).replace(/(\\d),(\\d)/g, '$1.$2') : x; }")!==1)r.push('point decimal en anglais');
 if(cnt(h,"dec(cv(r[2], 'C')), dec(cv(r[3], 'B')), dec(cv(r[4], 'C'))")!==1)r.push('point decimal non applique aux trois colonnes');
 if(cnt(h,"function tdr(a) { return '<tr>'")!==0||cnt(h,"function thr(a) { return '<tr>'")!==0)r.push('ancien format de ligne restant');
 if(cnt(h,"put(rt, h.refB);")!==1||cnt(h,"put(document.getElementById('fgasContent'), h.fg);")!==1)r.push('appels de reecriture (table, F-Gas)');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['marqueur des lignes de donnees retire',function(h){return h.replace("function tdr(a) { return '<tr data-f38=\"1\">'","function tdr(a) { return '<tr>'");}],
 ['marqueur des lignes d en-tete retire',function(h){return h.replace("function thr(a) { return '<tr data-f38=\"1\">'","function thr(a) { return '<tr>'");}],
 ['marqueur de l en-tete retire',function(h){return h.replace("h.ref = '<tr data-f38=\"1\">' +","h.ref = '<tr>' +");}],
 ['reecriture quand l ancien affichage revient retiree',function(h){return h.replace("(el.__f38 !== html || (html.indexOf('data-f38') > -1 && !el.querySelector('[data-f38]')))","(el.__f38 !== html)");}],
 ['fonction du point decimal retiree',function(h){return h.replace("function dec(x) { return (en() &&","function dex(x) { return (en() &&");}],
 ['point decimal non applique a une colonne',function(h){return h.replace("dec(cv(r[3], 'B'))","cv(r[3], 'B')");}],
 ['point decimal applique aussi en espagnol',function(h){return h.replace("(en() && !(window.I18N3 && window.I18N3.ov && window.I18N3.ov()))","(en())");}],
 ['ancien format de ligne restant',function(h){return h+"\nfunction tdr(a) { return '<tr>' }";}],
 ['appel de reecriture du F-Gas retire',function(h){return h.replace("put(document.getElementById('fgasContent'), h.fg);","");}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('fluides_table_langue_regression : verifications OK, '+MUT.length+' mutations detectees');
