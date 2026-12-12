// Thermosys - texte d'accueil : ce qui utilise internet (FR/EN/ES).
// Usage : node tests\accueil_internet_regression.js [dist\index.html]
// Verifie que le texte d'accueil annonce les TROIS usages d'internet (connexion au compte, enregistrement sur le compte quand l'utilisateur le demande, OCR),
// dans les trois langues et dans les deux dictionnaires, et qu'aucune promesse de type « ne quitte jamais votre ordinateur », « air-gap » ou « hors ligne » n'est ecrite.
// Limite : ne verifie pas le rendu a l'ecran ni la politique de confidentialite ; les sauvegardes sur compte sont celles trouvees le 12/12/2026 (devis, favoris du devis, projet, reseau hydraulique), toutes declenchees par un bouton.
// Mutations volontaires : chacune doit faire echouer au moins une verification. Pas une certification.
var fs=require('fs'),path=require('path');
var file=process.argv[2]||path.join(process.cwd(),'dist','index.html');
var raw=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n').replace(/\\'/g,"'");
var FR="Les calculs s'exécutent localement dans votre navigateur. Seules la connexion au compte, la sauvegarde sur votre compte de vos projets, devis, réseaux et favoris (uniquement à votre demande) et la fonction OCR";
var EN="Calculations run locally in your browser. Only account sign-in, saving your projects, quotes, networks and favorites to your account (only when you ask for it) and the OCR function";
var ES1="Solo el inicio de sesión, el guardado de sus proyectos, presupuestos, redes y favoritos en su cuenta (solo cuando usted lo solicita) y la función OCR";
var ES2="Solo la conexión a la cuenta, el guardado de sus proyectos, presupuestos, redes y favoritos en su cuenta (solo cuando usted lo solicita) y la función OCR";
var OLD=["Seules la connexion au compte et la fonction OCR","Only account sign-in and the OCR function","Solo el inicio de sesión y la función OCR","Solo la conexión a la cuenta y la función OCR"];
var FORB=/ne quittent jamais|never leave your computer|nunca salen de su ordenador|air-gap|air-gapped|airgap|zéro cloud|zero cloud|fonctionne hors ligne|works offline|funciona sin conexión/i;
function cnt(t,s){return t.split(s).length-1;}
function suite(t,verbose){
  var ok=0,ko=0;
  function chk(nom,cond){if(cond)ok++;else{ko++;if(verbose)console.log('  ECHEC  '+nom);}}
  chk('FR : 3 usages d\'internet annonces (accueil + dictionnaire)',cnt(t,FR)===2);
  chk('EN : 3 usages d\'internet annonces (accueil + dictionnaire)',cnt(t,EN)===2);
  chk('ES (dictionnaire EN->ES) : 3 usages annonces',cnt(t,ES1)===1);
  chk('ES (dictionnaire FR->ES) : 3 usages annonces',cnt(t,ES2)===1);
  OLD.forEach(function(o,i){chk('ancienne formulation incomplete absente ('+(i+1)+')',cnt(t,o)===0);});
  chk('aucune promesse « ne quitte jamais l\'ordinateur / air-gap / hors ligne »',!FORB.test(t));
  chk('renvoi a la politique de confidentialite conserve (FR)',/OCR \(l'image est envoyée à un service d'intelligence artificielle\) utilisent internet ; voir la politique/.test(t));
  chk('renvoi a la politique de confidentialite conserve (EN)',/OCR function \(the image is sent to an artificial-intelligence service\) use the internet; see the privacy policy/.test(t));
  return {ok:ok,ko:ko};
}
var r0=suite(raw,true);
console.log('Etat actuel : '+r0.ok+' verification(s) reussie(s), '+r0.ko+' echec(s).');
console.log('Mutations (chacune doit etre detectee)');
var MUT=[
 ['accueil FR : retour a l\'ancienne phrase incomplete',function(t){return t.split(FR).join("Les calculs s'exécutent localement dans votre navigateur. Seules la connexion au compte et la fonction OCR");}],
 ['accueil EN : retour a l\'ancienne phrase incomplete',function(t){return t.split(EN).join("Calculations run locally in your browser. Only account sign-in and the OCR function");}],
 ['ES (EN->ES) : retour a l\'ancienne phrase',function(t){return t.replace(ES1,OLD[2]);}],
 ['ES (FR->ES) : retour a l\'ancienne phrase',function(t){return t.replace(ES2,OLD[3]);}],
 ['FR : « uniquement a votre demande » retire',function(t){return t.split(' (uniquement à votre demande)').join('');}],
 ['EN : « only when you ask for it » retire',function(t){return t.split(' (only when you ask for it)').join('');}],
 ['promesse « ne quittent jamais votre ordinateur » ajoutee',function(t){return t+'\nVos projets ne quittent jamais votre ordinateur.';}],
 ['promesse « air-gap » ajoutee',function(t){return t+'\nMode air-gap.';}],
 ['renvoi a la politique retire (EN)',function(t){return t.split('use the internet; see the privacy policy').join('use the internet.');}]
];
var det=0,tot=0;
MUT.forEach(function(m){tot++;var H=m[1](raw);if(H===raw){console.log('  MUTATION SANS EFFET : '+m[0]);return;}var q=suite(H,false);var d=q.ko>0;if(d)det++;console.log('  '+(d?'detectee   ':'NON DETECTEE')+' : '+m[0]);});
var bad=r0.ko>0||det<tot;
console.log(bad?'ECHEC : '+r0.ok+' verification(s) reussie(s), '+r0.ko+' echec(s), '+(tot-det)+' mutation(s) non detectee(s).':'TOUT EST BON : '+r0.ok+' verification(s) reussie(s) (dont '+det+'/'+tot+' mutations detectees), 0 echec(s).');
process.exit(bad?1:0);
