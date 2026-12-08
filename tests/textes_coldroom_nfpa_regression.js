'use strict';
// Test : textes chambre froide (valeurs tabulees / Siebel) et aide NFPA 92 (terme + 0,0018 Qc).
// Usage : node tests\textes_coldroom_nfpa_regression.js [chemin\index.html]
var fs = require('fs');
var path = require('path');

function verifier(html) {
  var err = [];
  function compte(s) { return html.split(s).length - 1; }
  function exige(s, n, nom) { if (compte(s) !== n) err.push(nom + ' : ' + compte(s) + ' occurrence(s), attendu ' + n); }
  function interdit(s, nom) { if (compte(s) !== 0) err.push(nom + ' : ancien texte encore present'); }

  // Chambre froide : les anciens textes ne doivent plus dire que tout vient de Siebel
  interdit('chaleurs massiques par les formules de Siebel ;', 'FR note');
  interdit('specific heats by Siebel formulas; fluid', 'EN note');
  interdit('calores específicos según las fórmulas de Siebel; propiedades', 'ES note');
  interdit('Chaleurs massiques calculées par les formules de Siebel à partir', 'FR methode');
  interdit('Specific heats from Siebel formulas based on water content.', 'EN methode');
  interdit('Calores específicos según las fórmulas de Siebel basadas', 'ES methode');
  interdit('chaleur du produit (Siebel)', 'FR liste tests');
  interdit('product heat (Siebel)', 'EN liste tests');
  interdit('calor del producto (Siebel)', 'ES liste tests');

  // Nouveaux textes : la cle du dictionnaire EN doit etre identique au texte du code (2 occurrences)
  exige('specific heats from tabulated values per product when they exist, otherwise Siebel formulas; fluid', 2, 'EN note (code + dictionnaire)');
  exige('chaleurs massiques par valeurs tabulées du produit quand elles existent, sinon par les formules de Siebel ;', 1, 'FR note');
  exige('calores específicos por valores tabulados del producto cuando existen, si no por las fórmulas de Siebel; propiedades', 1, 'ES note');
  exige('Specific heats: tabulated values per product when they exist, otherwise Siebel formulas based on water content.', 2, 'EN methode (code + dictionnaire)');
  exige('Chaleurs massiques : valeurs tabulées du produit quand elles existent, sinon formules de Siebel à partir de la teneur en eau.', 1, 'FR methode');
  exige('Calores específicos: valores tabulados del producto cuando existen, si no fórmulas de Siebel basadas en el contenido de agua.', 1, 'ES methode');
  exige('chaleur du produit (valeurs tabulées et Siebel)', 1, 'FR liste tests');
  exige('product heat (tabulated values and Siebel)', 1, 'EN liste tests');
  exige('calor del producto (valores tabulados y Siebel)', 1, 'ES liste tests');

  // NFPA 92 : l'aide doit porter la meme formule que le code
  exige('Mp = 0.071 × Qc^(1/3) × z^(5/3) + 0.0018 × Qc</div>', 1, 'NFPA aide formule');
  exige('Qc = 0.7 × Q', 1, 'NFPA aide Qc');
  exige('Mp = 0.032 × Qc^(3/5) × z', 1, 'NFPA aide zone flamme');
  interdit('Mp = 0.071 × Q^(1/3) × z^(5/3)</div>', 'NFPA ancienne formule');

  // Coherence avec le code de calcul
  var i = html.indexOf('function _calcNFPA92');
  var code = i < 0 ? '' : html.slice(i, i + 3000);
  var m = /Mp = (0\.\d+) \* Math\.pow\(Qc, 1\/3\) \* Math\.pow\(z, 5\/3\) \+ (0\.\d+) \* Qc;/.exec(code);
  if (!m) { err.push('NFPA code : formule introuvable'); }
  else {
    var a = html.indexOf('Mp = ' + m[1] + ' × Qc^(1/3) × z^(5/3) + ' + m[2] + ' × Qc</div>');
    if (a < 0) err.push('NFPA aide differente du code (coefficients ' + m[1] + ' et ' + m[2] + ')');
  }
  var z = /Mp = (0\.\d+) \* Math\.pow\(Qc, 3\/5\) \* z;/.exec(code);
  if (!z) err.push('NFPA code : zone flamme introuvable');
  else if (html.indexOf('Mp = ' + z[1] + ' × Qc^(3/5) × z') < 0) err.push('NFPA aide zone flamme differente du code');
  return err;
}

var fichier = process.argv[2] || path.join(__dirname, '..', 'dist', 'index.html');
var html = fs.readFileSync(fichier, 'utf8');
var ok = true;
var e0 = verifier(html);
if (e0.length) { ok = false; e0.forEach(function (x) { console.log('ECHEC : ' + x); }); }
else console.log('OK : ' + 'textes chambre froide et NFPA 92 conformes');

// Mutations : le test doit detecter chacune
var muts = [
  ['aide NFPA sans 0.0018', function (h) { return h.replace('+ 0.0018 × Qc</div>', '</div>'); }],
  ['aide NFPA coefficient 0.071 -> 0.07', function (h) { return h.replace('Mp = 0.071 × Qc^(1/3)', 'Mp = 0.07 × Qc^(1/3)'); }],
  ['aide zone flamme 0.032 -> 0.03', function (h) { return h.replace('Mp = 0.032 × Qc^(3/5)', 'Mp = 0.03 × Qc^(3/5)'); }],
  ['retour ancien texte FR note', function (h) { return h.replace('chaleurs massiques par valeurs tabulées du produit quand elles existent, sinon par les formules de Siebel ;', 'chaleurs massiques par les formules de Siebel ;'); }],
  ['cle dictionnaire EN modifiee', function (h) { var k = 'Specific heats: tabulated values per product when they exist, otherwise Siebel formulas based on water content.'; var j = h.lastIndexOf(k); return h.slice(0, j) + 'Specific heats: tabulated values.' + h.slice(j + k.length); }],
  ['ES methode ancien texte', function (h) { return h.replace('Calores específicos: valores tabulados del producto cuando existen, si no fórmulas de Siebel basadas en el contenido de agua.', 'Calores específicos según las fórmulas de Siebel basadas en el contenido de agua.'); }],
  ['liste tests ancien texte EN', function (h) { return h.replace('product heat (tabulated values and Siebel)', 'product heat (Siebel)'); }],
  ['code NFPA sans 0.0018', function (h) { var i = h.indexOf('function _calcNFPA92'); var j = h.indexOf('+ 0.0018 * Qc;', i); return h.slice(0, j) + '+ 0.0019 * Qc;' + h.slice(j + 14); }]
];
muts.forEach(function (mu) {
  var h2 = mu[1](html);
  if (h2 === html) { ok = false; console.log('ECHEC : mutation sans effet : ' + mu[0]); return; }
  if (verifier(h2).length === 0) { ok = false; console.log('ECHEC : mutation non detectee : ' + mu[0]); }
});
if (ok) console.log('OK : ' + muts.length + ' mutations detectees');
process.exit(ok ? 0 : 1);
