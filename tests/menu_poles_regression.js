// Regression : navigation en 4 poles (menu deroulant ordinateur, barre du bas telephone). Aucun module supprime.
// Usage : node tests\menu_poles_regression.js [chemin\vers\index.html]
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'dist', 'index.html');
const base = fs.readFileSync(file, 'utf8');
const cnt = (h, s) => h.split(s).length - 1;
const KEYS = ['charge','chargepro','psy','heat','airtreat','cycle','coldroom','scop','desenfumage','fluides','hydraulique','vannes','convert','codes','maint','ocr','consignation','elec','mecha','catalogue','devis','historique','proj','validation','hourly','normes','rt2025'];
function verifs(h) {
  const r = []; const add = (n, ok) => r.push([n, !!ok]);
  const i = h.indexOf('<script id="nav-poles">'); const j = i < 0 ? -1 : h.indexOf('</script>', i);
  const s = i < 0 ? '' : h.slice(i, j);
  add('script nav-poles present une seule fois', cnt(h, '<script id="nav-poles">') === 1 && j > i);
  add('le script est syntaxiquement valide', (() => { try { new Function(s.replace('<script id="nav-poles">', '')); return true; } catch (e) { return false; } })());
  add('4 poles (thermique, reseaux, terrain, gestion)', ["k:'thermique'", "k:'reseaux'", "k:'terrain'", "k:'gestion'"].every(x => s.indexOf(x) >= 0));
  const m = s.slice(s.indexOf('var POLES='), s.indexOf('var DIRECT='));
  add('les 27 modules sont classes dans un pole', KEYS.every(k => m.indexOf("'" + k + "'") >= 0));
  add('Accueil, Aide, Contact restent en acces direct', s.indexOf("var DIRECT=['home','aide','contact']") >= 0);
  add('noms des poles en FR / EN / ES', ["THERMIQUE & AIR", "THERMAL & AIR", "TÉRMICA Y AIRE", "RÉSEAUX & FLUIDES", "NETWORKS & FLUIDS", "REDES Y FLUIDOS", "DIAGNOSTIC & TERRAIN", "DIAGNOSTICS & FIELD", "DIAGNÓSTICO Y CAMPO", "GESTION & NORMES", "MANAGEMENT & STANDARDS", "GESTIÓN Y NORMAS"].every(x => m.indexOf(x) >= 0));
  add('les boutons d\'origine sont cliques par programme (o.b.click)', s.indexOf('o.b.click()') >= 0 && s.indexOf('o.click()') >= 0);
  add('boutons d\'origine masques par la classe pm-o, jamais supprimes', s.indexOf('.minner>.mn.pm-o{display:none}') >= 0 && s.indexOf('.remove(') < 0 && s.indexOf('removeChild') < 0);
  add('barre du bas telephone (max-width:700px)', s.indexOf('@media(max-width:700px)') >= 0 && s.indexOf("nav.id='pmBottom'") >= 0);
  add('fermeture par Echap, clic exterieur, redimensionnement', s.indexOf("ev.key==='Escape'") >= 0 && s.indexOf("addEventListener('resize',closeP)") >= 0 && s.indexOf('pan.contains(ev.target)') >= 0);
  add('accessibilite : aria-haspopup, aria-expanded, role=menu', s.indexOf('aria-haspopup') >= 0 && s.indexOf('aria-expanded') >= 0 && s.indexOf("'role','menu'") >= 0);
  add('masque a l\'impression', s.indexOf('@media print{#pmBottom,#pmPanel,#pmBack{display:none!important}}') >= 0);
  add('les 21 boutons de menu d\'origine sont toujours dans la page', cnt(h, '<button class="mn') >= 21 && ['home','catalogue','devis','historique','fluides','scop','ocr','convert','consignation','rt2025','vannes','hydraulique','normes','codes','charge','maint','desenfumage','aide','contact'].every(k => h.indexOf('id="mn-' + k + '"') >= 0));
  return r;
}
let bad = 0;
for (const [n, ok] of verifs(base)) { console.log((ok ? 'OK   ' : 'ECHEC ') + n); if (!ok) bad++; }
const muts = [
  ['script retire', h => h.replace('<script id="nav-poles">', '<script id="x">')],
  ['module retire d\'un pole (vannes)', h => h.replace("'hydraulique','vannes','convert'", "'hydraulique','convert'")],
  ['module retire d\'un pole (rt2025)', h => h.replace("'normes','rt2025'", "'normes'")],
  ['Echap retire', h => h.replace("ev.key==='Escape'", "ev.key==='Zzz'")],
  ['pole ES modifie', h => h.replace('REDES Y FLUIDOS', 'X')],
  ['bouton d\'origine non clique', h => h.replace('o.b.click()', 'void 0')],
  ['barre du bas retiree', h => h.replace('@media(max-width:700px)', '@media(max-width:0px)')],
  ['masquage d\'origine retire', h => h.replace('.minner>.mn.pm-o{display:none}', '')],
  ['bouton supprime de la page', h => h.replace('id="mn-ocr"', 'id="mn-zzz"')],
  ['erreur de syntaxe', h => h.replace('function sweep(){', 'function sweep({')]
];
for (const [n, f] of muts) {
  const m = f(base);
  if (m === base) { console.log('MUTATION INAPPLICABLE : ' + n); bad++; continue; }
  const det = verifs(m).some(x => !x[1]);
  console.log((det ? 'OK   ' : 'ECHEC ') + 'mutation detectee : ' + n); if (!det) bad++;
}
console.log(bad === 0 ? 'TOUT EST OK (' + muts.length + '/' + muts.length + ' mutations detectees)' : 'ECHEC : ' + bad + ' probleme(s)');
process.exit(bad === 0 ? 0 : 1);
