// Thermosys - texte d'accueil : « concue POUR les professionnels » (et non « par et pour »), FR/EN/ES.
// Usage : node tests\accueil_conception_regression.js [dist\index.html]
// Limite : verifie les formulations dans le fichier, pas le rendu a l'ecran. Mutations volontaires : chacune doit faire echouer au moins une verification. Pas une certification.
var fs=require('fs'),path=require('path');
var file=process.argv[2]||path.join(process.cwd(),'dist','index.html');
var raw=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n').replace(/\\'/g,"'");
var OK=[['FR',"application de terrain con\u00e7ue pour les professionnels du g\u00e9nie climatique",2],['EN',"field application designed for HVAC professionals.\\n",1],['EN (dictionnaire)',"field application designed for HVAC professionals.",3],['ES (EN->ES)',"aplicaci\u00f3n de campo dise\u00f1ada para profesionales de la climatizaci\u00f3n",1],['ES (FR->ES)',"aplicaci\u00f3n de campo concebida para los profesionales de la ingenier\u00eda clim\u00e1tica",1]];
var BAD=/con\u00e7ue par et pour|designed by and for|dise\u00f1ada por y para|concebida por y para/i;
function cnt(t,s){return t.split(s).length-1;}
function suite(t,verbose){var ok=0,ko=0;function chk(n,c){if(c)ok++;else{ko++;if(verbose)console.log('  ECHEC  '+n);}}
  chk('FR : « conçue pour » (accueil + dictionnaire + voix)',cnt(t,OK[0][1])>=2);
  chk('EN : « designed for » (accueil + dictionnaire + voix)',cnt(t,OK[2][1])>=2);
  chk('ES (EN->ES) : « diseñada para »',cnt(t,OK[3][1])===1);
  chk('ES (FR->ES) : « concebida para »',cnt(t,OK[4][1])===1);
  chk('aucune formulation « par et pour » / « by and for » / « por y para »',!BAD.test(t));
  return {ok:ok,ko:ko};}
var r0=suite(raw,true);
console.log('Etat actuel : '+r0.ok+' verification(s) reussie(s), '+r0.ko+' echec(s).');
console.log('Mutations (chacune doit etre detectee)');
var MUT=[
 ['FR : retour a « par et pour »',function(t){return t.split(OK[0][1]).join("application de terrain con\u00e7ue par et pour les professionnels du g\u00e9nie climatique");}],
 ['EN : retour a « by and for »',function(t){return t.split("field application designed for HVAC professionals.").join("field application designed by and for HVAC professionals.");}],
 ['ES (EN->ES) : retour a « por y para »',function(t){return t.replace(OK[3][1],"aplicaci\u00f3n de campo dise\u00f1ada por y para profesionales de la climatizaci\u00f3n");}],
 ['ES (FR->ES) : retour a « por y para »',function(t){return t.replace(OK[4][1],"aplicaci\u00f3n de campo concebida por y para los profesionales de la ingenier\u00eda clim\u00e1tica");}],
 ['FR : formulation supprimee',function(t){return t.split("application de terrain con\u00e7ue pour les professionnels du g\u00e9nie climatique").join("application de terrain");}]
];
var det=0,tot=0;
MUT.forEach(function(m){tot++;var H=m[1](raw);if(H===raw){console.log('  MUTATION SANS EFFET : '+m[0]);return;}var q=suite(H,false);var d=q.ko>0;if(d)det++;console.log('  '+(d?'detectee   ':'NON DETECTEE')+' : '+m[0]);});
var bad=r0.ko>0||det<tot;
console.log(bad?'ECHEC : '+r0.ok+' verification(s) reussie(s), '+r0.ko+' echec(s), '+(tot-det)+' mutation(s) non detectee(s).':'TOUT EST BON : '+r0.ok+' verification(s) reussie(s) (dont '+det+'/'+tot+' mutations detectees), 0 echec(s).');
process.exit(bad?1:0);
