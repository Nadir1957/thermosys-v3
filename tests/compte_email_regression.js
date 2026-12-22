// Thermosys - bouton COMPTE : changement d'adresse e-mail (mot de passe, updateUser, confirmation par e-mail, textes FR/EN/ES), sans casser la suppression de compte.
// Usage : node tests\\compte_email_regression.js [dist\\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
function mb(h,a,c){var i=h.indexOf('<script id="compte-suppression-v1">');var j=h.indexOf('</script>',i);return h.slice(0,i)+h.slice(i,j).split(a).join(c)+h.slice(j);}
function bloc(h){var i=h.indexOf('<script id="compte-suppression-v1">');if(i<0)return '';var j=h.indexOf('</script>',i);return h.slice(i,j);}
function fails(h){var r=[],b=bloc(h);
 if(cnt(h,'<script id="compte-suppression-v1">')!==1)r.push('module compte absent ou en double');
 if(b.indexOf('_sb.auth.updateUser({ email: nm }')<0)r.push('appel updateUser (changement d adresse) absent');
 if(b.indexOf("emailRedirectTo: 'https://www.thermosys.app/'")<0)r.push('adresse de retour apres confirmation absente');
 var a=b.indexOf('async function doChangeMail'),i1=b.indexOf('signInWithPassword',a),i2=b.indexOf('_sb.auth.updateUser',a);
 if(a<0||i1<0||i2<0||i1>i2)r.push('le mot de passe doit etre verifie avant updateUser');
 if(b.indexOf('[^\\s@]+@[^\\s@]+')<0)r.push('controle du format de l adresse absent');
 if(b.indexOf('toLowerCase() === String(st.email).toLowerCase()')<0)r.push('refus de la meme adresse absent');
 ['Changer d’adresse e-mail','Change e-mail address','Cambiar la dirección de correo','Envoyer la confirmation','Send confirmation','Enviar la confirmación'].forEach(function(t){if(b.indexOf(t)<0)r.push('texte manquant : '+t);});
 if(b.indexOf("_sb.rpc('supprimer_mon_compte')")<0)r.push('suppression de compte disparue');
 if(/localStorage|sessionStorage|\.from\('profiles'\)\.(update|delete)|\.from\('auth/.test(b))r.push('acces interdit dans le module');
 try{new Function(b.replace(/^<script id="compte-suppression-v1">/,''));}catch(e){r.push('erreur de syntaxe : '+e.message);}
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['updateUser retire',function(h){return mb(h,'_sb.auth.updateUser({ email: nm }','_sb.auth.autre({ email: nm }');}],
 ['retour apres confirmation retire',function(h){return mb(h,"emailRedirectTo: 'https://www.thermosys.app/'","x: 1");}],
 ['mot de passe non verifie',function(h){var a=h.indexOf('async function doChangeMail');var k=h.indexOf('signInWithPassword',a);return h.slice(0,k)+'signInX'+h.slice(k+'signInWithPassword'.length);}],
 ['controle du format retire',function(h){return mb(h,'[^\\s@]+@[^\\s@]+','.*');}],
 ['meme adresse acceptee',function(h){return mb(h,'toLowerCase() === String(st.email).toLowerCase()','false');}],
 ['texte ES retire',function(h){return mb(h,'Cambiar la dirección de correo','Cambiar');}],
 ['suppression retiree',function(h){return mb(h,"_sb.rpc('supprimer_mon_compte')","_sb.rpc('autre')");}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('compte_email_regression : verifications OK, '+MUT.length+' mutations detectees');
