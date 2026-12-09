// Thermosys - Tests de l'etiquette de maturite par module (niveaux A / B / C, affichage a l'ecran et dans l'Aide)
// Usage (depuis le dossier files) :  node tests\maturite_regression.js     (ou : node tests\maturite_regression.js chemin\index.html)
// Codes de sortie : 0 = tout est bon ; 1 = au moins une verification echoue ; 2 = fichier ou module illisible.
//
// CE QUE CE TEST VERIFIE (et ce qu'il ne verifie pas) :
//  - Les niveaux sont FIGES ici : A = resultats principaux compares a une source independante (ecarts mesures), B = comparaison partielle, C = indicatif.
//    Un niveau ne doit monter que si de nouvelles comparaisons ont ete faites ; changer un niveau oblige donc a modifier ce test, volontairement.
//    Le test ne juge pas la justesse d'un niveau : c'est un jugement, consigne dans le livret de validation et le README.
//  - Chaque module du bloc « Validation et references » de l'Aide a un niveau, une etiquette dans les 3 langues et un lien (id val46-<module>).
//  - Les pages de modules recoivent l'etiquette (simulation minimale du navigateur : pas de vrai affichage ; verifie a part dans un navigateur de test).
//  - Mutations volontaires : chacune doit faire echouer au moins une verification.
'use strict';
const fs = require('fs'), path = require('path');
const htmlFile = process.argv[2] || path.join('dist', 'index.html');
let html; try { html = fs.readFileSync(htmlFile, 'utf8').replace(/\r\n/g, '\n'); } catch (e) { console.error('Fichier illisible : ' + htmlFile); process.exit(2); }
function grab(id) { const o = '<script id="' + id + '">', a = html.indexOf(o); if (a < 0) return null; const b = html.indexOf('</script>', a); return html.slice(a + o.length, b); }
const MAT = grab('maturity-module'), VAL = grab('validation-46-module');
if (!MAT || !VAL) { console.error('Module maturite ou validation introuvable'); process.exit(2); }

const EXPECT = { hourly: 'A', psychro: 'A', refrigpipe: 'A', network: 'A', mesh: 'A', gaines_ef: 'A', vannesfiches: 'A', servo: 'A', cycle: 'A',
  airtreat: 'B', coldroom: 'B', vase: 'B', electricity: 'B', heating: 'B', gaines: 'B', isolation: 'B', vannes: 'B', re2020: 'B', acoustic: 'B',
  chargepro: 'C', scop: 'C', tewi: 'C' };
const PAGES = { 'pg-hourly': 'A', 'pg-coldroom': 'B', 'pg-airtreat': 'B', 'pg-chargepro': 'C', 'pg-psy': 'A', 'pg-heat': 'B', 'pg-elec': 'B', 'pg-cycle': 'A', 'pg-scop': 'C', 'pg-rt2025': 'B', 'pg-vannes': 'B', 'pg-hydraulique': '*' };

function El(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.parentNode = null; this.innerHTML = ''; this.style = {}; this.listeners = {}; }
El.prototype.setAttribute = function (k, v) { this.attrs[k] = v; };
El.prototype.addEventListener = function (e, f) { this.listeners[e] = f; };
El.prototype.insertBefore = function (n, ref) { n.parentNode = this; const i = ref ? this.children.indexOf(ref) : this.children.length; this.children.splice(i < 0 ? 0 : i, 0, n); return n; };
El.prototype.removeChild = function (n) { const i = this.children.indexOf(n); if (i >= 0) this.children.splice(i, 1); n.parentNode = null; return n; };
Object.defineProperty(El.prototype, 'firstChild', { get() { return this.children[0] || null; } });
El.prototype.querySelector = function (s) { return s === '.mat-badge' ? (this.children.filter(c => c.className === 'mat-badge')[0] || null) : null; };

