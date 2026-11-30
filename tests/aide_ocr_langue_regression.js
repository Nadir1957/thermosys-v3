// Test de non-regression : AIDE OCR + voix RAPPORT OCR en 3 langues
const fs = require('fs'), path = require('path'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
const h = fs.readFileSync(path.join(__dirname, '..', 'dist/index.html'), 'utf8');
t('AIDE FR', h.indexOf('Langue de la r\u00e9ponse :') >= 0); t('AIDE EN', h.indexOf('Response language:') >= 0);
t('AIDE ES', h.indexOf('Idioma de la respuesta:') >= 0);
t('voix FR', h.indexOf('vérifiez toujours le résultat sur la plaque') >= 0);
t('voix EN', h.indexOf('always check the result against the nameplate') >= 0);
t('voix ES', h.indexOf('compruebe siempre el resultado con la placa') >= 0);
console.log('aide_ocr_langue_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
