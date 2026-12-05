// Thermosys - test de la note "domaine d'emploi" (CHARGE et CHARGE PRO)
// Usage (depuis le dossier files) :  node tests\charge_domaine_emploi_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const OPEN = '<script id="zone-scope-note">';
function el(id) { return { id, className: '', children: [], parentNode: null, style: {}, textContent: '',
  get nextSibling() { const c = this.parentNode ? this.parentNode.children : []; return c[c.indexOf(this) + 1] || null; },
  insertBefore(n, ref) { if (n.parentNode) n.parentNode.children.splice(n.parentNode.children.indexOf(n), 1); const i = ref ? this.children.indexOf(ref) : this.children.length; this.children.splice(i < 0 ? this.children.length : i, 0, n); n.parentNode = this; } }; }
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const a = h.indexOf(OPEN); ok(a > 0 && h.indexOf(OPEN, a + 5) < 0, 'script present une seule fois');
  ok(a > 0 && a < h.indexOf('<script id="country-profile">'), 'script place avant country-profile');
  const s = a < 0 ? '' : h.slice(a, h.indexOf('</script>', a)).replace(/^<script[^>]*>/, '');
  try { new Function(s); } catch (e) { ok(false, 'syntaxe invalide'); }
  let lang = 'fr', tickFn = null; const pages = { 'pg-charge': el('pg-charge'), 'pg-chargepro': el('pg-chargepro') };
  Object.values(pages).forEach(p => { const t = el(''); t.className = 'ptitle'; t.parentNode = p; p.children.push(t); const x = el('autre'); x.parentNode = p; p.children.push(x); });
  const reg = {}; Object.keys(pages).forEach(k => reg[k] = pages[k]);
  const doc = { getElementById: id => reg[id] || (() => { for (const p of Object.values(pages)) for (const c of p.children) if (c.id === id) return c; return null; })(), createElement: () => el('') };
  const win = { authLang: () => lang };
  try { new Function('window', 'document', 'setInterval', s)(win, doc, fn => { tickFn = fn; return 1; }); } catch (e) { ok(false, 'execution : ' + e.message); }
  const txt = win.__zscopeText;
  ok(typeof txt === 'function', 'texte expose');
  if (typeof txt === 'function') {
    ok(/zone unique à température uniforme/.test(txt(0)) && /single-zone model at uniform temperature/.test(txt(1)) && /zona única a temperatura uniforme/.test(txt(2)), 'zone unique annoncee FR/EN/ES');
    ok(/simulation dynamique/.test(txt(0)) && /dynamic simulation/.test(txt(1)) && /simulación dinámica/.test(txt(2)), 'renvoi vers une simulation FR/EN/ES');
    ok(/pré-dimensionnement/.test(txt(0)) && /preliminary sizing/.test(txt(1)) && /predimensionado/.test(txt(2)), 'pre-dimensionnement FR/EN/ES');
    [0, 1, 2].forEach(i => ok(txt(i).length > 250, 'texte ' + i + ' complet'));
  }
  if (tickFn) {
    ['charge', 'chargepro'].forEach(k => { const p = pages['pg-' + k], b = p.children.find(c => c.id === 'zscope-' + k); ok(!!b, 'note inseree dans ' + k); ok(b && p.children.indexOf(b) === 1, 'note placee juste sous le titre de ' + k); ok(b && /zone unique/.test(b.textContent), 'texte francais dans ' + k); });
    lang = 'es'; tickFn(); ok(/zona única/.test(pages['pg-charge'].children[1].textContent), 'changement de langue : espagnol');
    lang = 'en'; tickFn(); ok(/single-zone/.test(pages['pg-chargepro'].children[1].textContent), 'changement de langue : anglais');
    const n = pages['pg-charge'].children.filter(c => c.id === 'zscope-charge').length; tickFn(); ok(pages['pg-charge'].children.filter(c => c.id === 'zscope-charge').length === n && n === 1, 'pas de doublon');
  } else ok(false, 'timer non demarre');
  ok(/getElementById\('pg-'\+pages\[k\]\)/.test(s) && /\['charge','chargepro'\]/.test(s) && (s.match(/getElementById\('pg-/g) || []).length === 1, 'limite aux modules CHARGE et CHARGE PRO');
  ok(!/\.value\s*=/.test(s) && !/dispatchEvent/.test(s), 'aucun champ ni calcul modifie');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const a = html0.indexOf(OPEN), b = html0.indexOf('</script>', a), seg = html0.slice(a, b);
const MUT = [
  ['zone unique retiree (FR)', 'modèle à zone unique à température uniforme', 'modèle simple'],
  ['simulation retiree (EN)', 'complete it with a dynamic simulation', 'complete it'],
  ['predimensionado retire (ES)', 'predimensionado', 'resultado'],
  ['page chargepro retiree', "['charge','chargepro']", "['charge']"],
  ['page charge retiree', "['charge','chargepro']", "['chargepro']"],
  ['autre module touche', "['charge','chargepro']", "['charge','chargepro','psy']"],
  ['ecriture dans un champ', "window.__zscopeText=", "document.getElementById('chgVit').value='0'; window.__zscopeText="],
  ['langue figee', "var pages=['charge','chargepro'], t=T[lg()];", "var pages=['charge','chargepro'], t=T[0];"],
  ['doublon', "if(!b){ b=document.createElement('div'); b.id=id;", "if(true){ b=document.createElement('div'); b.id=id;"],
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
