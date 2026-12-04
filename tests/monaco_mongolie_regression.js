// Thermosys - test Monaco / Mongolie : le profil pays doit envoyer les bons codes aux modules climat
// (codes du profil : MN = Monaco, MN2 = Mongolie ; codes des modules climat : MC = Monaco, MN = Mongolie)
// Usage (depuis le dossier files) :  node tests\monaco_mongolie_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const i = h.indexOf('<script id="country-profile">'), j = h.indexOf('</script>', i), s = i < 0 ? '' : h.slice(i, j);
  ok(i > 0, 'script country-profile present');
  const m = /var CL=\{([^}]*)\};/.exec(s); ok(!!m, 'table de conversion CL presente');
  const CL = {}; if (m) m[1].split(',').forEach(p => { const k = /^(\w+):'(\w+)'$/.exec(p.trim()); if (k) CL[k[1]] = k[2]; });
  ok(CL.MN === 'MC', 'profil MN (Monaco) -> climat MC');
  ok(CL.MN2 === 'MN', 'profil MN2 (Mongolie) -> climat MN');
  ok(Object.keys(CL).length === 2, 'seulement ces deux conversions : ' + Object.keys(CL).join(','));
  ok(/var cl=CL\[cc\]\|\|cc;/.test(s), 'code climat calcule : cl = CL[cc] || cc');
  ok(/setSel\('cr_country',cl\)/.test(s) && /setSel\('cp_country',cl\)/.test(s), 'modules climat pilotes avec le code climat');
  ok(/setSel\('scopCountry',cc\)/.test(s) && /setSel\('costCountry',cc\)/.test(s), 'SCOP et cout gardent le code du profil');
  ok(!/setSel\('cr_country',cc\)/.test(s) && !/setSel\('cp_country',cc\)/.test(s), 'plus d\'envoi direct du code du profil aux modules climat');
  ok(s.indexOf('navigator.language') < 0, 'pas de deduction par la langue du navigateur');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['Monaco -> Mongolie', "MN:'MC'", "MN:'MN'"],
  ['Mongolie non convertie', ",MN2:'MN'", ''],
  ['conversion ignoree', 'var cl=CL[cc]||cc;', 'var cl=cc;'],
  ['cr_country sans conversion', "setSel('cr_country',cl)", "setSel('cr_country',cc)"],
  ['cp_country sans conversion', "setSel('cp_country',cl)", "setSel('cp_country',cc)"],
  ['SCOP converti a tort', "setSel('scopCountry',cc)", "setSel('scopCountry',cl)"]
];
let surv = 0;
const a = html0.indexOf('<script id="country-profile">'), b = html0.indexOf('</script>', a), seg = html0.slice(a, b);
for (const m of MUT) {
  const c = seg.split(m[1]).length - 1; if (c !== 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const h2 = html0.slice(0, a) + seg.split(m[1]).join(m[2]) + html0.slice(b);
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: h2, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
