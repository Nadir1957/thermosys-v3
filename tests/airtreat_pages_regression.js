// Thermosys - TRAITEMENT D AIR, note imprimable : chaque saison (titre, tableau, graphique, resultats) reste sur une seule page ; pied de reserve et signatures ensemble
// Usage : node tests\airtreat_pages_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=[".chart{max-width:130mm;margin:2mm auto;page-break-inside:avoid}.blk{break-inside:avoid}tr{break-inside:avoid}.tb:has(+.disc){break-inside:auto}.n{font-size:8.5pt;line-height:1.5;margin:1.5mm 0}.w{color:#9a5b00}.disc{font-size:7pt;color:#667;line-height:1.5;margin-top:5mm;border-top:.5pt solid #ccc;padding-top:2mm;break-inside:avoid}", "body += '<div class=\"blk\">' + h2(s[1], s[2]) + stTable(res, F, true)", "(l.regen) + ' kW']]) : '') + '</div>';\n    });\n    body += h2('5. Ventilateurs"];
var OLD=[".chart{max-width:150mm;margin:2mm auto;page-break-inside:avoid}.n{font-size:8.5pt;line-height:1.5;margin:1.5mm 0}.w{color:#9a5b00}.disc{font-size:7pt;color:#667;line-height:1.5;margin-top:5mm;border-top:.5pt solid #ccc;padding-top:2mm}", "body += h2(s[1], s[2]) + stTable(res, F, true)", "(l.regen) + ' kW']]) : '');\n    });\n    body += h2('5. Ventilateurs"];
function mod(h){var a=h.indexOf('<script id="airtreat-module">');return h.slice(a,h.indexOf('</script>',a));}
function fails(h){var r=[],m=mod(h);
 NEW.forEach(function(x,i){if(cnt(m,x)!==1)r.push('nouveau bloc '+(i+1)+' absent ou en double dans le module');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien bloc '+(i+1)+' encore present');});
 var o=cnt(m,'<div class="blk">'),c=cnt(m,"'</div>';\n    });\n    body += h2('5. Ventilateurs");
 if(o!==1||c!==1)r.push('ouverture et fermeture du bloc saison non appariees');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.replace(x,OLD[i]);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
var h3=H.replace('.blk{break-inside:avoid}','');if(fails(h3).length===0)s.push('regle blk retiree');
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('airtreat_pages_regression : '+(NEW.length*2+OLD.length+1)+' verifications, '+(NEW.length*2+1)+' mutations detectees');
