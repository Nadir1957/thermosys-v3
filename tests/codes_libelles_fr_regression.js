// Thermosys - page CODES : libelles du bouton « Tous » et du champ de recherche en francais des l'ouverture (19/12/2026).
// Usage : node tests\codes_libelles_fr_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
function fails(h){var r=[];
 if(cnt(h,'id="codeSearch" placeholder="Code, marque ou description..." data-fr="Code, marque ou description..." data-en="Code, brand or description..."')!==1) r.push('champ de recherche : texte francais initial absent');
 if(cnt(h,'id="cbALL" data-fr="Tous" data-en="All">Tous</button>')!==1) r.push('bouton Tous : texte francais initial ou attributs de langue absents');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['champ de recherche repasse en anglais',function(h){return h.replace('id="codeSearch" placeholder="Code, marque','id="codeSearch" placeholder="Code, brand');}],
 ['bouton repasse en anglais',function(h){return h.replace('data-en="All">Tous</button>','data-en="All">All</button>');}],
 ['attributs de langue du bouton supprimes',function(h){return h.replace('id="cbALL" data-fr="Tous" data-en="All"','id="cbALL"');}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(' ; '));process.exit(1);}
console.log('codes_libelles_fr_regression : verifications OK, '+MUT.length+' mutations detectees');
