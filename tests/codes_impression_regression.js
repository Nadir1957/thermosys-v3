// Thermosys - page CODES : tableau imprime en entier (colonnes Cause et Equipement visibles, retour a la ligne).
// Usage : node tests\codes_impression_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=["#at_in,#at_out{break-inside:auto!important}}@media print{#pg-codes .panel{break-inside:auto!important}#pg-codes .tw{overflow:visible!important;max-height:unset!important}#pg-codes .tbl{display:table!important;width:100%!important;table-layout:auto!important}#pg-codes .tbl th,#pg-codes .tbl td{overflow-wrap:break-word;letter-spacing:0!important;padding:3pt 4pt!important;white-space:normal!important;font-size:7.5pt!important}#pg-codes .tbl tr{break-inside:avoid}#pg-codes .tbl thead{display:table-header-group}}::-webkit-scrollbar{width:4px;height:4px}"], OLD=["#at_in,#at_out{break-inside:auto!important}}::-webkit-scrollbar{width:4px;height:4px}"];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==1)r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('codes_impression_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
