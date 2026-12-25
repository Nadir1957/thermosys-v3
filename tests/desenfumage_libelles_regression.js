// Thermosys - page DESENFUMAGE : une seule langue a la fois (presentation sans doublon, bouton CALCULER, legende NFPA 92, message d'alerte).
// Usage : node tests\desenfumage_libelles_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var NEW=["Il est régi par des textes réglementaires stricts applicables en France, Algérie et à l'international.\n</div>", "<button class=\"btn bp\" onclick=\"calcDesenfumage()\" style=\"font-size:12px\" data-fr=\"&#9881; CALCULER\" data-en=\"&#9881; CALCULATE\">&#9881; CALCULER</button>", "      Qc = 0.7 × Q : <span data-fr=\"part convective de la puissance du feu (kW)\" data-en=\"convective part of the fire HRR (kW)\">part convective de la puissance du feu (kW)</span><br>", "      <span data-fr=\"Zone de flamme\" data-en=\"Flame zone\">Zone de flamme</span> (z &lt; zl = 0.166 × Qc^0.4)<span data-fr=\" :\" data-en=\":\"> :</span> Mp = 0.032 × Qc^(3/5) × z<br>", "\"≈ 0.35 to 0.70 V\":\"≈ 0,35 a 0,70 V\",\"convective part of the fire HRR (kW)\":\"parte convectiva de la potencia del fuego, HRR (kW)\",\"Flame zone\":\"Zona de llama\",\"⚙ CALCULATE\":\"⚙ CALCULAR\",\"Qc = 0.7 \\u00d7 Q : convective part of the fire HRR\":", "    alert((window.I18N3&&I18N3.ov&&I18N3.ov())?'Introduzca la superficie y la altura.':(window.lang==='en'?'Please enter the area and the height.':'Veuillez saisir la superficie et la hauteur.'));"], OLD=["Il est régi par des textes réglementaires stricts applicables en France, Algérie et à l'international.<br><br>\n<span style=\"font-style:italic;color:var(--tm)\">Smoke extraction is a mandatory fire safety measure aimed at removing smoke and hot gases to facilitate evacuation and emergency response. It is governed by strict regulatory texts applicable in France, Algeria and internationally.</span>\n</div>", "<button class=\"btn bp\" onclick=\"calcDesenfumage()\" style=\"font-size:12px\">&#9881; CALCULER / CALCULATE</button>", "      Qc = 0.7 × Q : convective part of the fire HRR / part convective de la puissance du feu (kW)<br>", "      Flame zone / Zone de flamme (z &lt; zl = 0.166 × Qc^0.4) : Mp = 0.032 × Qc^(3/5) × z<br>", "\"≈ 0.35 to 0.70 V\":\"≈ 0,35 a 0,70 V\",\"Qc = 0.7 \\u00d7 Q : convective part of the fire HRR\":", "    alert((window.I18N3&&I18N3.ov&&I18N3.ov())?'Introduzca la superficie y la altura.':'Veuillez saisir la superficie et la hauteur / Please enter area and height');"];
function fails(h){var r=[];
 NEW.forEach(function(x,i){if(cnt(h,x)!==1)r.push('nouveau texte '+(i+1)+' absent ou en double');});
 OLD.forEach(function(x,i){if(cnt(h,x)!==0)r.push('ancien texte '+(i+1)+' encore present');});
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var s=[];
NEW.forEach(function(x,i){var h2=H.split(x).join('');if(fails(h2).length===0)s.push('suppression '+(i+1));});
OLD.forEach(function(x,i){var h2=H.replace(NEW[i],x);if(fails(h2).length===0)s.push('retour ancien '+(i+1));});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('desenfumage_libelles_regression : '+(NEW.length+OLD.length)+' verifications, '+(NEW.length*2)+' mutations detectees');
