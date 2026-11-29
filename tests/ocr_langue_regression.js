// Test de non-regression : OCR-IA en 3 langues (verifie les fichiers, sans appeler Gemini)
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const root = path.join(__dirname, '..'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
['api/ocr.js', 'dist/api/ocr.js'].forEach(f => {
  const p = path.join(root, f); if (!fs.existsSync(p)) return;
  const s = fs.readFileSync(p, 'utf8');
  t(f + ' prompts_es', /const prompts_es = \{/.test(s));
  ['extract','diagnose','conform','translate','barcode','qrcode'].forEach(m => t(f + ' es.' + m, new RegExp('prompts_es = \\{[\\s\\S]*?' + m + ':\\s*\'[^\']*espa\u00f1ol').test(s)));
  t(f + ' selection es', s.indexOf("(lang === 'es') ? prompts_es") >= 0);
  t(f + ' dedupe Etiqueta/Valor', s.indexOf('Label|Etiqueta') >= 0 && s.indexOf('Valeur|Value|Valor') >= 0);
  const tmp = path.join(os.tmpdir(), 'ocr_t_' + Date.now() + '.mjs'); fs.writeFileSync(tmp, s, 'utf8');
  t(f + ' syntaxe', cp.spawnSync(process.execPath, ['--check', tmp]).status === 0); fs.unlinkSync(tmp);
});
const h = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
t('client envoie es', h.indexOf("lang: ((window.I18N3&&I18N3.ov&&I18N3.ov())?'es':lang)") >= 0);
t('client __ocr3', h.indexOf('function __ocr3(') >= 0 && h.indexOf('Análisis de Gemini en curso') >= 0);
const a = path.join(root, 'api/ocr.js'), b = path.join(root, 'dist/api/ocr.js');
if (fs.existsSync(a) && fs.existsSync(b)) t('api/ocr.js identique a dist/api/ocr.js', fs.readFileSync(a, 'utf8') === fs.readFileSync(b, 'utf8'));
console.log('ocr_langue_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
