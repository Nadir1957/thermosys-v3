// Regression : profil pays (choix unique en-tete : devise, tarif kWh, reseau electrique TEWI, pays des modules climat).
// Usage : node tests\profil_pays_regression.js [chemin\vers\index.html]
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'dist', 'index.html');
const base = fs.readFileSync(file, 'utf8');
const cnt = (h, s) => h.split(s).length - 1;
function verifs(h) {
  const r = []; const add = (n, ok) => r.push([n, !!ok]);
  const i = h.indexOf('<script id="country-profile">'); const j = i < 0 ? -1 : h.indexOf('</script>', i);
  const s = i < 0 ? '' : h.slice(i, j);
  add('script country-profile present une seule fois', cnt(h, '<script id="country-profile">') === 1 && j > i);
  add('le script est syntaxiquement valide', (() => { try { new Function(s.replace('<script id="country-profile">', '')); return true; } catch (e) { return false; } })());
  add('cle de memorisation thermosys_pays_v1', s.indexOf("var KEY='thermosys_pays_v1'") >= 0);
  add('liste deroulante profilePays dans l\'en-tete (.htools)', s.indexOf("s.id='profilePays'") >= 0 && s.indexOf("querySelector('.htools')") >= 0);
  add('pilote la devise, le SCOP, le cout, les modules climat', ['dvDevise', "setSel('scopCountry'", "setSel('costCountry'", "setSel('cr_country'", "setSel('cp_country'"].every(x => s.indexOf(x) >= 0));
  add('pilote le reseau electrique TEWI (16 pays)', s.indexOf("g=$('tewi_grid')") >= 0 && cnt(s.slice(s.indexOf('var GRID='), s.indexOf('var TZ=')), '/') >= 32);
  add('Algerie par defaut conservee (rien si pays non detecte)', s.indexOf("var cc=saved()||detect();") >= 0 && s.indexOf("if(cc&&has(s,cc))") >= 0);
  add('fuseau horaire Africa/Algiers -> DZ', s.indexOf("'Africa/Algiers':'DZ'") >= 0);
  add('note RE2020 FR / EN / ES', s.indexOf('RE2020 est la réglementation française') >= 0 && s.indexOf('RE2020 is the French building regulation') >= 0 && s.indexOf('RE2020 es la normativa francesa') >= 0);
  add('note RE2020 masquee pour la France', s.indexOf("p.value!=='FR'") >= 0);
  add('aucun onglet n\'est supprime ni masque (45 boutons tab conserves)', cnt(h, '<button class="tab') >= 45 && s.indexOf('display:none') >= 0 && s.indexOf('.tab') < 0);
  add('pas de deduction du pays par la langue du navigateur', s.indexOf('navigator.language') < 0);
  return r;
}
let bad = 0;
for (const [n, ok] of verifs(base)) { console.log((ok ? 'OK   ' : 'ECHEC ') + n); if (!ok) bad++; }
const muts = [
  ['script retire', h => h.replace('<script id="country-profile">', '<script id="x">')],
  ['cle changee', h => h.replace("var KEY='thermosys_pays_v1'", "var KEY='autre'")],
  ['TEWI non pilote', h => h.replace("g=$('tewi_grid')", "g=$('zzz')")],
  ['devise non pilotee', h => h.replace("var dv=$('dvDevise');", "var dv=null;")],
  ['note ES retiree', h => h.replace('RE2020 es la normativa francesa', 'X')],
  ['note visible pour la France', h => h.replace("p.value!=='FR'", "p.value!=='XX'")],
  ['modules climat non pilotes', h => h.replace("setSel('cp_country',cl);", '')],
  ['pays devine par la langue', h => h.replace("function detect(){", "function detect(){ try{ var m=(navigator.language||'').split('-')[1]; if(m) return m.toUpperCase(); }catch(e){}")],
  ['erreur de syntaxe', h => h.replace('function detect(){', 'function detect({')]
];
for (const [n, f] of muts) {
  const m = f(base);
  if (m === base) { console.log('MUTATION INAPPLICABLE : ' + n); bad++; continue; }
  const det = verifs(m).some(x => !x[1]);
  console.log((det ? 'OK   ' : 'ECHEC ') + 'mutation detectee : ' + n); if (!det) bad++;
}
console.log(bad === 0 ? 'TOUT EST OK (' + muts.length + '/' + muts.length + ' mutations detectees)' : 'ECHEC : ' + bad + ' probleme(s)');
process.exit(bad === 0 ? 0 : 1);
