// Thermosys - Test de la fiche d'Aide « 19. CHARGE PRO » : ligne « Ciel clair » (modele de Hottel par defaut, ciel « tau » d'ASHRAE facultatif).
// Usage (depuis le dossier files) :  node tests\aide_chargepro_ciel_regression.js     (ou : node tests\aide_chargepro_ciel_regression.js chemin\index.html)
// Codes de sortie : 0 = tout est bon ; 1 = au moins une verification echoue ; 2 = fichier illisible.
// CE QUE CE TEST VERIFIE : la ligne est presente en FR, EN et ES, dans la fiche 19, avant la ligne « Note imprimable », sans promettre de validation ;
//   les textes ne disent pas « valide », « certifie » ni « hors ligne » ; le dictionnaire espagnol traduit exactement la phrase anglaise.
// CE QU'IL NE VERIFIE PAS : le rendu a l'ecran (verifie a la main) ni l'exactitude du modele (autre test : chargepro_tau_regression.js). Chaque mutation doit faire echouer une verification.
'use strict';
const fs = require('fs'), path = require('path');
const htmlFile = process.argv[2] || path.join('dist', 'index.html');
let HTML; try { HTML = fs.readFileSync(htmlFile, 'utf8').replace(/\r\n/g, '\n'); } catch (e) { console.error('Fichier illisible : ' + htmlFile); process.exit(2); }
const FR = "<b>Ciel clair :</b> modèle de Hottel par défaut. Facultatif : collez les 12 valeurs τb et τd de votre station (données ASHRAE) pour utiliser le modèle « tau » d'ASHRAE. Charge complète non comparée à une référence.";
const ENT = "Hottel model by default. Optional: paste the 12 τb and τd values of your station (ASHRAE data) to use the ASHRAE “tau” model. Full load not compared with a reference.";
const EN = "<b>Clear sky:</b> " + ENT;
const ESK = '"' + ENT + '": "modelo de Hottel por defecto. Opcional: pegue los 12 valores de τb y τd de su estación (datos de ASHRAE) para usar el modelo «tau» de ASHRAE. Carga completa no comparada con una referencia."';
function once(h, s) { return h.split(s).length - 1; }
function checks(h) {
  const out = []; const ck = (n, ok) => out.push([n, !!ok]);
  const a = h.indexOf('19. CHARGE PRO'), b = h.indexOf('20. PSYCHRO', a);
  const fiche = a >= 0 && b > a ? h.slice(a, b) : '';
  ck('fiche 19 trouvee', fiche.length > 500);
  ck('ligne FR presente une fois', once(h, FR) === 1);
  ck('ligne FR dans la fiche 19', fiche.indexOf(FR) >= 0);
  ck('ligne FR avant « Note imprimable »', fiche.indexOf(FR) >= 0 && fiche.indexOf(FR) < fiche.indexOf('<b>Note imprimable :</b>'));
  ck('ligne EN presente une fois', once(h, EN) === 1);
  ck('ligne EN dans la fiche 19', fiche.indexOf(EN) >= 0);
  ck('ligne EN avant « Printable note »', fiche.indexOf(EN) >= 0 && fiche.indexOf(EN) < fiche.indexOf('<b>Printable note:</b>'));
  ck('traduction ES de la phrase', once(h, ESK) === 1);
  ck('traduction ES de l\'etiquette « Clear sky: »', once(h, '"Clear sky:": "Cielo despejado:"') === 1);
  ck('aucune promesse de validation ni de mode hors ligne dans les lignes', !/valid[eé]e?\b|certifi|hors ligne|offline/i.test(FR + EN));
  return out;
}
const bad = checks(HTML).filter(c => !c[1]);
const muts = [['sans ligne FR', h => h.split(FR).join('')], ['sans ligne EN', h => h.split(EN).join('')], ['sans phrase ES', h => h.split(ESK).join('"x": "x"')],
  ['sans etiquette ES', h => h.split('"Clear sky:": "Cielo despejado:"').join('"x": "x"')], ['ligne FR deplacee', h => { const L = '&#9679; ' + FR + '<br>\n'; const k = 'Pré-dimensionnement à valider.<br><br>'; return h.split(L).join('').replace(k, k.replace('<br><br>', '<br>\n') + L + '<br>'); }],
  ['mot valide', h => h.split('Charge complète non comparée').join('Charge complète validée')]];
let mbad = [];
for (const [n, f] of muts) { const r = checks(f(HTML)); if (r.every(c => c[1])) mbad.push(n); }
const total = checks(HTML).length;
console.log('aide_chargepro_ciel : ' + (total - bad.length) + '/' + total + ' verifications, ' + (muts.length - mbad.length) + '/' + muts.length + ' mutations detectees');
bad.forEach(c => console.log('  ECHEC : ' + c[0]));
mbad.forEach(n => console.log('  MUTATION NON DETECTEE : ' + n));
process.exit(bad.length || mbad.length ? 1 : 0);
