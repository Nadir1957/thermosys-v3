// Thermosys - etiquettes datees : plus de « 2024-2025 » ni de « F-Gas 2025 » dans les libelles generaux (FR/EN/ES).
// Usage : node tests\etiquettes_datees_regression.js [dist\index.html]
// Verifie : (1) plus aucune etiquette « 2024-2025 » (titres, onglets, catalogue, base de donnees des refrigerants) ; (2) plus de « F-Gas 2025 » ni « F-Gas 2025+ » dans les libelles (onglet, puces, descriptions, phase-out), le reglement etant cite par son numero (UE 2024/573) ;
// (3) les nouveaux libelles sont presents, y compris cote dictionnaires ; (4) garde-fou : l'element de checklist « Fluide frigorigene certifie F-Gas 2025 (GWP <= 750) » est volontairement conserve (jalon reglementaire a verifier avant modification).
// Limite : controle les textes du fichier, pas leur exactitude reglementaire. Mutations : chaque regression reintroduite doit etre detectee.
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
var K={"EXTRA": ["2024-2025", "F-Gas 2025+", "Réglementation F-Gas 2025", "F-Gas 2025 regulation", "Reglamento F-Gas 2025", "F-Gas 2025 regulations", ">F-Gas 2025</"], "NEW": [["F-Gas 2025+", "F-Gas", 5], ["Réglementation F-Gas 2025 :", "Réglementation F-Gas :", 1], ["F-Gas 2025 regulation: quotas", "F-Gas regulation: quotas", 2], ["Reglamento F-Gas 2025: cuotas", "Reglamento F-Gas: cuotas", 1], ["F-Gas 2025 regulations and Total", "F-Gas regulations and Total", 1], ["class=\"fnb\">F-Gas 2025</span>", "class=\"fnb\">F-Gas</span>", 1], ["id=\"t_fl_tab2\">F-Gas 2025</button>", "id=\"t_fl_tab2\">F-Gas</button>", 1]], "KEEP": ["certifié F-Gas 2025 (GWP ≤ 750)", "F-Gas 2025 certified refrigerant (GWP ≤ 750)"], "KEEPMIN": [3, 3]};
function n(h,s){return h.split(s).length-1;}
function checks(h){
 var r=[];
 K.EXTRA.forEach(function(s){r.push(['etiquette retiree absente : '+s,n(h,s)===0]);});
 K.NEW.forEach(function(e){r.push(['libelle present (>= '+e[2]+') : '+e[1],n(h,e[1])>=e[2]]);});
 K.KEEP.forEach(function(s,i){r.push(['element conserve : '+s,n(h,s)>=K.KEEPMIN[i]]);});
 return r;
}
function fails(h){return checks(h).filter(function(c){return !c[1];}).map(function(c){return c[0];});}
var base=fails(H);
if(base.length){console.log(base.map(function(b){return 'ECHEC : '+b;}).join('\n'));process.exit(1);}
var MUT=[];
K.EXTRA.forEach(function(s){MUT.push(['etiquette reintroduite : '+s,function(h){return h+'\n<!-- '+s+' -->';}]);});
MUT.push(['etiquette JS « \\x202024-2025 » reintroduite',function(h){return h+'\n/* Multi-marques\\x202024-2025 */';}]);
K.NEW.forEach(function(e){MUT.push(['libelle remis a l\'ancien : '+e[1],function(h){return h.split(e[1]).join(e[0]);}]);});
K.KEEP.forEach(function(s){MUT.push(['element conserve supprime : '+s,function(h){return h.split(s).join('');}]);});
var surv=[];
MUT.forEach(function(m){var h2=m[1](H);if(h2===null||h2===H||fails(h2).length===0)surv.push(m[0]);});
if(surv.length){console.log(surv.map(function(s){return 'MUTATION NON DETECTEE : '+s;}).join('\n'));process.exit(1);}
console.log('etiquettes_datees_regression : '+checks(H).length+' verifications, '+MUT.length+' mutations detectees');
