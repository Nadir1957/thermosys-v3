// Thermosys - test de la note "un mode = une reglementation" du module Desenfumage
// Usage (depuis le dossier files) :  node tests\desenfumage_reglementations_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const OPEN = '<script id="dsf-scope-note">';
function el(id) { return { id, children: [], parentNode: null, style: {}, textContent: '',
  get previousSibling() { const c = this.parentNode ? this.parentNode.children : []; return c[c.indexOf(this) - 1] || null; },
  get nextSibling() { const c = this.parentNode ? this.parentNode.children : []; return c[c.indexOf(this) + 1] || null; },
  insertBefore(n, ref) { if (n.parentNode) n.parentNode.children.splice(n.parentNode.children.indexOf(n), 1); const i = ref ? this.children.indexOf(ref) : this.children.length; this.children.splice(i < 0 ? this.children.length : i, 0, n); n.parentNode = this; } }; }
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const a = h.indexOf(OPEN); ok(a > 0 && h.indexOf(OPEN, a + 5) < 0, 'script present une seule fois');
  ok(a > 0 && a < h.indexOf('<script id="country-profile">'), 'script place avant country-profile');
  const s = a < 0 ? '' : h.slice(a, h.indexOf('</script>', a)).replace(/^<script[^>]*>/, '');
  try { new Function(s); } catch (e) { ok(false, 'syntaxe invalide'); }
  let lang = 'fr', tickFn = null; const parent = el('parent'), d = el('dsfModeDesc'), after = el('suite');
  [d, after].forEach(n => { n.parentNode = parent; parent.children.push(n); });
  const doc = { getElementById: id => id === 'dsfModeDesc' ? d : (parent.children.find(c => c.id === id) || null), createElement: () => el('') };
  const win = { authLang: () => lang };
  try { new Function('window', 'document', 'setInterval', s)(win, doc, fn => { tickFn = fn; return 1; }); } catch (e) { ok(false, 'execution : ' + e.message); }
  const txt = win.__dsfscopeText; ok(typeof txt === 'function', 'texte expose');
  if (typeof txt === 'function') {
    ok(/IT 246/.test(txt(0)) && /EN 12101/.test(txt(0)) && /NFPA 92/.test(txt(0)) && /Protection civile/.test(txt(0)), 'references citees et Protection civile (FR)');
    ok(!/C3-41/.test(txt(0) + txt(1) + txt(2)), 'aucune reference DTR C3-41 non verifiee dans la note');
    ok(/Mode 1 = France \(IT 246\) ; Mode 2/.test(txt(0)) && /Mode 1 = France \(IT 246\); Mode 2/.test(txt(1)) && /Modo 1 = Francia \(IT 246\); Modo 2/.test(txt(2)), 'mode 1 = France seule FR/EN/ES');
    ok(/Algérie : aucun texte algérien de désenfumage n’a pu être confirmé/.test(txt(0)) && /Algeria: Thermosys could not confirm any Algerian smoke-extraction text/.test(txt(1)) && /Argelia: Thermosys no ha podido confirmar ningún texto argelino/.test(txt(2)), 'avertissement Algerie FR/EN/ES');
    ok(/Mode 2 = Europe \(EN 12101\)/.test(txt(0)) && /Mode 2 = Europe \(EN 12101\)/.test(txt(1)) && /Modo 2 = Europa \(EN 12101\)/.test(txt(2)), 'mode 2 = Europe FR/EN/ES');
    ok(/Mode 3 = États-Unis \(NFPA 92\)/.test(txt(0)) && /Mode 3 = United States \(NFPA 92\)/.test(txt(1)) && /Modo 3 = Estados Unidos \(NFPA 92\)/.test(txt(2)), 'mode 3 = Etats-Unis FR/EN/ES');
    ok(/ne se cumulent pas/.test(txt(0)) && /not cumulative/.test(txt(1)) && /no son acumulativos/.test(txt(2)), 'modes non cumulatifs FR/EN/ES');
    ok(/prévaut/.test(txt(0)) && /prevails/.test(txt(1)) && /prevalece/.test(txt(2)), 'reglementation locale prevaut FR/EN/ES');
  }
  if (tickFn) {
    const n = () => parent.children.find(c => c.id === 'dsfscope');
    ok(!!n(), 'note inseree'); ok(n() && parent.children.indexOf(n()) === 1, 'note placee juste apres la description du mode');
    ok(n() && /Chaque mode/.test(n().textContent), 'texte francais');
    lang = 'es'; tickFn(); ok(/Cada modo/.test(n().textContent), 'langue : espagnol');
    lang = 'en'; tickFn(); ok(/Each mode/.test(n().textContent), 'langue : anglais');
    tickFn(); ok(parent.children.filter(c => c.id === 'dsfscope').length === 1, 'pas de doublon');
  } else ok(false, 'timer non demarre');
  ok(!/\.value\s*=/.test(s) && !/dispatchEvent/.test(s) && !/dsfSwitchMode/.test(s), 'aucun champ ni calcul modifie');
  /* la page contient bien les trois modes cites */
  ok(/Mode 1 — IT 246 \(France\)/.test(h) && /Mode 2 — EN 12101/.test(h) && /Mode 3 — NFPA 92/.test(h), 'les trois boutons de mode existent dans la page');
  ok(h.indexOf('C3-41') < 0, 'la page ne contient plus aucune reference DTR C3-41 (non verifiee)');
  ok(/Algérie — à confirmer/.test(h) && /Aucun texte algérien de désenfumage n’a pu être confirmé/.test(h), 'carte Algerie : a confirmer');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const a = html0.indexOf(OPEN), b = html0.indexOf('</script>', a), seg = html0.slice(a, b);
