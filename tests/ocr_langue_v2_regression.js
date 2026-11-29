// Test de non-regression : OCR-IA v2 (accents FR, entete ES, nettoyage de la reponse)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
['api/ocr.js', 'dist/api/ocr.js'].forEach(f => { const p = path.join(root, f); if (!fs.existsSync(p)) return; const s = fs.readFileSync(p, 'utf8');
  t(f + ' intro ES', s.indexOf('Bas[a\u00e1]ndose') >= 0); t(f + ' bloc code', s.indexOf('```[A-Za-z]*') >= 0); });
const h = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
t('FR Extraction des donn\u00e9es', h.indexOf('data-fr="Extraction des donn\u00e9es"') >= 0);
t('FR RESULTAT DE L ANALYSE', h.indexOf('R\u00c9SULTAT DE L\'ANALYSE') >= 0);
t('entete ES', h.indexOf('Estaci\u00f3n de trabajo de ingenier\u00eda HVAC') >= 0);
console.log('ocr_langue_v2_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
