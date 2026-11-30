// Test de non-regression : domaine thermosys.app (OCR CORS, mot de passe oublie, pieds de page)
const fs = require('fs'), path = require('path'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
const h = fs.readFileSync(path.join(__dirname, '..', 'dist/index.html'), 'utf8');
const o = fs.readFileSync(path.join(__dirname, '..', 'api/ocr.js'), 'utf8'), d = fs.readFileSync(path.join(__dirname, '..', 'dist/api/ocr.js'), 'utf8');
t('api/ocr.js identique a dist/api/ocr.js', o === d);
const m = o.match(/const ALLOWED_ORIGIN = (\/.*\/);/); const re = m ? eval(m[1]) : null; t('regex CORS trouvee', !!re);
if (re){
  ['https://www.thermosys.app', 'https://thermosys.app', 'https://thermosys-v3.vercel.app', 'https://thermosys-v3-abc123-x.vercel.app'].forEach(u => t('origine autorisee : ' + u, re.test(u)));
  ['https://thermosys.app.evil.com', 'http://www.thermosys.app', 'https://evilthermosys.app', 'https://thermosys-v3.vercel.app.evil.com', 'https://evil.com'].forEach(u => t('origine refusee : ' + u, !re.test(u)));
}
t('mot de passe oublie : nouveau domaine accepte', h.indexOf("/^(www\\.)?thermosys\\.app$|^thermosys-v3\\.vercel\\.app$/.test(window.location.hostname)") >= 0);
t('plus d\'ancienne adresse dans l\'application', h.indexOf('thermosys-v3.vercel.app/') < 0 && h.indexOf('| thermosys-v3.vercel.app') < 0 && h.indexOf('— thermosys-v3.vercel.app') < 0);
t('QR certificat sur le nouveau domaine', h.indexOf('https://www.thermosys.app/?cert=') >= 0);
console.log('domaine_thermosys_app_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