const MUT = [
  ['reference non verifiee reintroduite (FR)', 'Mode 1 = France (IT 246) ; Mode 2', 'Mode 1 = France (IT 246) et Algérie (DTR C3-41) ; Mode 2'],
  ['avertissement Algerie retire (FR)', ' Algérie : aucun texte algérien de désenfumage n’a pu être confirmé par Thermosys ; faites valider le projet par la Protection civile et un bureau d’études agréé.', ''],
  ['avertissement Algerie retire (EN)', ' Algeria: Thermosys could not confirm any Algerian smoke-extraction text; have the project validated by the Civil Protection and an approved engineering firm.', ''],
  ['avertissement Algerie retire (ES)', ' Argelia: Thermosys no ha podido confirmar ningún texto argelino de extracción de humos; haga validar el proyecto por Protección Civil y una oficina de ingeniería autorizada.', ''],
  ['mode 2 modifie (EN)', 'Mode 2 = Europe (EN 12101)', 'Mode 2 = Europe (EN 12101-6)'],
  ['mode 3 modifie (ES)', 'Modo 3 = Estados Unidos (NFPA 92)', 'Modo 3 = Estados Unidos'],
  ['non cumulatifs retire (FR)', 'ils ne se cumulent pas, et ', ''],
  ['prevalence retiree (EN)', ', and the local regulation in force prevails', ''],
  ['ancrage modifie', "if(b.previousSibling!==d) d.parentNode.insertBefore(b,d.nextSibling);", "if(b.previousSibling!==d) d.parentNode.insertBefore(b,d);"],
  ['langue figee', "t=T[lg()];", "t=T[0];"],
  ['doublon', "if(!b){ b=document.createElement('div'); b.id='dsfscope';", "if(true){ b=document.createElement('div'); b.id='dsfscope';"],
  ['changement de mode', "window.__dsfscopeText=", "dsfSwitchMode(1); window.__dsfscopeText="],
  ['ecriture dans un champ', "window.__dsfscopeText=", "document.getElementById('dsf_hauteur').value='9'; window.__dsfscopeText="],
  ['erreur de syntaxe', 'var T=[', 'var T=[,,']
];
let surv = 0;
for (const m of MUT) {
  const c = seg.split(m[1]).length - 1; if (c < 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const h2 = html0.slice(0, a) + seg.split(m[1]).join(m[2]) + html0.slice(b);
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: h2, encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
