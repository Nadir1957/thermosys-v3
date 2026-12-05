// Thermosys - test de la politique de confidentialite : phrase "stockage sur votre appareil" (FR/EN/ES), dates, coherence avec le code
// Usage (depuis le dossier files) :  node tests\politique_stockage_local_regression.js
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = (MUTSRC || fs.readFileSync(file, 'utf8')).replace(/\r\n/g, '\n');
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const bl = [['FR', 'id="privacyFR"', '• Stockage sur votre appareil', 'Dernière mise à jour : 5 décembre 2026', 'aucun cookie publicitaire', 'jeton de connexion'],
              ['EN', 'id="privacyEN"', '• Storage on your device', 'Last updated: December 5, 2026', 'no advertising cookies', 'sign-in token'],
              ['ES', 'id=\\"privacyES\\"', '• Almacenamiento en su dispositivo', 'Última actualización: 5 de diciembre de 2026', 'no utiliza cookies publicitarias', 'token de inicio de sesión']];
  bl.forEach(b => {
    const i = h.indexOf(b[1]); ok(i > 0, 'bloc politique ' + b[0] + ' introuvable'); if (i < 0) return;
    const seg = h.slice(i, i + 9000);
    const k = seg.indexOf(b[2]), t3 = seg.indexOf('>3. ');
    ok(k > 0 && t3 > k, b[0] + ' : phrase de stockage absente ou apres le point 3');
    ok(seg.indexOf(b[3]) > 0 && seg.indexOf(b[3]) < k, b[0] + ' : date de mise a jour non modifiee');
    ok(seg.indexOf(b[4]) > k && seg.indexOf(b[5]) > k, b[0] + ' : mentions cookie/jeton absentes');
    ok(seg.split(b[2]).length === 2, b[0] + ' : phrase en double');
    const sent = seg.slice(k, seg.indexOf('</div>', k));
    ok(/projet|project|proyecto/.test(sent), b[0] + ' : mention du projet enregistre dans le compte absente');
  });
  ok(h.split('Dernière mise à jour : 9 octobre 2026').length - 1 === 1 && h.indexOf('Last updated: October 9, 2026') > 0 && h.split('Última actualización: 9 de octubre de 2026').length - 1 === 1, 'les dates des conditions generales d\'utilisation ne doivent pas changer');
  /* coherence avec le code : la phrase affirme "aucun cookie" */
  ok(!/document\.cookie/.test(h), 'le code ecrit des cookies : la phrase serait fausse');
  ok(!/sessionStorage/.test(h) && !/indexedDB/.test(h), 'le code utilise un autre stockage non decrit');
  ok(h.indexOf('google-analytics') < 0 && h.indexOf('googletagmanager') < 0 && h.indexOf('fbq(') < 0, 'outil de mesure ou de publicite present');
  /* la chaine espagnole est dans un script : syntaxe valide */
  const a = h.indexOf('id=\\"privacyES\\"'), s0 = h.lastIndexOf('<script', a), s1 = h.indexOf('</script>', a);
  if (a > 0 && s0 >= 0) { const code = h.slice(h.indexOf('>', s0) + 1, s1); try { new Function(code); } catch (e) { ok(false, 'script du bloc espagnol : syntaxe invalide (' + e.message + ')'); } }
  return f;
}
if (MUTSRC) { process.exit(suite(html0).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['FR retiree', '• Stockage sur votre appareil', '• Autre chose'],
  ['EN retiree', '• Storage on your device', '• Other thing'],
  ['ES retiree', '• Almacenamiento en su dispositivo', '• Otra cosa'],
  ['date FR ancienne', 'Dernière mise à jour : 5 décembre 2026', 'Dernière mise à jour : 9 octobre 2026'],
  ['date EN ancienne', 'Last updated: December 5, 2026', 'Last updated: October 9, 2026'],
  ['date ES ancienne', 'Última actualización: 5 de diciembre de 2026', 'Última actualización: 9 de octubre de 2026'],
  ['guillemet ES non echappe', 'Almacenamiento en su dispositivo: la aplicación guarda', 'Almacenamiento en su dispositivo: la "aplicación guarda'],
  ['cookie ecrit', '<script id="qr-local">', '<script id="qr-local">document.cookie="a=1";'],
  ['stockage de session', '<script id="qr-local">', '<script id="qr-local">sessionStorage.setItem("a","b");'],
  ['mesure ajoutee', '<script id="qr-local">', '<script id="qr-local">/*googletagmanager*/'],
  ['mention projet FR', 'que si vous enregistrez un projet dans votre compte', 'jamais'],
  ['CGU modifiee', 'Dernière mise à jour : 5 décembre 2026</div><div style="font-size:12.5px;font-weight:700;margin:14px 0 4px;color:#e8f0f5">1. Responsable', 'Dernière mise à jour : 5 décembre 2026</div><div style="font-size:12.5px;font-weight:700;margin:14px 0 4px;color:#e8f0f5">1. Responsable']
];
let surv = 0, n = 0;
for (const m of MUT) {
  if (m[0] === 'CGU modifiee') continue;
  n++;
  const c = html0.split(m[1]).length - 1; if (c < 1) { console.log('ANCRE ABSENTE : ' + m[0]); surv++; continue; }
  const r = cp.spawnSync(process.execPath, [__filename, '--mut', file], { input: html0.split(m[1]).join(m[2]), encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
/* mutation sur les conditions generales : la premiere date du document doit rester celle d'octobre */
{ n++; const m = html0.replace('Dernière mise à jour : 9 octobre 2026', 'Dernière mise à jour : 5 décembre 2026');
  const r = cp.spawnSync(process.execPath, [__filename, '--mut', file], { input: m, encoding: 'utf8', maxBuffer: 1 << 29 }); if (r.status === 0) { console.log('MUTANT SURVIVANT : CGU modifiee'); surv++; } }
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + n + '/' + n + ' mutations detectees)');
