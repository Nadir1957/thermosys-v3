// Thermosys - test des notes du module TRAITEMENT D'AIR (silencieux sans acoustique ; verification de la loi a capacite variable)
// Usage (depuis le dossier files) :  node tests\airtraitement_notes_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const TXT = {"FR1": "⚠ Silencieux : seule la perte de charge est prise en compte ; l’atténuation acoustique n’est pas calculée. Vérifiez le bruit avec les données du constructeur.", "EN1": "⚠ Silencer: only the pressure drop is taken into account; acoustic attenuation is not calculated. Check the noise with the manufacturer’s data.", "ES1": "⚠ Silenciador: solo se tiene en cuenta la pérdida de carga; la atenuación acústica no se calcula. Compruebe el ruido con los datos del fabricante.", "FR2": "Vérification de la loi à capacité variable : sur 9 groupes froids de constructeurs, elle se situe près de la borne basse de la fourchette relevée (liste à publier) ; comparée à une unité à deux étages (Carrier 50VR-A36), l’écart est de −7 % à +1 %. Sous 25 % de charge, elle n’est pas vérifiée. L’énergie annuelle est une estimation de pré-dimensionnement : ne l’utilisez pas seule pour un calcul de rentabilité.", "EN2": "Check of the variable-capacity law: on 9 manufacturer chillers, it is close to the lower end of the range found (list to be published); compared with one two-stage unit (Carrier 50VR-A36), the deviation is −7 % to +1 %. Below 25 % load it is not verified. The annual energy is a preliminary-sizing estimate: do not use it alone for a profitability calculation.", "ES2": "Verificación de la ley de capacidad variable: en 9 enfriadoras de fabricantes, se sitúa cerca del extremo inferior del intervalo observado (lista por publicar); comparada con una unidad de dos etapas (Carrier 50VR-A36), la desviación es de −7 % a +1 %. Por debajo del 25 % de carga no está verificada. La energía anual es una estimación de predimensionado: no la utilice sola para un cálculo de rentabilidad."};
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const a = h.indexOf('<script id="airtreat-module">'), b = h.indexOf('</script>', a), mod = a < 0 ? '' : h.slice(a, b);
  ok(a > 0, 'module trouve');
  /* 1. les deux notes sont dans le module, avec data-cfr / data-cen et le meme texte francais affiche */
  const note = (fr, en, st) => { const re = '<div style="' + st + '" data-cfr="' + fr + '" data-cen="' + en + '">' + fr + '</div>'; return mod.split(re).length - 1; };
  ok(note(TXT.FR1, TXT.EN1, 'font-size:10px;color:var(--wn)') === 1, 'note du silencieux (FR/EN) presente une fois');
  ok(note(TXT.FR2, TXT.EN2, 'font-size:10px;color:var(--ts)') === 1, 'note de la loi a capacite variable (FR/EN) presente une fois');
  /* 2. placement : note du silencieux juste apres la ligne du silencieux, avant la ligne de reprise */
  const iS = mod.indexOf("inp('dpSil', 0, '5'))"), iN = mod.indexOf('data-cfr="' + TXT.FR1), iR = mod.indexOf("row('Réseau reprise / extraction (Pa) :'");
  ok(iS > 0 && iS < iN && iN < iR, 'note du silencieux placee entre la ligne du silencieux et la ligne de reprise');
  const iC = mod.indexOf("sel('copVar', COPV, 'no')"), iN2 = mod.indexOf('data-cfr="' + TXT.FR2);
  ok(iC > 0 && iC < iN2 && iN2 - iC < 2500, 'note de la loi placee sous le choix du COP du groupe froid');
  /* 3. chiffres */
  ok(/9 groupes froids/.test(TXT.FR2) && /borne basse/.test(TXT.FR2) && /−7 % à \+1 %/.test(TXT.FR2) && /25 % de charge/.test(TXT.FR2), 'chiffres FR (9 groupes, 6 %, -7 a +1 %, 25 %)');
  ok(/9 manufacturer chillers/.test(TXT.EN2) && /lower end/.test(TXT.EN2) && /−7 % to \+1 %/.test(TXT.EN2) && /25 % load/.test(TXT.EN2), 'chiffres EN');
  ok(/9 enfriadoras/.test(TXT.ES2) && /extremo inferior/.test(TXT.ES2) && /−7 % a \+1 %/.test(TXT.ES2) && /25 % de carga/.test(TXT.ES2), 'chiffres ES');
  /* 4. coherence avec le texte de verification existant (limites du module) */
  ok(h.indexOf('la loi à capacité variable donne 1,29, près de la borne basse de cette fourchette') >= 0 && h.indexOf('un écart de −7 % à +1 %') >= 0 && h.indexOf('Sous 25 % de charge, la loi à capacité variable reste non vérifiée') >= 0, 'chiffres identiques a ceux des limites du module');
  /* 5. traductions espagnoles : cle = texte anglais exact */
  const dict = k => { const i = h.indexOf('"' + k + '": "'); if (i < 0) return null; const s = i + k.length + 5, e = h.indexOf('",', s); return h.slice(s, e); };
  ok(dict(TXT.EN1) === TXT.ES1, 'ES : note du silencieux'); ok(dict(TXT.EN2) === TXT.ES2, 'ES : note de la loi');
  ok(/pérdida de carga/.test(TXT.ES1) && /atenuación acústica/.test(TXT.ES1), 'ES : termes techniques du silencieux');
  /* 6. l'annonce existante dans le texte d'aide reste presente */
  ok(h.indexOf('silencieux (perte de charge seulement, acoustique non calculée)') >= 0, 'aide : silencieux sans acoustique toujours indique');
  /* 7. pas de calcul modifie : le code du calcul du silencieux n'est pas touche */
  ok(/num\('dpSil'/.test(mod) || /dpSil/.test(mod.replace(/inp\('dpSil'[^)]*\)/, '')), 'le champ du silencieux reste lu par le calcul');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['silencieux FR retire', 'Silencieux : seule la perte de charge est prise en compte', 'Silencieux : pertes'],
  ['silencieux EN modifie', 'acoustic attenuation is not calculated. Check the noise', 'acoustic attenuation is calculated. Check the noise'],
  ['silencieux ES retire', '"⚠ Silenciador: solo se tiene en cuenta la pérdida de carga; la atenuación acústica no se calcula. Compruebe el ruido con los datos del fabricante."', '"Silenciador"'],
  ['loi FR : borne basse modifiee', 'elle se situe près de la borne basse', 'elle se situe près de la borne haute'],
  ['loi FR : 25 % retire', 'Sous 25 % de charge, elle n’est pas vérifiée.', ''],
  ['loi EN : ecart modifie', 'the deviation is −7 % to +1 %', 'the deviation is −7 % to +11 %'],
  ['loi ES : retiree', '"Verificación de la ley de capacidad variable', '"Ley'],
  ['rentabilite retiree (FR)', 'ne l’utilisez pas seule pour un calcul de rentabilité', 'utilisez-la'],
  ['note du silencieux deplacee', "inp('dpSil', 0, '5')) +\n      '<div style=\"font-size:10px;color:var(--wn)\"", "inp('dpSil', 0, '5')) +\n      row('Réseau reprise / extraction (Pa) :', 'Return / extract ductwork (Pa):', inp('dpExt', 300, '10')) +\n      '<div style=\"font-size:10px;color:var(--wn)\""],
  ['note de la loi supprimee du module', '<div style="font-size:10px;color:var(--ts)" data-cfr="Vérification de la loi', '<div style="display:none" data-cfr="Vérification de la loi']
];
let surv = 0;
for (const m of MUT) {
  const c = html0.split(m[1]).length - 1; if (c < 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: html0.split(m[1]).join(m[2]), encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
