// Thermosys - test : le cadre Resultats du module CHARGE ne coupe plus le texte (impression / PDF)
// Usage (depuis le dossier files) :  node tests\charge_impression_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const tags = h.match(/<div class="res" id="chgResult"[^>]*>/g) || [];
  ok(tags.length === 1, 'cadre chgResult present une seule fois');
  const t = tags[0] || '';
  ok(/max-height:\s*none/.test(t), 'hauteur maximale supprimee (le texte n\'est plus coupe a l\'impression)');
  ok(/overflow:\s*visible/.test(t), 'debordement visible');
  ok(/white-space:\s*pre-wrap/.test(t) && /min-height:\s*120px/.test(t), 'mise en forme existante conservee');
  ok(/data-fr="Renseignez les données et lancez le calcul"/.test(t) && /data-en="Enter data and run calculation"/.test(t), 'textes FR/EN conserves');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['hauteur maximale remise', 'max-height:none', 'max-height:300px'],
  ['debordement masque', 'min-height:120px;max-height:none;overflow:visible', 'min-height:120px;max-height:none;overflow:auto'],
  ['mise en forme perdue', 'white-space:pre-wrap;font-family:var(--fmo);font-size:11px;min-height:120px;max-height:none', 'font-family:var(--fmo);font-size:11px;min-height:120px;max-height:none'],
  ['texte anglais perdu', 'data-en="Enter data and run calculation"', 'data-en=""']
];
let surv = 0;
for (const m of MUT) {
  const c = html0.split(m[1]).length - 1; if (c !== 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: html0.split(m[1]).join(m[2]), encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
