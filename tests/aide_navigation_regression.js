// Regression : onglet AIDE - panneau Navigation, pays et compte (FR / EN / ES).
// Usage : node tests\aide_navigation_regression.js [chemin\vers\index.html]
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'dist', 'index.html');
const base = fs.readFileSync(file, 'utf8');
const cnt = (h, s) => h.split(s).length - 1;
function verifs(h) {
  const r = []; const add = (n, ok) => r.push([n, !!ok]);
  const i = h.indexOf('<script id="aide-nav-pays">'); const j = i < 0 ? -1 : h.indexOf('</script>', i);
  const s = i < 0 ? '' : h.slice(i, j).replace(/\r/g, '');
  add('script aide-nav-pays present une seule fois', cnt(h, '<script id="aide-nav-pays">') === 1 && j > i);
  add('le script est syntaxiquement valide', (() => { try { new Function(s.replace('<script id="aide-nav-pays">', '')); return true; } catch (e) { return false; } })());
  add('3 langues (fr, en, es)', s.indexOf('var T={\nfr:{') >= 0 && s.indexOf('\nen:{') >= 0 && s.indexOf('\nes:{') >= 0);
  add('4 poles decrits dans chaque langue', cnt(s, 'THERMIQUE & AIR') === 1 && cnt(s, 'THERMAL & AIR') === 1 && cnt(s, 'TÉRMICA Y AIRE') === 1 && cnt(s, 'GESTION & NORMES') === 1 && cnt(s, 'MANAGEMENT & STANDARDS') === 1 && cnt(s, 'GESTIÓN Y NORMAS') === 1);
  add('mot de passe 8 caracteres dans chaque langue', cnt(s, '8 caractères ou plus') === 1 && cnt(s, '8 characters or more') === 1 && cnt(s, '8 caracteres o más') === 1);
  add('e-mail de confirmation no-reply@thermosys.app dans chaque langue', cnt(s, 'no-reply@thermosys.app') === 3);
  add('profil pays decrit (fuseau horaire, Algerie)', s.indexOf('fuseau horaire') >= 0 && s.indexOf('time zone') >= 0 && s.indexOf('zona horaria') >= 0);
  add('texte insere avec textContent (jamais innerHTML de texte)', s.indexOf('textContent') >= 0 && s.indexOf('innerHTML=h') >= 0 && s.indexOf('innerHTML=t') < 0);
  add('panneau insere dans pg-aide apres le premier panneau', s.indexOf("getElementById('pg-aide')") >= 0 && s.indexOf('first.nextSibling') >= 0);
  add('suit la langue de l\'application (authLang)', s.indexOf('window.authLang') >= 0 && s.indexOf("getAttribute('data-l')") >= 0);
  add('la page AIDE existante est conservee', h.indexOf('id="pg-aide"') >= 0 && h.indexOf('Modules — Mode d\'emploi') >= 0);
  return r;
}
let bad = 0;
for (const [n, ok] of verifs(base)) { console.log((ok ? 'OK   ' : 'ECHEC ') + n); if (!ok) bad++; }
const M = '<script id="aide-nav-pays">';
const inS = (x, y) => h => { const i = h.indexOf(M); const j = h.indexOf('</script>', i); return h.slice(0, i) + h.slice(i, j).replace(x, y) + h.slice(j); };
const muts = [
  ['script retire', h => h.replace(M, '<script id="x">')],
  ['mot de passe 6 (EN)', inS('8 characters or more', '6 characters or more')],
  ['mot de passe 6 (ES)', inS('8 caracteres o más', '6 caracteres o más')],
  ['pole ES retire', inS('GESTI\u00d3N Y NORMAS', 'X')],
  ['langue ES retiree', inS('\nes:{', '\nxx:{')],
  ['e-mail retire (FR)', inS('no-reply@thermosys.app', 'X')],
  ['insertion hors de la page AIDE', inS("getElementById('pg-aide')", "getElementById('pg-zzz')")],
  ['injection HTML de texte', inS('innerHTML=h', 'innerHTML=t.ttl')],
  ['erreur de syntaxe', inS('function lg(){', 'function lg({')]
];
for (const [n, f] of muts) {
  const m = f(base);
  if (m === base) { console.log('MUTATION INAPPLICABLE : ' + n); bad++; continue; }
  const det = verifs(m).some(x => !x[1]);
  console.log((det ? 'OK   ' : 'ECHEC ') + 'mutation detectee : ' + n); if (!det) bad++;
}
console.log(bad === 0 ? 'TOUT EST OK (' + muts.length + '/' + muts.length + ' mutations detectees)' : 'ECHEC : ' + bad + ' probleme(s)');
process.exit(bad === 0 ? 0 : 1);
