// Thermosys - codes de defaut lus dans Supabase apres la connexion (19/12/2026).
// Usage : node tests\codes_supabase_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
function fails(h){var r=[];
 if(cnt(h,'ERROR_CODES=[]')!==1) r.push('la liste des codes de defaut du fichier doit etre vide (ERROR_CODES=[]) une seule fois');
 if(cnt(h,"'brand':'Daikin','code':'A1'")!==0) r.push('des codes de defaut sont encore dans le fichier (Daikin A1)');
 if(cnt(h,"'brand':'Carrier'")!==0) r.push('des codes de defaut sont encore dans le fichier (Carrier)');
 if(cnt(h,'<script id="protected-data-v1">')!==1) r.push('module de chargement absent ou en double');
 if(cnt(h,".from('codes_defaut').select('data').order('ord'")!==1) r.push('lecture de la table codes_defaut absente');
 if(!/if \(status === 'approved'\) \{\n    document\.getElementById\('authGate'\)\.style\.display = 'none';\n    document\.getElementById\('app'\)\.style\.display = 'flex';\n    if \(typeof window\.__protegeChargement === 'function'\) window\.__protegeChargement\(\);/.test(h)) r.push('chargement apres approbation absent');
 if(cnt(h,"if (typeof window.__protegeVider === 'function') window.__protegeVider();")!==1) r.push('effacement a la deconnexion absent');
 if(cnt(h,'window.__codesCharges=true;')!==1) r.push('drapeau de chargement absent');
 if(cnt(h,"window.renderCodes=function(){ if(!blocked && !window.__codesCharges")!==1) r.push('nouvelle tentative a l ouverture de la page absente');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['codes remis dans le fichier',function(h){return h.replace('ERROR_CODES=[]',"ERROR_CODES=[{'brand':'Daikin','code':'A1'}]");}],
 ['module supprime',function(h){return h.replace('<script id="protected-data-v1">','<script id="x">');}],
 ['lecture de la table supprimee',function(h){return h.replace(".from('codes_defaut')",".from('autre')");}],
 ['chargement apres approbation supprime',function(h){return h.replace("window.__protegeChargement();\n  } else if (status === 'disabled')","}\n  } else if (status === 'disabled')");}],
 ['effacement a la deconnexion supprime',function(h){return h.replace("if (typeof window.__protegeVider === 'function') window.__protegeVider();","");}],
 ['nouvelle tentative supprimee',function(h){return h.replace("window.renderCodes=function(){ if(!blocked && !window.__codesCharges","window.renderCodes=function(){ if(false");}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(' ; '));process.exit(1);}
console.log('codes_supabase_regression : verifications OK, '+MUT.length+' mutations detectees');
