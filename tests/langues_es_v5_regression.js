// Thermosys - langues : corrections ES de quelques libelles restes en francais ou en anglais (ACCUEIL, VALIDATION, RT2025, DESENFUMAGE, CODES, VANNES) et phrase de la page HYDRAULIQUE suivant la langue (FR/EN/ES) (18/12/2026).
// Usage : node tests\langues_es_v5_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
var PAIRS=["\"It centralizes in a single tool the technical resources, calculators and reference data\":\"Centraliza en una sola herramienta los recursos técnicos, las calculadoras y los datos de referencia\"", "\"essential to the daily work of technicians, engineers and HVAC consulting firms.\":\"esenciales para el trabajo diario de técnicos, ingenieros y consultoras de climatización.\"", "\"Laminar flow: water 20 °C, Ø 20 mm, 0.05 m³/h, 100 m (Re ≈ 880)\":\"Flujo laminar: agua a 20 °C, Ø 20 mm, 0,05 m³/h, 100 m (Re ≈ 880)\"", "\"Specific heat of dates above freezing (ASHRAE: 2.31 kJ/kg·K)\":\"Calor específico de los dátiles por encima de la congelación (ASHRAE: 2,31 kJ/kg·K)\"", "\"Specific heat of garlic below freezing (ASHRAE: 2.19 kJ/kg·K)\":\"Calor específico del ajo por debajo de la congelación (ASHRAE: 2,19 kJ/kg·K)\"", "\"Specific heat of pear below freezing (ASHRAE: 2.06 kJ/kg·K)\":\"Calor específico de la pera por debajo de la congelación (ASHRAE: 2,06 kJ/kg·K)\"", "\"≈ 0.35 to 0.70 V\":\"≈ 0,35 a 0,70 V\"", "\"Qc = 0.7 \\u00d7 Q : convective part of the fire HRR\":\"Qc = 0,7 \\u00d7 Q : parte convectiva de la potencia del fuego (HRR)\"", "\"(based on Hisense technology, Condor manufacturing partner since 2022)\":\"(basado en la tecnología Hisense, socio de fabricación de Condor desde 2022)\"", "\"No manufacturer table is shown: the settings depend on each valve model. Read them on the manufacturer’s chart.\":\"No se muestra ninguna tabla del fabricante: los escalones dependen de cada modelo de válvula. Léalos en el ábaco del fabricante.\"", "\"Algeria — to be confirmed\":\"Argelia — por confirmar\"", "\"Algérie — à confirmer\":\"Argelia — por confirmar\""];
var RULE="var __r=function(){ if(window.I18N3.mlRules&&window.I18N3.mlRules.unshift&&!window.__vnClapetEs){ window.__vnClapetEs=1; window.I18N3.mlRules.unshift(function(k){ var m=/^Clapet d’air \\(pas vanne d’eau\\) — (.+)$/.exec(k); return m?('Compuerta de aire (no es válvula de agua) — '+m[1]):null; }); window.I18N3.add('es',{}); } }; if(document.readyState==='complete'){ __r(); } else { window.addEventListener('load',function(){ setTimeout(__r,0); }); }";
var HYD="padding:6px\" data-fr=\"Aucune table de constructeur n\u2019est affich\u00e9e : les paliers d\u00e9pendent de chaque mod\u00e8le de vanne. Les lire sur l\u2019abaque du constructeur.\" data-en=\"No manufacturer table is shown: the settings depend on each valve model. Read them on the manufacturer\u2019s chart.\">'";
function fails(h){var r=[];
 if(cnt(h,'<script id="lang-es-fix-v5">')!==1)r.push('module lang-es-fix-v5 absent ou en double');
 PAIRS.forEach(function(p){if(cnt(h,p)<1)r.push('traduction absente : '+p.slice(0,70));});
 if(cnt(h,RULE)!==1)r.push('regle des clapets d air (VANNES, ES) absente ou en double');
 if(cnt(h,HYD)!==1)r.push('phrase HYDRAULIQUE sans data-fr / data-en');
 if(cnt(h,'<script id="lang-es-data-5" >')!==1)r.push('module lang-es-data-5 deplace ou modifie');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['module retire',function(h){return h.replace('<script id="lang-es-fix-v5">','<script id="lang-es-data-x">');}],
 ['traduction VALIDATION retiree',function(h){return h.replace(PAIRS[2],PAIRS[2].replace('Flujo laminar','Laminar flow'));}],
 ['traduction ACCUEIL retiree',function(h){return h.replace(PAIRS[0],PAIRS[0].replace('Centraliza','It centralizes'));}],
 ['traduction RT2025 retiree',function(h){return h.replace('"\u2248 0.35 to 0.70 V"','"\u2248 0.35 to 0.70 W"');}],
 ['suffixe Hisense retire',function(h){return h.replace('basado en la tecnolog\u00eda Hisense','based on Hisense technology');}],
 ['regle clapets retiree',function(h){return h.replace(RULE,'');}],
 ['regle clapets modifiee',function(h){return h.replace('Compuerta de aire (no es v\u00e1lvula de agua) \u2014 \'+m[1]','Clapet d\u2019air \u2014 \'+m[1]');}],
 ['data-fr retire',function(h){return h.replace(HYD,'padding:6px">\'');}],
 ['module deplace',function(h){return h.replace('<script id="lang-es-data-5" >','<script id="lang-es-data-5">');}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('langues_es_v5_regression : verifications OK, '+MUT.length+' mutations detectees');
