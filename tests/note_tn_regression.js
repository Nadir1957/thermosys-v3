// Thermosys - module ELECTRICITE : la limite « schema TN uniquement » est affichee dans un encadre plus visible (texte inchange, FR/EN/ES).
// Usage : node tests\note_tn_regression.js [dist\index.html]
// Verifie : (1) l'ancien style discret de l'encadre a disparu ; (2) le nouveau style (police 12 px, gras, fond orange, bordure 4 px) est present ; (3) les textes de la limite TN (FR/EN/ES) sont conserves.

// Limite : controle les textes du fichier, pas leur rendu a l'ecran. Mutations : chaque regression reintroduite doit etre detectee.
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
var K={"EXTRA": ["font-size:10.5px;color:var(--ts);margin:6px 0;padding:5px 9px;border-left:2px solid #f5a623"], "NEW": [["font-size:10.5px;color:var(--ts);margin:6px 0;padding:5px 9px;border-left:2px solid #f5a623", "font-size:12px;font-weight:600;color:var(--tp);background:rgba(245,166,35,.14);margin:8px 0;padding:8px 12px;border-left:4px solid #f5a623;border-radius:4px", 1]], "KEEP": ["Limites du module : schéma de liaison à la terre TN uniquement", "Module limits: TN earthing system only", "Límites del módulo: solo esquema de puesta a tierra TN"], "KEEPMIN": [1, 1, 1]};
function n(h,s){return h.split(s).length-1;}
function checks(h){
 var r=[];
 K.EXTRA.forEach(function(s){r.push(['ancien libelle absent : '+s,n(h,s)===0]);});
 K.NEW.forEach(function(e){r.push(['libelle present (>= '+e[2]+') : '+e[1],n(h,e[1])>=e[2]]);});
 K.KEEP.forEach(function(s,i){r.push(['element conserve : '+s,n(h,s)>=K.KEEPMIN[i]]);});
 return r;
}
function fails(h){return checks(h).filter(function(c){return !c[1];}).map(function(c){return c[0];});}
var base=fails(H);
if(base.length){console.log(base.map(function(b){return 'ECHEC : '+b;}).join('\n'));process.exit(1);}
var MUT=[];
K.EXTRA.forEach(function(s){MUT.push(['ancien libelle reintroduit : '+s,function(h){return h+'\n<!-- '+s+' -->';}]);});
K.NEW.forEach(function(e){MUT.push(['libelle remis a l\'ancien : '+e[1],function(h){return h.split(e[1]).join(e[0]);}]);});
K.KEEP.forEach(function(s){MUT.push(['element conserve supprime : '+s,function(h){return h.split(s).join('');}]);});
var surv=[];
MUT.forEach(function(m){var h2=m[1](H);if(h2===null||h2===H||fails(h2).length===0)surv.push(m[0]);});
if(surv.length){console.log(surv.map(function(s){return 'MUTATION NON DETECTEE : '+s;}).join('\n'));process.exit(1);}
console.log('note_tn_regression : '+checks(H).length+' verifications, '+MUT.length+' mutations detectees');
