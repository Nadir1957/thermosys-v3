// Thermosys - test des notes de limites des modules ELECTRICITE (TN seul, pas de cables en parallele) et CHAMBRE FROIDE (pas de cycle transcritique)
// Usage (depuis le dossier files) :  node tests\module_limites_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const OPEN = '<script id="module-limits-note">';
function el(id) { return { id, children: [], parentNode: null, style: {}, textContent: '',
  get previousSibling() { const c = this.parentNode ? this.parentNode.children : []; return c[c.indexOf(this) - 1] || null; },
  get nextSibling() { const c = this.parentNode ? this.parentNode.children : []; return c[c.indexOf(this) + 1] || null; },
  get firstElementChild() { return this.children[0] || null; },
  insertBefore(n, ref) { if (n.parentNode) n.parentNode.children.splice(n.parentNode.children.indexOf(n), 1); const i = ref ? this.children.indexOf(ref) : this.children.length; this.children.splice(i < 0 ? this.children.length : i, 0, n); n.parentNode = this; } }; }
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const a = h.indexOf(OPEN); ok(a > 0 && h.indexOf(OPEN, a + 5) < 0, 'script present une seule fois');
  ok(a > 0 && a < h.indexOf('<script id="country-profile">'), 'script place avant country-profile');
  const s = a < 0 ? '' : h.slice(a, h.indexOf('</script>', a)).replace(/^<script[^>]*>/, '');
  try { new Function(s); } catch (e) { ok(false, 'syntaxe invalide'); }
  let lang = 'fr', tickFn = null;
  const eroot = el('pg-elec'), e0 = el('titre'), e1 = el('descr'), e2 = el('corps'); [e0, e1, e2].forEach(n => { n.parentNode = eroot; eroot.children.push(n); });
  const croot = el('pg-coldroom'), c0 = el('titre2'), c1 = el('corps2'); [c0, c1].forEach(n => { n.parentNode = croot; croot.children.push(n); });
  const find = id => { for (const r of [eroot, croot]) { if (r.id === id) return r; const x = r.children.find(c => c.id === id); if (x) return x; } return null; };
  const doc = { getElementById: find, createElement: () => el('') };
  const win = { authLang: () => lang };
  try { new Function('window', 'document', 'setInterval', s)(win, doc, fn => { tickFn = fn; return 1; }); } catch (e) { ok(false, 'execution : ' + e.message); }
  const txt = win.__modlimitsText; ok(typeof txt === 'function', 'texte expose');
  if (typeof txt === 'function') {
    ok(/TN uniquement \(TT et IT non traités\)/.test(txt('elec', 0)) && /TN earthing system only \(TT and IT not covered\)/.test(txt('elec', 1)) && /solo esquema de puesta a tierra TN \(TT e IT no tratados\)/.test(txt('elec', 2)), 'electricite : TN seul, TT et IT non traites (FR/EN/ES)');
    ok(/pas de câbles en parallèle/.test(txt('elec', 0)) && /no parallel cables/.test(txt('elec', 1)) && /sin cables en paralelo/.test(txt('elec', 2)), 'electricite : pas de cables en parallele (FR/EN/ES)');
    ok(/cycles sous-critiques seulement/.test(txt('cold', 0)) && /subcritical cycles only/.test(txt('cold', 1)) && /solo ciclos subcríticos/.test(txt('cold', 2)), 'chambre froide : sous-critique seulement (FR/EN/ES)');
    ok(/CO₂ R744 pur\) ne sont pas modélisés/.test(txt('cold', 0)) && /pure CO₂ R744\) are not modelled/.test(txt('cold', 1)) && /CO₂ R744 puro\) no se modelan/.test(txt('cold', 2)), 'chambre froide : CO2 R744 transcritique non modelise (FR/EN/ES)');
  }
  if (tickFn) {
    const ne = () => eroot.children.find(c => c.id === 'elec-limits'), nc = () => croot.children.find(c => c.id === 'cold-limits');
    ok(!!ne() && !!nc(), 'les deux notes sont inserees');
    ok(ne() && eroot.children.indexOf(ne()) === 2, 'electricite : note juste apres la description');
    ok(nc() && croot.children.indexOf(nc()) === 1, 'chambre froide : note juste apres le titre');
    ok(ne() && /TN uniquement/.test(ne().textContent) && nc() && /sous-critiques/.test(nc().textContent), 'texte francais');
    lang = 'es'; tickFn(); ok(/esquema de puesta a tierra TN/.test(ne().textContent) && /subcríticos/.test(nc().textContent), 'langue : espagnol');
    lang = 'en'; tickFn(); ok(/TN earthing system only/.test(ne().textContent) && /Subcritical|subcritical/.test(nc().textContent), 'langue : anglais');
    tickFn(); ok(eroot.children.filter(c => c.id === 'elec-limits').length === 1 && croot.children.filter(c => c.id === 'cold-limits').length === 1, 'pas de doublon');
  } else ok(false, 'timer non demarre');
  ok(!/\.value\s*=/.test(s) && !/dispatchEvent/.test(s) && !/elCalc|crCalc|goPage/.test(s), 'aucun champ ni calcul modifie');
  /* les limites annoncees sont bien vraies dans le code : TN suppose, pas de parallele, pas de cycle transcritique */
  ok(h.indexOf('A TN earthing system is assumed for the minimum short-circuit check') >= 0, 'le code suppose bien un schema TN');
  ok(/pas de câbles en parallèle/.test(h), 'le module annonce deja ne pas traiter les cables en parallele');
  ok(!/function\s+\w*[Tt]ranscrit/.test(h), 'aucune fonction de calcul transcritique dans la page');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['TT/IT retire (FR)', ' (TT et IT non traités)', ''],
  ['TN modifie (EN)', 'TN earthing system only (TT and IT not covered)', 'TN or TT earthing system'],
  ['parallele retire (ES)', 'sin cables en paralelo (una corriente muy elevada debe estudiarse aparte)', 'cables en paralelo'],
  ['transcritique modifie (FR)', 'ne sont pas modélisés : pour un système au CO₂ transcritique', 'sont modélisés : pour un système au CO₂ transcritique'],
  ['sous-critique retire (EN)', 'subcritical cycles only. ', ''],
  ['R744 retire (ES)', 'CO₂ R744 puro', 'CO₂ puro'],
  ['ancrage elec modifie', "return r.children[1]; }", "return r.children[0]; }"],
  ['ancrage froid modifie', "return r.firstElementChild; }", "return r.children[1]; }"],
  ['langue figee', "t=N[k][lg()];", "t=N[k][0];"],
  ['doublon', "if(!b){ b=document.createElement('div'); b.id=id;", "if(true){ b=document.createElement('div'); b.id=id;"],
  ['calcul appele', "window.__modlimitsText=", "elCalc(); window.__modlimitsText="],
  ['ecriture dans un champ', "window.__modlimitsText=", "document.getElementById('el_ks').value='9'; window.__modlimitsText="]
];
let surv = 0;
for (const m of MUT) {
  const c = html0.split(m[1]).length - 1; if (c < 1) { console.log('ANCRE ABSENTE : ' + m[0]); surv++; continue; }
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: html0.split(m[1]).join(m[2]), encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
