// Thermosys - test de la note "charge latente" du module Charge simplifie
// Usage (depuis le dossier files) :  node tests\charge_latente_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const a = h.indexOf('<script id="charge-latent-note">'); ok(a > 0 && h.indexOf('<script id="charge-latent-note">', a + 5) < 0, 'script present une seule fois');
  ok(a > 0 && a < h.indexOf('<script id="country-profile">'), 'script place avant country-profile');
  const s = a < 0 ? '' : h.slice(a, h.indexOf('</script>', a)).replace(/^<script[^>]*>/, '');
  try { new Function(s); } catch (e) { ok(false, 'syntaxe invalide'); }
  const els = {}, stub = { authLang: () => 'fr' }; let txt = null;
  try { new Function('window', 'document', 'setInterval', s)(stub, { getElementById: () => null, createElement: () => ({ style: {} }) }, () => 1); txt = stub.__clnoteText; } catch (e) { ok(false, 'execution : ' + e.message); }
  ok(typeof txt === 'function', 'texte expose');
  if (typeof txt === 'function') {
    [0, 1, 2].forEach(i => { const t = txt(i); ok(t.length > 300, 'texte ' + i + ' complet'); ok(/CHARGE PRO/.test(t), 'renvoi vers CHARGE PRO ' + i); ok(/3,1|3\.1/.test(t) && /0,9|0\.9/.test(t) && /3,5|3\.5/.test(t), 'chiffres de l\'exemple ' + i); ok(/33 °C/.test(t) && /28 °C/.test(t) && /24 °C/.test(t) && /50 %/.test(t) && /300 m³\/h/.test(t), 'conditions de l\'exemple ' + i); });
    ok(/sinon elle n’est pas incluse/.test(txt(0)) && /otherwise it is not included/.test(txt(1)) && /de lo contrario no se incluye/.test(txt(2)), 'limite du calcul principal annoncee FR/EN/ES');
    ok(/Paramètres complémentaires/.test(txt(0)) && /Additional parameters/.test(txt(1)) && /Parámetros adicionales/.test(txt(2)), 'champ humidite exterieure cite FR/EN/ES');
    ok(/AIR NEUF/.test(txt(0)) && /FRESH AIR/.test(txt(1)) && /AIRE NUEVO/.test(txt(2)), 'renvoi vers le cadre AIR NEUF FR/EN/ES');
    ok(/latente des occupants \(55 W par personne\)/.test(txt(0)) && /occupants’ latent load \(55 W per person\)/.test(txt(1)) && /latente de los ocupantes \(55 W por persona\)/.test(txt(2)), 'charge latente des occupants (55 W) annoncee comme incluse');
  }
  ok(/Attention : la charge latente maximale ne survient pas/.test(s) && /Warning: the peak latent load does not occur/.test(s) && /Atención: la carga latente máxima no se produce/.test(s), 'avertissement climat humide FR/EN/ES');
  ok(/getElementById\('pg-charge'\)/.test(s) && !/pg-chargepro/.test(s), 'note sur le module simplifie uniquement');
  ok(!/\.value\s*=/.test(s) && !/dispatchEvent/.test(s), 'aucun champ ni calcul modifie');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const a = html0.indexOf('<script id="charge-latent-note">'), b = html0.indexOf('</script>', a), seg = html0.slice(a, b);
const MUT = [
  ['renvoi CHARGE PRO retire (FR)', 'utilisez CHARGE PRO', 'utilisez le module pro'],
  ['chiffre latent modifie', 'environ 3,1 kW', 'environ 1,1 kW'],
  ['rapport modifie (EN)', '(3.5 times more)', '(1.5 times more)'],
  ['espagnol : condition humidite retiree', 'de lo contrario no se incluye', 'y todo'],
  ['limite air neuf retiree (FR) v4', 'sinon elle n’est pas incluse', 'et tout'],
  ['champ cite retire (EN)', 'Additional parameters', 'the settings'],
  ['renvoi AIR NEUF retire (FR)', 'le cadre « AIR NEUF » plus bas', 'plus bas'],
  ['occupants retires du texte (EN)', 'the occupants’ latent load (55 W per person)', 'the sensible load'],
  ['note sur le module pro', "getElementById('pg-charge')", "getElementById('pg-chargepro')"],
  ['ecriture dans un champ', "window.__clnoteText=", "document.getElementById('chgVit').value='0'; window.__clnoteText="],
  ['avertissement humide retire (FR) v5', 'Attention : la charge latente maximale', 'La charge latente maximale'],
  ['erreur de syntaxe', "var T=[", "var T=[,,"]
];
let surv = 0;
for (const m of MUT) {
  const c = seg.split(m[1]).length - 1; if (c !== 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const h2 = html0.slice(0, a) + seg.split(m[1]).join(m[2]) + html0.slice(b);
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: h2, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
