// Thermosys - HORAIRE, note imprimable : lignes du tableau des resultats plus serrees, pour que le graphique mensuel tienne en page 1 (note de 2 pages)
// Usage : node tests\horaire_note_lignes_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=".tb th{background:#e3eaf3;padding:1.6mm 2mm;font-size:8pt;text-align:right}.tb td{padding:1mm 2mm;border-bottom:.5pt solid #d5deea;font-size:8.5pt;text-align:right}.tb td:first-child,.tb th:first-child{text-align:left}";
var OLD=".tb th{background:#e3eaf3;padding:1.6mm 2mm;font-size:8pt;text-align:right}.tb td{padding:1.4mm 2mm;border-bottom:.5pt solid #d5deea;font-size:8.5pt;text-align:right}.tb td:first-child,.tb th:first-child{text-align:left}";
function mod(h){var a=h.indexOf('<script id="hourly-module">');return h.slice(a,h.indexOf('</script>',a));}
function fails(h){var r=[],m=mod(h);
 if(cnt(m,NEW)!==1)r.push('nouvelle regle de lignes absente ou en double dans le module horaire');
 if(cnt(h,OLD)!==0)r.push('ancienne regle encore presente');
 if(m.indexOf('max-width:110mm')<0)r.push('graphique compact absent (installateur precedent)');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
if(fails(H.replace(NEW,OLD)).length===0)s.push('retour ancien');
if(fails(H.split(NEW).join('')).length===0)s.push('suppression');
if(fails(H.replace(NEW,NEW.replace('padding:1mm 2mm','padding:2mm 2mm'))).length===0)s.push('valeur de marge');
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('horaire_note_lignes_regression : 5 verifications, 3 mutations detectees');
