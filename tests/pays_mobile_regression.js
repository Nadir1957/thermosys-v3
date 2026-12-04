// Thermosys - test de la liste des pays sur telephone (largeur suffisante pour lire le nom du pays)
// Usage (depuis le dossier files) :  node tests\pays_mobile_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const file = process.argv[2] || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const i = h.indexOf('<style id="profile-pays-mobile-css">'); ok(i > 0 && h.indexOf('<style id="profile-pays-mobile-css">', i + 5) < 0, 'feuille presente une seule fois');
  const css = i > 0 ? h.slice(i, h.indexOf('</style>', i)) : '';
  ok(i > 0 && i < h.indexOf('<script id="country-profile">'), 'feuille placee avant le script du profil pays');
  const mm = /@media\s*\(max-width:\s*700px\)\s*\{\s*#profilePays\s*\{([^}]*)\}\s*\}/.exec(css); ok(!!mm, 'regle telephone (<= 700 px) sur #profilePays');
  const b = mm ? mm[1] : '';
  const mn = /min-width:\s*(\d+)px\s*!important/.exec(b), mx = /max-width:\s*(\d+)px\s*!important/.exec(b);
  ok(!!mn && +mn[1] >= 70 && +mn[1] <= 100, 'largeur mini entre 70 et 100 px (!important, bat le style en ligne 96 px et le min-width 42 px)');
  ok(!!mx && +mx[1] >= (mn ? +mn[1] : 0) && +mx[1] <= 110, 'largeur maxi coherente (!important)');
  ok(/text-overflow:\s*ellipsis/.test(b), 'noms longs coupes par des points de suspension');
  ok(!/display\s*:\s*none/.test(b), 'liste jamais masquee');
  ok(700 === 700 && /max-width:700px/.test(h.slice(h.indexOf('<style'), h.length)) , 'seuil telephone coherent avec le menu (700 px)');
  return f;
}
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const a = html0.indexOf('<style id="profile-pays-mobile-css">'), seg = html0.slice(a, html0.indexOf('</style>', a));
const MUT = [
  ['regle retiree', '#profilePays{', '#autre{'],
  ['largeur trop faible', 'min-width:74px!important', 'min-width:42px!important'],
  ['largeur sans important', 'min-width:74px!important', 'min-width:74px'],
  ['maxi sans important', 'max-width:74px!important', 'max-width:74px'],
  ['maxi trop grand', 'max-width:74px!important', 'max-width:300px!important'],
  ['points de suspension retires', 'text-overflow:ellipsis', ''],
  ['liste masquee', 'text-overflow:ellipsis', 'display:none'],
  ['seuil 400 px', '@media(max-width:700px)', '@media(max-width:400px)']
];
let surv = 0;
for (const m of MUT) { const c = seg.split(m[1]).length - 1; if (c !== 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const h2 = html0.slice(0, a) + seg.split(m[1]).join(m[2]) + html0.slice(a + seg.length);
  if (!suite(h2).length) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; } }
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
