// Thermosys - test des avertissements "humidite et charge latente" (CHARGE PRO et CHARGE simplifie)
// Usage (depuis le dossier files) :  node tests\charge_climat_humide_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
/* psychrometrie independante (Hyland-Wexler) pour verifier les humidites citees */
const pws = t => { const T = t + 273.15; return Math.exp(-5.8002206e3 / T + 1.3914993 - 4.8640239e-2 * T + 4.1764768e-5 * T * T - 1.4452093e-8 * T ** 3 + 6.5459673 * Math.log(T)); };
const P = 101190, W = (t, rh) => { const p = rh * pws(t); return 0.62198 * p / (P - p); };
function rhFromW(t, w) { const pv = w * P / (0.62198 + w); return 100 * pv / pws(t); }
function wFromTwb(t, twb) { const ws = 0.62198 * pws(twb) / (P - pws(twb)); return ((2501 - 2.326 * twb) * ws - 1.006 * (t - twb)) / (2501 + 1.86 * t - 4.186 * twb); }
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  /* 1. note de la saisie manuelle de CHARGE PRO */
  const m1 = /note\('(Humidité et charge latente[^']*)', '(Humidity and latent load[^']*)'\)/.exec(h);
  ok(!!m1, 'note de la saisie manuelle (FR/EN) presente');
  /* 2. avertissement quand un fichier meteo est actif */
  const m2 = /T\('(Conditions déduites du fichier[^']*)', '(Conditions derived from the file[^']*)'\)/.exec(h);
  ok(!!m2, 'avertissement du fichier meteo (FR/EN) present');
  /* 3. traductions espagnoles : cle = texte anglais exact */
  const dict = k => { const i = h.indexOf('"' + k + '": "'); if (i < 0) return null; const s = i + k.length + 5, e = h.indexOf('",', s); return h.slice(s, e); };
  const es1 = m1 && dict(m1[2]), es2 = m2 && dict(m2[2]);
  ok(!!es1 && /^Humedad y carga latente/.test(es1), 'traduction espagnole de la note de saisie');
  ok(!!es2 && /^Condiciones deducidas del archivo/.test(es2), 'traduction espagnole de l’avertissement du fichier');
  /* 4. chiffres coherents dans les trois langues */
  const nums1 = ['36,0', '22,7', '31,5', '90,2', '36 %'], nums1en = ['36.0', '22.7', '31.5', '90.2', '36 %'];
  if (m1 && es1) { nums1.forEach((n, i) => { ok(m1[1].indexOf(n) >= 0, 'FR note : ' + n); ok(m1[2].indexOf(nums1en[i]) >= 0, 'EN note : ' + nums1en[i]); ok(es1.indexOf(n) >= 0, 'ES note : ' + n); }); }
  const n2 = ['35,0', '27,1', '36,1', '22,3', '33,0', '27,2', '33,4', '26,1', '55 %', '34 %'], n2en = n2.map(x => x.replace(',', '.'));
  if (m2 && es2) { n2.forEach((n, i) => { ok(m2[1].indexOf(n) >= 0, 'FR fichier : ' + n); ok(m2[2].indexOf(n2en[i]) >= 0, 'EN fichier : ' + n2en[i]); ok(es2.indexOf(n) >= 0, 'ES fichier : ' + n); }); }
  /* 5. note du module CHARGE simplifie : avertissement et humidites citees verifiees par le calcul */
  const a = h.indexOf('<script id="charge-latent-note">'), s = a < 0 ? '' : h.slice(a, h.indexOf('</script>', a));
  ok(/Attention : la charge latente maximale ne survient pas à la température maximale/.test(s), 'note CHARGE : avertissement FR');
  ok(/Warning: the peak latent load does not occur at the peak temperature/.test(s), 'note CHARGE : avertissement EN');
  ok(/Atención: la carga latente máxima no se produce a la temperatura máxima/.test(s), 'note CHARGE : avertissement ES');
  ok(/31,5 °C et environ 77 % d’humidité au lieu de 36,0 °C et environ 32 %/.test(s) && /31\.5 °C and about 77 % humidity instead of 36\.0 °C and about 32 %/.test(s) && /31,5 °C y alrededor de 77 % de humedad en lugar de 36,0 °C y alrededor de 32 %/.test(s), 'note CHARGE : humidites 77 % et 32 % dans les trois langues');
  const rhEnth = rhFromW(31.5, (90.2 - 1.006 * 31.5) / (2501 + 1.86 * 31.5)), rhHot = rhFromW(36.0, wFromTwb(36.0, 22.7));
  ok(Math.abs(rhEnth - 77) <= 1.5, 'humidite du point d’enthalpie (calcul independant) : ' + rhEnth.toFixed(1) + ' % attendu 77 %');
  ok(Math.abs(rhHot - 32) <= 1.5, 'humidite du point chaud (calcul independant) : ' + rhHot.toFixed(1) + ' % attendu 32 %');
  ok(/getElementById\('pg-charge'\)/.test(s) && !/pg-chargepro/.test(s) && !/\.value\s*=/.test(s), 'note : module simplifie uniquement, aucun champ modifie');
  try { new Function(s.replace(/^<script[^>]*>/, '')); } catch (e) { ok(false, 'syntaxe de la note invalide'); }
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['chiffre note FR modifie', 'un local d’essai de 20 m² avec 4 personnes demande environ 36 % de puissance', 'un local d’essai de 20 m² avec 4 personnes demande environ 26 % de puissance'],
  ['chiffre fichier EN modifie', 'a required capacity 55 % and 34 % above', 'a required capacity 45 % and 34 % above'],
  ['chiffre fichier ES modifie', 'superior en un 55 % y un 34 %', 'superior en un 55 % y un 24 %'],
  ['cle espagnole de la note cassee', '"Humidity and latent load: the ASHRAE', '"Humidity and latent load : the ASHRAE'],
  ['traduction du fichier retiree', 'Condiciones deducidas del archivo:', 'Archivo:'],
  ['note de saisie retiree', "note('Humidité et charge latente", "noteX('Humidité et charge latente"],
  ['humidite 77 % modifiee (FR)', 'environ 77 % d’humidité', 'environ 87 % d’humidité'],
  ['avertissement ES retire', 'Atención: la carga latente máxima', 'La carga latente máxima'],
  ['avertissement EN retire', 'Warning: the peak latent load does not occur', 'The peak latent load does not occur'],
  ['ecriture dans un champ', "window.__clnoteText=", "document.getElementById('chgVit').value='0'; window.__clnoteText="]
];
let surv = 0;
for (const m of MUT) {
  const c = html0.split(m[1]).length - 1; if (c < 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: html0.split(m[1]).join(m[2]), encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
