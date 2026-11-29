// Test de non-regression : OCR-IA v3 (phrase d'introduction retiree, executee sur la vraie fonction de nettoyage)
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
['api/ocr.js', 'dist/api/ocr.js'].forEach(f => { const p = path.join(root, f); if (!fs.existsSync(p)) return; const s = fs.readFileSync(p, 'utf8');
  const i = s.indexOf('const dedupeOcr'), j = s.indexOf('const cleaned'); t(f + ' fonction trouvee', i > 0 && j > i); if (!(i > 0 && j > i)) return;
  const d = new Function(s.slice(i, j) + ';return dedupeOcr;')();
  t(f + ' ES 1re personne', d('Bas\u00e1ndome en la imagen proporcionada, aqu\u00ed tienes la extracci\u00f3n OCR estricta\nvisible, organizada por sus etiquetas exactas:\n* **MODEL:** RX\n* **KW:** 3') === '* **MODEL:** RX\n* **KW:** 3');
  t(f + ' EN formulation libre', d('After carefully examining the image, this is the full text that I could read:\n* **MODEL:** RX\n* **KW:** 3') === '* **MODEL:** RX\n* **KW:** 3');
  t(f + ' titre conserve', d('ROOM AIR CONDITIONER\n* **MODEL:** RX') === 'ROOM AIR CONDITIONER\n* **MODEL:** RX');
  t(f + ' bloc code retire', d('```text\nA: 1\n```') === 'A: 1'); });
console.log('ocr_langue_v3_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
