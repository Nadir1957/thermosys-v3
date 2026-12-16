// Thermosys - correctifs de langue (16/12/2026, v3 : bouton FR/EN/ES de la barre) : liste des pays du bilan TEWI dans la langue de l'interface (FR/EN/ES), selection du pays du profil independante de la langue, « Débit total » accentue, balise « Vase » traduite.
// Usage : node tests\langue_correctifs_regression.js [dist\index.html]
'use strict';
var fs=require('fs'),path=require('path');
var f=process.argv[2]||path.join(__dirname,'..','dist','index.html');
var H=fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
function cnt(h,x){return h.split(x).length-1;}
function fails(h){var r=[];
 var i=h.indexOf('var GRID=[['),j=i<0?-1:h.indexOf('];',i);
 if(i<0||j<0)return ['liste GRID introuvable'];
 var g=[],re=/\["([\d.]+|custom)","([^"]+)"\]/g,m,seg=h.slice(i,j+2);
 while((m=re.exec(seg)))g.push(m);
 if(g.length!==73)r.push('GRID : '+g.length+' entrees au lieu de 73');
 if(cnt(h,'cycle de vie / lifecycle')!==0)r.push('ancien libelle bilingue restant');
 if(cnt(seg,' — lifecycle)')!==22)r.push('libelles Ember : '+cnt(seg,' — lifecycle)')+' au lieu de 22');
 var k=h.indexOf('var FRN={'),k2=h.indexOf('};',k),frn={};
 try{frn=JSON.parse(h.slice(k+8,k2+1));}catch(e){r.push('table FRN illisible');}
 g.forEach(function(x){if(x[1]==='custom')return;var q=/^(.*?) \(/.exec(x[2]);if(!q){r.push('libelle GRID illisible : '+x[2]);return;}var nm=q[1];
  if(!frn[nm])r.push('FRN sans '+nm);
  if(cnt(h,'"'+nm+'": "')<1)r.push('dictionnaire ES sans '+nm);});
 if(cnt(h,'o.setAttribute("data-en",c[1]);o.textContent=gridLabel(c,lg);')!==1)r.push('options sans data-en');
 if(cnt(h,"re.test(g.options[i].getAttribute('data-en')||g.options[i].text)")!==1)r.push('selection pays du profil');
 if(cnt(h,'window.I18N3.set=function(){var r=os.apply(this,arguments);setTimeout(updateGrid,400)')!==1)r.push('crochet changement de langue');
 if(cnt(h,'id="t_hyd_qsep">Débit total (m³/h) :')!==1||cnt(h,'id="t_hyd_qcol">Débit total (m³/h) :')!==1)r.push('Debit total accentue');
 if(cnt(h,'id="t_hyd_qsep">Debit total')+cnt(h,'id="t_hyd_qcol">Debit total')!==0)r.push('Debit total sans accent restant');
 if(cnt(h,'["Soupapes","Valves"],["Vase","Expansion vessel"],')!==1)r.push('paire EN de la balise Vase');
 if(cnt(h,'"Vase": "Vaso", "Expansion vessel": "Vaso de expansión",')!==1)r.push('paire ES de la balise Vase');
 if(cnt(h,'function gridLang(){try{if(window.I18N3&&typeof window.I18N3.ov==="function"&&window.I18N3.ov())return "es";}catch(e){}return window.lang==="en"?"en":"fr";}')!==1)r.push('langue courante (bouton FR/EN et ES)');
 if(cnt(h,'document.documentElement.lang||"fr"')!==0)r.push('langue lue sur l attribut html (le bouton FR/EN ne le change pas)');
 if(cnt(h,'lb.__tewiObs=true;new MutationObserver(function(){setTimeout(updateGrid,300)')!==1)r.push('observateur du bouton de langue (clic)');
 if(cnt(h,'document.documentElement.__tewiObs=true;new MutationObserver')!==1)r.push('observateur de l attribut lang');
 return r;}
var b=fails(H);if(b.length){console.log(b.map(function(x){return 'ECHEC : '+x;}).join('\n'));process.exit(1);}
var MUT=[
 ['ancien libelle bilingue',function(h){return h.replace('Morocco (0.596, Ember 2025 — lifecycle)','Morocco (0.596, Ember 2025 — cycle de vie / lifecycle)');}],
 ['pays retire de FRN',function(h){return h.replace('"Peru":"Pérou"','"Perux":"Pérou"');}],
 ['Maroc retire de FRN',function(h){return h.replace('"Morocco":"Maroc"','"Moroccx":"Maroc"');}],
 ['data-en supprime',function(h){return h.replace('o.setAttribute("data-en",c[1]);','');}],
 ['selection profil sur le texte affiche',function(h){return h.replace("re.test(g.options[i].getAttribute('data-en')||g.options[i].text)","re.test(g.options[i].text)");}],
 ['crochet de langue retire',function(h){return h.replace('window.I18N3.set=function(){var r=os.apply(this,arguments);setTimeout(updateGrid,400)','window.I18N3.set=function(){var r=os.apply(this,arguments);setTimeout(function(){},400)');}],
 ['Debit sans accent',function(h){return h.replace('id="t_hyd_qsep">Débit total','id="t_hyd_qsep">Debit total');}],
 ['paire Vase EN retiree',function(h){return h.replace('["Vase","Expansion vessel"],','');}],
 ['paire Vase ES retiree',function(h){return h.replace(' "Expansion vessel": "Vaso de expansión",','');}],
 ['langue lue sur l attribut html',function(h){return h.replace('function gridLang(){try{if(window.I18N3&&typeof window.I18N3.ov==="function"&&window.I18N3.ov())return "es";}catch(e){}return window.lang==="en"?"en":"fr";}','function gridLang(){var l=(document.documentElement.lang||"fr").slice(0,2);return (l==="en"||l==="es")?l:"fr";}');}],
 ['observateur du bouton de langue retire',function(h){return h.replace('lb.__tewiObs=true;new MutationObserver(function(){setTimeout(updateGrid,300)','lb.__tewiObs=true;new MutationObserver(function(){setTimeout(function(){},300)');}],
 ['observateur lang retire',function(h){return h.replace('document.documentElement.__tewiObs=true;new MutationObserver','document.documentElement.__tewiX=true;new MutationObserver');}],
 ['entree GRID supprimee',function(h){return h.replace('["0.221","Peru (0.221)"],','');}]
];
var s=[];MUT.forEach(function(m){var h2=m[1](H);if(h2===H||fails(h2).length===0)s.push(m[0]);});
if(s.length){console.log('MUTATION NON DETECTEE : '+s.join(', '));process.exit(1);}
console.log('langue_correctifs_regression : verifications OK, '+MUT.length+' mutations detectees');
