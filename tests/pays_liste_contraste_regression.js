// Thermosys - test de lisibilite de la liste deroulante des pays (theme sombre et clair)
// Usage (depuis le dossier files) :  node tests\pays_liste_contraste_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
function lum(hex) { const c = [1, 3, 5].map(i => parseInt(hex.substr(i, 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function ratio(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const i = h.indexOf('<style id="profile-pays-css">'); ok(i > 0 && h.indexOf('<style id="profile-pays-css">', i + 5) < 0, 'feuille de style presente une seule fois');
  const css = i > 0 ? h.slice(i, h.indexOf('</style>', i)) : '';
  const r = /#profilePays option\s*\{([^}]*)\}/.exec(css); ok(!!r, 'regle sur les options de la liste');
  const body = r ? r[1] : '';
  ok(/background\s*:\s*var\(--bgc\)/.test(body), 'fond des options = couleur de fond du theme');
  ok(/color\s*:\s*var\(--tp\)/.test(body), 'texte des options = couleur de texte principale du theme');
  ok(i > 0 && i < h.indexOf('<script id="country-profile">'), 'feuille placee avant le script du profil pays');
  const root = /:root\s*\{([^}]*)\}/.exec(h), light = /\[data-theme=light\]\s*\{([^}]*)\}/.exec(h);
  const v = (b, n) => { const m = new RegExp('--' + n + ':(#[0-9a-fA-F]{3,6})(?![0-9a-fA-F])').exec(b || ''); if (!m) return null; let x = m[1]; if (x.length === 4) x = '#' + x[1] + x[1] + x[2] + x[2] + x[3] + x[3]; return x.length === 7 ? x : null; };
  ['sombre', 'clair'].forEach((t, k) => { const b = k ? light && light[1] : root && root[1]; const bg = v(b, 'bgc'), tx = v(b, 'tp'); ok(!!bg && !!tx, 'couleurs ' + t + ' trouvees'); if (bg && tx) ok(ratio(bg, tx) >= 7, 'contraste ' + t + ' >= 7 : ' + ratio(bg, tx).toFixed(1)); });
  return f;
}
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['fond retire', 'background:var(--bgc);', ''],
  ['texte retire', 'color:var(--tp)', ''],
  ['texte bleu clair', 'color:var(--tp)', 'color:var(--ac3)'],
  ['fond blanc fixe', 'background:var(--bgc);', 'background:#fff;'],
  ['regle retiree', '#profilePays option', '#autre option'],
  ['feuille apres le script', '<style id="profile-pays-css">', '<style id="profile-pays-css-x">']
];
let surv = 0;
const a = html0.indexOf('<style id="profile-pays-css">'), seg = html0.slice(a, html0.indexOf('</style>', a));
for (const m of MUT) { const c = seg.split(m[1]).length - 1; if (c !== 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const h2 = html0.slice(0, a) + seg.split(m[1]).join(m[2]) + html0.slice(a + seg.length);
  if (!suite(h2).length) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; } }
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