function load(matCode, valCode, lng) {
  const pages = {}; Object.keys(PAGES).forEach(k => { pages[k] = new El('div'); });
  const doc = { getElementById: id => pages[id] || null, createElement: t => new El(t) };
  const win = { lang: lng || 'fr' };
  const run = (code) => new Function('window', 'document', 'setInterval', 'lang', code)(win, doc, () => 0, win.lang);
  try { run(matCode); run(valCode); } catch (e) { return { err: e }; }
  return { win, pages };
}
function suite(matCode, valCode, log) {
  let ok = 0, ko = 0; const chk = (c, m) => { if (c) ok++; else { ko++; if (log) console.log('  ECHEC  ' + m); } };
  ['fr', 'en', 'es'].forEach((lng, li) => {
    const r = load(matCode, valCode, lng); if (r.err) { chk(false, 'chargement (' + lng + ') : ' + r.err.message); return; }
    const M = r.win.__mat, V = r.win.__val46; chk(M && V, 'modules exposes (' + lng + ')'); if (!M || !V) return;
    const out = V.render(li);
    Object.keys(EXPECT).forEach(id => {
      if (li === 0) chk(M.LV[id] === EXPECT[id], 'niveau de ' + id + ' : ' + M.LV[id] + ' au lieu de ' + EXPECT[id]);
      chk(out.indexOf('id="val46-' + id + '"') >= 0, 'lien val46-' + id + ' absent (' + lng + ')');
      chk(M.tag(id, li).indexOf(' ' + EXPECT[id] + ' (') > 0 && M.tag(id, li).indexOf('()') < 0, 'etiquette de ' + id + ' absente ou sans libelle (' + lng + ')');
      chk(out.indexOf(M.tag(id, li)) >= 0, 'etiquette de ' + id + ' absente du bloc Validation de l\'Aide (' + lng + ')');
    });
    chk(V.V.every(m => EXPECT[m.id]), 'un module du bloc Validation n\'a pas de niveau (' + lng + ')');
    chk(Object.keys(EXPECT).length === V.V.length, 'nombre de modules : ' + V.V.length + ' dans le bloc Validation contre ' + Object.keys(EXPECT).length + ' attendus');
    ['A', 'B', 'C'].forEach(L => chk(M.legend(li).indexOf('<b style="color:var(--') >= 0 && out.indexOf('>' + L + '</b>') >= 0, 'legende : niveau ' + L + ' absent (' + lng + ')'));
    chk(M.tag('chargepro', li).length > 10 && M.tag('inexistant', li) === '', 'etiquette d\'un module inconnu doit etre vide');
    M.install();
    Object.keys(PAGES).forEach(pid => {
      const pg = r.pages[pid], b = pg.firstChild;
      chk(b && b.className === 'mat-badge', 'etiquette absente de ' + pid + ' (' + lng + ')');
      if (b) { const want = PAGES[pid]; chk(want === '*' ? b.innerHTML.indexOf('●') >= 0 : b.innerHTML.indexOf('>' + want + '<') >= 0, 'niveau affiche sur ' + pid + ' : attendu ' + want + ' (' + lng + ')'); }
    });
    M.install(); chk(Object.keys(PAGES).every(pid => r.pages[pid].children.length === 1), 'une seule etiquette par page apres reinstallation (' + lng + ')');
  });
  return { ok, ko };
}
const base = suite(MAT, VAL, true);
console.log('Mutations (chacune doit etre detectee)');
const MUT = [
  ['CHARGE PRO passe de C a A', MAT, "chargepro: 'C'", "chargepro: 'A'"],
  ['TEWI passe de C a B', MAT, "tewi: 'C' }", "tewi: 'B' }"],
  ['un module perd son niveau', MAT, "acoustic: 'B',", ""],
  ['etiquette retiree des modules du bloc Validation', VAL, "esc(window.__mat ? window.__mat.tag(m.id, i) : '')", "''"],
  ['lien vers le module retire', VAL, 'id="val46-\' + m.id + \'"', ''],
  ['legende retiree', VAL, "(window.__mat ? window.__mat.legend(i) : '')", "''"],
  ['page CHARGE PRO oubliee', MAT, "'pg-chargepro': 'chargepro', ", ''],
  ['libelle espagnol du niveau C vide', MAT, "'Indicativo'", "''"],
  ['page des reseaux hydrauliques oubliee', MAT, ", 'pg-hydraulique': '*'", '']
];
let mok = 0, mko = 0;
for (const [nm, which, a, b] of MUT) {
  const code = which; if (code.split(a).length !== 2) { console.log('  ECHEC  mutation « ' + nm + ' » : ancre introuvable'); mko++; continue; }
  const m2 = which === MAT ? MAT.replace(a, b) : MAT, v2 = which === VAL ? VAL.replace(a, b) : VAL;
  const q = suite(m2, v2, false); if (q.ko > 0) mok++; else { console.log('  ECHEC  mutation « ' + nm + ' » NON detectee'); mko++; }
}
const ok = base.ok + mok, ko = base.ko + mko;
console.log('\n' + (ko === 0 ? 'TOUT EST BON' : 'ECHEC') + ' : ' + ok + ' verification(s) reussie(s) (dont ' + mok + '/' + MUT.length + ' mutations detectees), ' + ko + ' echec(s).');
process.exit(ko === 0 ? 0 : 1);
