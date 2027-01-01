// Thermosys - HORAIRE, note imprimable : graphique mensuel avec etiquette d unite (kWh), reduit pour tenir avec les resultats
// Usage : node tests\horaire_note_pages_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW="'<div style=\"break-inside:avoid\"><p class=\"n\" style=\"margin:2mm 0 0\">kWh</p><div style=\"max-width:110mm;margin:0 auto 2mm\">' + barsSvg(sm, cl).replace(/var\\(--border\\)/g, '#d5deea').replace(/var\\(--ts\\)/g, '#4a6a8a') + '</div></div><p class=\"n\">'";
var OLD="'<div style=\"max-width:165mm;margin:2mm auto\">' + barsSvg(sm, cl).replace(/var\\(--border\\)/g, '#d5deea').replace(/var\\(--ts\\)/g, '#4a6a8a') + '</div><p class=\"n\">'";
function mod(h){var a=h.indexOf('<script id="hourly-module">');return h.slice(a,h.indexOf('</script>',a));}
function fails(h){var r=[],m=mod(h);
 if(cnt(m,NEW)!==1)r.push('nouveau bloc absent ou en double dans le module horaire');
 if(cnt(h,OLD)!==0)r.push('ancien bloc encore present');
 if(m.indexOf('max-width:110mm')<0)r.push('largeur du graphique absente');
 if(m.indexOf('>kWh</p>')<0)r.push('etiquette kWh absente');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
if(fails(H.replace(NEW,OLD)).length===0)s.push('retour ancien');
if(fails(H.split(NEW).join('')).length===0)s.push('suppression');
if(fails(H.replace(NEW,NEW.replace('max-width:110mm','max-width:165mm'))).length===0)s.push('largeur');
if(fails(H.replace(NEW,NEW.replace('>kWh</p>','></p>'))).length===0)s.push('etiquette');
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('horaire_note_pages_regression : 6 verifications, 4 mutations detectees');
