// Thermosys - ecart de la loi de COP a charge partielle face a la fiche constructeur du Carrier 50VR-A36
// Usage : node tests\carrier_ecart_regression.js [dist\index.html]
// Donnees : Carrier, Product Data 50VR-A,C (pompe a chaleur monobloc a deux etages, R-410A), unite taille 36 (3 tonnes),
// refroidissement, air interieur 80 F sec / 67 F humide : pages 19 (etage haut, 1200 CFM) et 21 (etage bas, 900 CFM).
// Puissance totale (kBtu/h) et puissance electrique totale du systeme (kW, ventilateur interieur compris).
'use strict';
var fs = require('fs'), path = require('path');
var f = process.argv[2] || path.join(__dirname, '..', 'dist', 'index.html');
var H = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
var F = [85, 95, 105, 115];                       // air exterieur en F (29 a 46 C)
var CH = [36.97, 34.00, 31.02, 28.01], PH = [2.63, 2.83, 3.05, 3.30];   // etage haut
var CL = [26.37, 24.54, 22.65, 20.65], PL = [1.74, 1.94, 2.15, 2.40];   // etage bas
function cnt(h, x) { return h.split(x).length - 1; }
function getLaw(h) {
  var m = /function copFactor\(T, plr\) \{[\s\S]*?\n  \}/.exec(h);
  if (!m) return null;
  return new Function(m[0] + '; return copFactor;')();
}
function calc(h) {
  var law = getLaw(h); if (!law) return null;
  var cop0 = CH[1] / (PH[1] * 3.412), mn = 1e9, mx = -1e9, pmin = 1e9, pmax = -1e9;
  F.forEach(function (tf, i) {
    var T = (tf - 32) / 1.8, plr = CL[i] / CH[i], copU = CL[i] / (PL[i] * 3.412);
    var e = 100 * (cop0 * law(T, plr) / copU - 1);
    mn = Math.min(mn, e); mx = Math.max(mx, e); pmin = Math.min(pmin, plr); pmax = Math.max(pmax, plr);
  });
  return { mn: mn, mx: mx, pmin: pmin, pmax: pmax };
}
var NEW = [
  ['l’écart est de −8 % à +2 % (étage bas, air extérieur de 29 à 46 °C, fiche produit publique)', 2],
  ['the deviation is −8 % to +2 % (low stage, outdoor air 29 to 46 °C, public product data sheet)', 2],
  ['la desviación es de −8 % a +2 % (etapa baja, aire exterior de 29 a 46 °C, ficha de producto pública)', 1],
  ['charge 0,71 à 0,74, étage bas, air extérieur de 29 à 46 °C, fiche produit publique), le code donne un écart de −8 % à +2 %', 1],
  ['load 0.71 to 0.74, low stage, outdoor air 29 to 46 °C, public product data sheet), the code deviates by −8 % to +2 %', 1],
  ['carga 0,71 a 0,74, etapa baja, aire exterior de 29 a 46 °C, ficha de producto pública), el código desvía de −8 % a +2 %', 1]
];
var OLD = ['l’écart est de −7 % à +1 %', 'the deviation is −7 % to +1 %', 'la desviación es de −7 % a +1 %', 'charge 0,70 à 0,74', 'load 0.70 to 0.74', 'carga 0,70 a 0,74'];
function fails(h) {
  var r = [];
  NEW.forEach(function (x, i) { if (cnt(h, x[0]) !== x[1]) r.push('texte ' + (i + 1) + ' : ' + cnt(h, x[0]) + ' fois au lieu de ' + x[1]); });
  OLD.forEach(function (x, i) { if (cnt(h, x) !== 0) r.push('ancien texte ' + (i + 1) + ' encore present'); });
  var c = calc(h);
  if (!c) r.push('fonction copFactor introuvable');
  else {
    if (Math.round(c.mn) !== -8) r.push('ecart minimal calcule ' + c.mn.toFixed(2) + ' % : publie -8 %');
    if (Math.round(c.mx) !== 2) r.push('ecart maximal calcule ' + c.mx.toFixed(2) + ' % : publie +2 %');
    if (c.pmin.toFixed(2) !== '0.71' || c.pmax.toFixed(2) !== '0.74') r.push('charge de l etage bas ' + c.pmin.toFixed(2) + ' a ' + c.pmax.toFixed(2) + ' : publie 0,71 a 0,74');
  }
  return r;
}
var b = fails(H);
if (b.length) { console.log(b.map(function (x) { return 'ECHEC : ' + x; }).join('\n')); process.exit(1); }
var MUT = [
  ['coefficient temperature modifie', '1 - 0.025 * (T - 35)', '1 - 0.03 * (T - 35)'],
  ['palier de charge modifie', 'plr >= 0.75 ? 1 : plr >= 0.5 ? 1 + 0.15', 'plr >= 0.75 ? 1 : plr >= 0.5 ? 1 + 0.25'],
  ['texte FR remis a -7 / +1', 'l’écart est de −8 % à +2 % (étage bas', 'l’écart est de −7 % à +1 % (étage bas'],
  ['texte EN remis a -7 / +1', 'the deviation is −8 % to +2 % (low stage', 'the deviation is −7 % to +1 % (low stage'],
  ['limites FR remises a 0,70', 'charge 0,71 à 0,74, étage bas', 'charge 0,70 à 0,74, étage bas']
];
var s = [];
MUT.forEach(function (m) { if (cnt(H, m[1]) < 1) { s.push(m[0] + ' (point d accroche absent)'); return; } if (fails(H.split(m[1]).join(m[2])).length === 0) s.push(m[0]); });
if (s.length) { console.log('MUTATION NON DETECTEE : ' + s.join(', ')); process.exit(1); }
var c = calc(H);
console.log('carrier_ecart_regression : ' + (NEW.length + OLD.length + 3) + ' verifications, ' + MUT.length + ' mutations detectees (ecart calcule ' + c.mn.toFixed(1) + ' % a ' + (c.mx >= 0 ? '+' : '') + c.mx.toFixed(1) + ' %)');
