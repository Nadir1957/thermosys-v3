// Thermosys - panneau F-Gas : titre sans annee (18/12/2026). Le reglement (UE) 2024/573 reste cite ; « 2025 » n'est plus dans le titre (FR, EN, ES).
// Usage : node tests\fgas_titre_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var ED=[["<div class=\"ph\" id=\"t_fgas_h\">F-GAS 2025 — REGLEMENT UE 2024/573</div>", "<div class=\"ph\" id=\"t_fgas_h\">F-GAS — RÈGLEMENT UE 2024/573</div>"], ["[' · RE2020 Threshold 2025',' · RE2020']];", "[' · RE2020 Threshold 2025',' · RE2020'],['F-GAS 2025 — ','F-GAS — '],['GASES F 2025 — ','GASES F — ']];"], ["\"F-GAS 2025 — EU REGULATION 2024/573\": \"GASES F 2025 — REGLAMENTO UE 2024/573\"", "\"F-GAS 2025 — EU REGULATION 2024/573\": \"GASES F — REGLAMENTO UE 2024/573\", \"F-GAS — EU REGULATION 2024/573\": \"GASES F — REGLAMENTO UE 2024/573\""]];
var NOM=['titre du panneau dans la page','regle d affichage FR/EN (libelles dates)','dictionnaire espagnol du titre'];
function fails(h){var r=[];
 ED.forEach(function(e,i){ if(cnt(h,e[1])!==1) r.push(NOM[i]+' : correction absente ou en double'); if(cnt(h,e[0])!==0) r.push(NOM[i]+' : ancien texte encore present'); });
 if(cnt(h,'GASES F 2025 \u2014 REGLAMENTO')!==0) r.push('titre espagnol date');
 if(cnt(h,'>F-GAS 2025 \u2014 REGLEMENT')!==0) r.push('titre de la page date');
 if(cnt(h,'certifi\u00e9 F-Gas 2025 (GWP \u2264 750)')<3) r.push('element de checklist conserve : absent (decision : jalon a verifier avant modification)');
 if(cnt(h,'2024/573')<10) r.push('reference du reglement (UE) 2024/573 disparue');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=ED.map(function(e,i){return ['retour a l ancien texte : '+NOM[i],function(h){return h.replace(e[1],e[0]);}];});
MUT.push(['checklist conservee supprimee',function(h){return h.split('certifi\u00e9 F-Gas 2025 (GWP \u2264 750)').join('');}]);
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(' ; '));process.exit(1);}
console.log('fgas_titre_regression : verifications OK, '+MUT.length+' mutations detectees');
