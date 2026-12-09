'use strict';
// Test : fromage affine de la chambre froide (valeurs type Emmental, ASHRAE Refrigeration 2002, tableau 3).
// Usage : node tests\fromage_ashrae2002_regression.js [chemin\index.html]
var fs = require('fs');
var path = require('path');

function verifier(html) {
  var err = [];
  function n(s) { return html.split(s).length - 1; }
  var i = html.indexOf("['cheese', 'dairy',");
  var ligne = i < 0 ? '' : html.slice(i, html.indexOf('\n', i));
  if (!ligne) { err.push('ligne du fromage introuvable'); return err; }
  var m = /\{ a: ([\d.]+), f: ([\d.]+), L: ([\d.]+) \}/.exec(ligne);
  if (!m) err.push('valeurs a / f / L introuvables');
  else {
    // ASHRAE Refrigeration 2002, tableau 3, Swiss : 2,78 / 2,88 / 124 kJ/kg (arrondis 2,8 / 2,9)
    if (Math.abs(parseFloat(m[1]) - 2.78) > 0.05) err.push('chaleur massique au-dessus de la congelation hors Swiss : ' + m[1]);
    if (Math.abs(parseFloat(m[2]) - 2.88) > 0.05) err.push('chaleur massique en dessous hors Swiss : ' + m[2]);
    if (parseFloat(m[3]) !== 124) err.push('chaleur latente : ' + m[3] + ' (attendu 124)');
  }
  if (ligne.indexOf("'Fromage affiné (type Emmental)', 'Ripened cheese (Swiss type)'") < 0) err.push('noms FR/EN du produit');
  if (n('Ripened cheese (Swiss type)') !== 2) err.push('nom EN : ' + n('Ripened cheese (Swiss type)') + ' occurrence(s), attendu 2 (liste + dictionnaire)');
  if (n('"Ripened cheese (Swiss type)": "Queso madurado (tipo Emmental)"') !== 1) err.push('traduction ES du produit');
  if (n('"Ripened cheese":') !== 0) err.push('ancienne cle de dictionnaire presente');
  return err;
}

var fichier = process.argv[2] || path.join(__dirname, '..', 'dist', 'index.html');
var html = fs.readFileSync(fichier, 'utf8');
var ok = true;
var e0 = verifier(html);
if (e0.length) { ok = false; e0.forEach(function (x) { console.log('ECHEC : ' + x); }); }
else console.log('OK : fromage affine conforme (type Emmental, ASHRAE 2002)');

var muts = [
  ['chaleur latente 124 -> 128', function (h) { return h.replace('{ a: 2.8, f: 2.9, L: 124 }', '{ a: 2.8, f: 2.9, L: 128 }'); }],
  ['chaleur au-dessus 2.8 -> 2.1', function (h) { return h.replace('{ a: 2.8, f: 2.9, L: 124 }', '{ a: 2.1, f: 2.9, L: 124 }'); }],
  ['chaleur en dessous 2.9 -> 1.3', function (h) { return h.replace('{ a: 2.8, f: 2.9, L: 124 }', '{ a: 2.8, f: 1.3, L: 124 }'); }],
  ['nom FR sans type', function (h) { return h.replace("'Fromage affiné (type Emmental)'", "'Fromage affiné'"); }],
  ['nom EN sans type', function (h) { return h.replace("'Ripened cheese (Swiss type)'", "'Ripened cheese'"); }],
  ['traduction ES ancienne', function (h) { return h.replace('"Ripened cheese (Swiss type)": "Queso madurado (tipo Emmental)"', '"Ripened cheese": "Queso madurado"'); }],
  ['cle dictionnaire differente', function (h) { return h.replace('"Ripened cheese (Swiss type)": "Queso', '"Ripened cheese (Swiss)": "Queso'); }]
];
muts.forEach(function (mu) {
  var h2 = mu[1](html);
  if (h2 === html) { ok = false; console.log('ECHEC : mutation sans effet : ' + mu[0]); return; }
  if (verifier(h2).length === 0) { ok = false; console.log('ECHEC : mutation non detectee : ' + mu[0]); }
});
if (ok) console.log('OK : ' + muts.length + ' mutations detectees');
process.exit(ok ? 0 : 1);
