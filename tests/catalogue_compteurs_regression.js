// Thermosys - coherence des compteurs du catalogue affiches dans l'interface (FR/EN/ES).
// Usage : node tests\catalogue_compteurs_regression.js [dist\index.html]
// Verifie que TOUS les endroits qui annoncent le nombre d'equipements et de constructeurs disent la meme chose,
// et que les formulations « plus de N » ne depassent pas ce nombre.
// (12/12, 2e version) les formulations « plus de 75 » ont ete remplacees par le nombre exact (78) : le test exige 9 phrases a nombre exact.
// Limite : les valeurs de reference (78 equipements, 37 constructeurs) ont ete comptees le 12/12/2026 en executant l'application
// (tableau PRODS : 78 fiches, 37 marques) ; ce test ne recompte pas le catalogue lui-meme : si le catalogue change, mettre a jour REF ici.
// Mutations volontaires : chacune doit faire echouer au moins une verification. Pas une certification.
var fs=require('fs'),path=require('path');
var REF={equip:78,mfr:37};
var file=process.argv[2]||path.join(process.cwd(),'dist','index.html');
var raw=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');
var SP='(?:\\s|&nbsp;)+';
var RX_EQ=new RegExp('(\\d+)'+SP+'(?:HVAC'+SP+')?(?:[ÉE]QUIPEMENTS|[ée]quipements|&eacute;quipements|equipment items|equipment(?=\\W)|equipos|PRODUCTS|products|PRODUCTOS|productos|produits)','gi');
var RX_MF=new RegExp('(\\d+)'+SP+'(?:constructeurs|manufacturers|fabricantes|fabricants)','gi');
var RX_MORE=new RegExp('(?:plus de|over|más de|more than)'+SP+'(\\d+)'+SP+'(?:[ée]quipements|units|equipos|unités)','gi');
var RX_PH=new RegExp('(\\d+)'+SP+'(?:units|[\u00e9e]quipements|equipos)(?='+SP+'(?:covering|couvrant|de las principales|que cubren|available|disponibles))','gi');
function norm(t){return t.replace(/\\x20/g,' ');}
function collect(t){
  t=norm(t);var eq=[],mf=[],more=[],m;
  RX_EQ.lastIndex=0;while((m=RX_EQ.exec(t)))eq.push({n:+m[1],ctx:t.slice(Math.max(0,m.index-30),m.index+m[0].length+10).replace(/\n/g,' ')});
  RX_MF.lastIndex=0;while((m=RX_MF.exec(t)))mf.push({n:+m[1],ctx:t.slice(Math.max(0,m.index-30),m.index+m[0].length+10).replace(/\n/g,' ')});
  RX_PH.lastIndex=0;while((m=RX_PH.exec(t)))eq.push({n:+m[1],ctx:t.slice(Math.max(0,m.index-30),m.index+m[0].length+10).replace(/\n/g,' ')});
  RX_MORE.lastIndex=0;while((m=RX_MORE.exec(t)))more.push({n:+m[1],ctx:t.slice(Math.max(0,m.index-30),m.index+m[0].length+10).replace(/\n/g,' ')});
  return {eq:eq,mf:mf,more:more};
}
// Les nombres < 60 (ex. « 22 units » = unites interieures d'une fiche produit) sont ignores : sans rapport avec le catalogue.
function relevant(list){return list.filter(function(x){return x.n>=60;});}
function suite(t,verbose){
  var c=collect(t),ok=0,ko=0;
  function chk(nom,cond,detail){if(cond)ok++;else{ko++;if(verbose)console.log('  ECHEC  '+nom+(detail?' : '+detail:''));}}
  var eq=relevant(c.eq).filter(function(x){return !/over|plus de|más de|more than/i.test(x.ctx.slice(0,40));});
  var mf=c.mf.filter(function(x){return x.n>=30;});
  chk('au moins 12 annonces du nombre d\'equipements trouvees',eq.length>=12,eq.length+' trouvees');
  chk('au moins 10 annonces du nombre de constructeurs trouvees',mf.length>=10,mf.length+' trouvees');
  eq.forEach(function(x){chk('equipements = '+REF.equip,x.n===REF.equip,'« '+x.ctx+' » dit '+x.n);});
  mf.forEach(function(x){chk('constructeurs = '+REF.mfr,x.n===REF.mfr,'« '+x.ctx+' » dit '+x.n);});
  c.more.forEach(function(x){chk('« plus de N » <= '+REF.equip,x.n<=REF.equip,'« '+x.ctx+' » dit plus de '+x.n);});
  var ph=[];var mm;RX_PH.lastIndex=0;var tn=norm(t);while((mm=RX_PH.exec(tn)))ph.push(+mm[1]);
  chk('7 phrases du catalogue avec le nombre exact (accueil FR/EN/ES x2 dictionnaires, voix FR/EN/ES)',ph.length===9,ph.length+' trouvees');
  chk('titre FR du catalogue annonce '+REF.mfr+' constructeurs et '+REF.equip+' equipements',/37 CONSTRUCTEURS — 78 [ÉE]QUIPEMENTS/.test(norm(t)),'');
  chk('titre EN du catalogue annonce '+REF.mfr+' manufacturers et '+REF.equip+' products',/37 MANUFACTURERS — 78 PRODUCTS/.test(norm(t)),'');
  chk('titre ES du catalogue annonce '+REF.mfr+' fabricantes et '+REF.equip+' productos',/37 FABRICANTES — 78 PRODUCTOS/.test(norm(t)),'');
  return {ok:ok,ko:ko};
}
var r0=suite(raw,true);
console.log('Etat actuel : '+r0.ok+' verification(s) reussie(s), '+r0.ko+' echec(s).');
console.log('Mutations (chacune doit etre detectee)');
var MUT=[
 ['titre du catalogue FR remis a 80',function(t){return t.replace('37 CONSTRUCTEURS — 80 ','38 CONSTRUCTEURS — 80 ').replace(/37 CONSTRUCTEURS — 78 /,'38 CONSTRUCTEURS — 80 ');}],
 ['accueil FR : 78 equipements remplace par 80',function(t){return t.replace(/Affiche les statistiques clés : 78 /,'Affiche les statistiques clés : 80 ');}],
 ['accueil EN : 37 manufacturers remplace par 38',function(t){return t.replace(/Displays key statistics: 78 equipment items, 37 manufacturers/,'Displays key statistics: 78 equipment items, 38 manufacturers');}],
 ['pied de page ES : 78 productos remplace par 80',function(t){return t.replace(/37 fabricantes · 78 productos/,'37 fabricantes · 80 productos');}],
 ['texte vocal EN : 78 units available remis a 80',function(t){return t.replace('Catalogue. 78 units available','Catalogue. 80 units available').replace('catalogue. 78 units available','catalogue. 80 units available');}],
 ['accueil EN : database of 78 units remis a 80',function(t){return t.replace('database of 78 units','database of 80 units');}],
 ['accueil FR : base de donnees de 78 equipements remis a 75',function(t){return t.replace('base de donn\u00e9es de 78 \u00e9quipements','base de donn\u00e9es de 75 \u00e9quipements');}],
 ['texte vocal FR : 78 equipements disponibles remis a plus de 75',function(t){return t.replace('Module catalogue HVAC. 78 \u00e9quipements disponibles','Module catalogue HVAC. 75 \u00e9quipements disponibles');}],
 ['titre ES remis a 38 fabricantes',function(t){return t.replace('37 FABRICANTES','38 FABRICANTES');}],
 ['message d\'initialisation : 55 vannes ignore, 78 remplace par 79',function(t){return t.replace('initialisé — 78 équipements','initialisé — 79 équipements');}]
];
var det=0,tot=0;
MUT.forEach(function(m){tot++;var H=m[1](raw);if(H===raw){console.log('  MUTATION SANS EFFET : '+m[0]);return;}var q=suite(H,false);var d=q.ko>0;if(d)det++;console.log('  '+(d?'detectee   ':'NON DETECTEE')+' : '+m[0]);});
var bad=r0.ko>0||det<tot;
console.log(bad?'ECHEC : '+r0.ok+' verification(s) reussie(s), '+r0.ko+' echec(s), '+(tot-det)+' mutation(s) non detectee(s).':'TOUT EST BON : '+r0.ok+' verification(s) reussie(s) (dont '+det+'/'+tot+' mutations detectees), 0 echec(s).');
process.exit(bad?1:0);
