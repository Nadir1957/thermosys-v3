// Thermosys - suppression de compte : bouton COMPTE, fenetre de confirmation par mot de passe, appel de la fonction Supabase supprimer_mon_compte, nettoyage local, textes FR/EN/ES.
// Usage : node tests\\compte_suppression_regression.js [dist\\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
function mb(h,a,c){var i=h.indexOf('<script id="compte-suppression-v1">');var j=h.indexOf('</script>',i);return h.slice(0,i)+h.slice(i,j).split(a).join(c)+h.slice(j);}
function bloc(h){var i=h.indexOf('<script id="compte-suppression-v1">');if(i<0)return '';var j=h.indexOf('</script>',i);return h.slice(i,j);}
function fails(h){var r=[],b=bloc(h);
 if(cnt(h,'<script id="compte-suppression-v1">')!==1)r.push('module absent ou en double');
 if(b.indexOf("_sb.rpc('supprimer_mon_compte')")<0)r.push('appel de la fonction supprimer_mon_compte absent');
 if(b.indexOf('signInWithPassword')<0)r.push('confirmation par mot de passe absente');
 if(b.indexOf('compte_administrateur')<0)r.push('gestion du compte administrateur absente');
 if(b.indexOf('__protegeVider')<0)r.push('nettoyage des donnees protegees absent');
 if(b.indexOf('_sb.auth.signOut()')<0)r.push('deconnexion apres suppression absente');
 ['COMPTE','ACCOUNT','CUENTA','Supprimer définitivement','Delete permanently','Eliminar definitivamente'].forEach(function(t){if(b.indexOf(t)<0)r.push('texte manquant : '+t);});
 if(/localStorage|sessionStorage|\.from\('profiles'\)\.delete|\.from\('projects'\)\.delete/.test(b))r.push('acces interdit dans le module');
 try{new Function(b.replace(/^<script id="compte-suppression-v1">/,''));}catch(e){r.push('erreur de syntaxe : '+e.message);}
 var ia=h.indexOf('<script id="compte-suppression-v1">'),ip=h.indexOf('<script id="protected-data-v1">');
 if(ia<0||ip<0||ia>ip)r.push('ordre des modules incorrect');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['module supprime',function(h){return h.replace('<script id="compte-suppression-v1">','<script id="x">');}],
 ['appel rpc retire',function(h){return mb(h,"_sb.rpc('supprimer_mon_compte')","_sb.rpc('autre')");}],
 ['mot de passe retire',function(h){return mb(h,'signInWithPassword','signInX');}],
 ['admin retire',function(h){return mb(h,'compte_administrateur','x');}],
 ['nettoyage retire',function(h){return mb(h,'__protegeVider','__x');}],
 ['texte ES retire',function(h){return mb(h,'Eliminar definitivamente','Eliminar');}],
 ['stockage ajoute',function(h){return mb(h,"var st = {","localStorage.x=1;var st = {");}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('compte_suppression_regression : verifications OK, '+MUT.length+' mutations detectees');
