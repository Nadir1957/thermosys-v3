// Thermosys - impression des notes : en-tete et pied de page definis par l'application (numerotation "n / N"), sans le bandeau du navigateur
// Usage : node tests\impression_pieds_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW="@page{size:A4;margin:14mm 12mm 16mm 12mm;@top-left{content:\"THERMOSYS\";font:8pt Arial,Helvetica,sans-serif;color:#4a6a8a}@top-center{content:\"\"}@top-right{content:\"\"}@bottom-left{content:\"\"}@bottom-center{content:\"\"}@bottom-right{content:counter(page) \" / \" counter(pages);font:8pt Arial,Helvetica,sans-serif;color:#4a6a8a}}@page:first{@top-left{content:\"\"}}", OLD="@page{size:A4;margin:12mm}";
var MODS=['coldroom-module','airtreat-module','chargepro-module','psy-module','heat-module','elec-module','proj-module','mecha-module','hourly-module','cycle-module'];
function mod(h,id){var a=h.indexOf('<script id="'+id+'">');if(a<0)return '';var b=h.indexOf('</script>',a);return h.slice(a,b);}
function fails(h){var r=[];
 if(cnt(h,NEW)!==10)r.push('le nouveau bloc @page doit apparaitre 10 fois (trouve '+cnt(h,NEW)+')');
 if(cnt(h,OLD)!==0)r.push('ancienne marge 12 mm encore presente');
 MODS.forEach(function(id){var m=mod(h,id);if(!m)r.push('module absent : '+id);else if(cnt(m,NEW)<1)r.push('bloc @page absent du module '+id);});
 ['counter(page) " / " counter(pages)','@page:first{@top-left{content:""}}','@top-left{content:"THERMOSYS"','margin:14mm 12mm 16mm 12mm'].forEach(function(x){if(cnt(NEW,x)!==1)r.push('element attendu dans le bloc : '+x);});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
MODS.forEach(function(id){var m=mod(H,id),m2=m.replace(NEW,OLD),h2=H.replace(m,m2);if(h2===H||fails(h2).length===0)s.push('retour ancien '+id);});
var h3=H.split(NEW).join('');if(fails(h3).length===0)s.push('suppression generale');
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('impression_pieds_regression : '+(3+MODS.length+4)+' verifications, '+(MODS.length+1)+' mutations detectees');
