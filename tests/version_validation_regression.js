// Thermosys - page VALIDATION : la ligne « Version » porte la date du dernier changement du catalogue de cas (15/12/2026, corrections EN 10255), identique en FR, EN et ES.
// Usage : node tests\version_validation_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
function fails(h){var r=[];
 if(cnt(h,"var VERSION_FR='état du 15/12/2026',VERSION_EN='status of 15/12/2026';")!==1)r.push('variables VERSION_FR/EN');
 if(cnt(h,'Version: Thermosys v3, status of 15/12/2026. These tests')!==1)r.push('cle ES (EN)');
 if(cnt(h,'Versión: Thermosys v3, estado a 15/12/2026.')!==1)r.push('valeur ES');
 if(cnt(h,'status of 27/11/2026')+cnt(h,'estado a 27/11/2026')+cnt(h,"état du 27/11/2026")!==0)r.push('ancienne date restante');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[['FR ancienne date',function(h){return h.replace("état du 15/12/2026","état du 27/11/2026");}],['EN ancienne date',function(h){return h.replace("VERSION_EN='status of 15/12/2026'","VERSION_EN='status of 27/11/2026'");}],['ES cle',function(h){return h.replace('Version: Thermosys v3, status of 15/12/2026. These','Version: Thermosys v3, status of 16/12/2026. These');}],['ES valeur',function(h){return h.replace('estado a 15/12/2026','estado a 27/11/2026');}]];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('version_validation_regression : 4 verifications, '+MUT.length+' mutations detectees');
