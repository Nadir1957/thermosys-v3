// Thermosys - notes imprimables (chambre froide, charge, psychrometrie, chauffage, electricite, mecanique, cycle) : reserve et signatures ensemble, titre de tableau jamais isole en bas de page
// Usage : node tests\notes_pages_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=".disc{font-size:7pt;color:#667;line-height:1.5;margin-top:5mm;border-top:.5pt solid #ccc;padding-top:2mm;break-inside:avoid;break-after:avoid}.n:has(+table){break-after:avoid}";
var OLD=".disc{font-size:7pt;color:#667;line-height:1.5;margin-top:5mm;border-top:.5pt solid #ccc;padding-top:2mm}";
var MODS=['coldroom-module','chargepro-module','psy-module','heat-module','elec-module','mecha-module','cycle-module'];
function mod(h,id){var a=h.indexOf('<script id="'+id+'">');if(a<0)return '';return h.slice(a,h.indexOf('</script>',a));}
function fails(h){var r=[];
 if(cnt(h,NEW)!==7)r.push('le nouveau bloc doit apparaitre 7 fois (trouve '+cnt(h,NEW)+')');
 if(cnt(h,OLD)!==0)r.push('ancien bloc encore present');
 MODS.forEach(function(id){var m=mod(h,id);if(!m)r.push('module absent : '+id);else if(cnt(m,NEW)!==1)r.push('bloc absent ou double dans '+id);});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
MODS.forEach(function(id){var m=mod(H,id),m2=m.replace(NEW,OLD),h2=H.replace(m,m2);if(h2===H||fails(h2).length===0)s.push('retour ancien '+id);});
if(fails(H.split(NEW).join('')).length===0)s.push('suppression generale');
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('notes_pages_regression : '+(2+MODS.length*1+1)+' verifications, '+(MODS.length+1)+' mutations detectees');
