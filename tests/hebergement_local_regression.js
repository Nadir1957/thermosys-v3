// Thermosys - test "bibliotheques hebergees" : plus aucune requete vers Cloudflare, jsDelivr ni qrserver ; QR code genere dans l'application
// Usage (depuis le dossier files) :  node tests\hebergement_local_regression.js
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process'), crypto = require('crypto');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = (MUTSRC || fs.readFileSync(file, 'utf8')).replace(/\r\n/g, '\n');
const VDIR = path.join(path.dirname(path.resolve(file)), 'vendor');
const SHA = { 'jspdf.umd.min.js': '98ccf17aa10c20bb1301762618fcc9b6ab3a4e7f26b6071d64d0b41154df3875', 'html2canvas.min.js': 'e87e550794322e574a1fda0c1549a3c70dae5a93d9113417a429016838eab8cb', 'supabase.js': '41d8bb734a812c41b876a55beb410fe817b5f3910effa2c0cae5199efdd1e474', 'qrcode.js': '79ec86f82856005b1c887905cfccfcfbec3821ca61c7fd5a952faa5f778f791c' };
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  ['cdnjs.cloudflare.com', 'cdn.jsdelivr.net', 'api.qrserver.com', 'qrcodejs'].forEach(x => ok(h.indexOf(x) < 0, 'adresse externe presente : ' + x));
  const hosts = Array.from(new Set((h.match(/https?:\/\/[a-zA-Z0-9.\-]+/g) || []).map(u => u.replace(/^https?:\/\//, ''))));
  const allowed = ['climate.onebuilding.org', 'qltwswtiyzhzwihzjkwb.supabase.co', 'www.thermosys.app', 'www.w3.org'];
  hosts.forEach(x => ok(allowed.indexOf(x) >= 0, 'adresse externe inattendue : ' + x));
  const i1 = h.indexOf('<script src="/vendor/jspdf.umd.min.js">'), i2 = h.indexOf('<script src="/vendor/html2canvas.min.js">'), i3 = h.indexOf('<script src="/vendor/supabase.js">'), i4 = h.indexOf('<script src="/vendor/qrcode.js">'), i5 = h.indexOf('<script id="qr-local">');
  ok(i1 > 0 && i2 > i1 && i3 > i2 && i4 > i3 && i5 > i4 && i5 < h.indexOf('<style id="authflash">'), 'cinq balises locales dans l\'ordre, avant authflash');
  ok(h.split('"/vendor/jspdf.umd.min.js"').length - 1 === 6 && h.split('"/vendor/html2canvas.min.js"').length - 1 === 6, 'jsPDF et html2canvas : 6 emplacements chacun (en-tete + 5 fenetres PDF)');
  ok(h.indexOf('_0x4a8987(0x92d)') < 0, 'bibliotheque externe de la fenetre du certificat retiree');
  ok(h.indexOf('_thermosysQrPng(decodeURIComponent(_0xe25b3f))') > 0, 'QR de la fenetre du certificat : genere localement');
  ok(h.indexOf('qrImg&&/^data:image/.test(qrImg.src)') > 0 && h.indexOf('var qrUrl=') < 0 && h.indexOf('fetch(qrUrl)') < 0, 'QR du PDF : lu dans l\'image locale, plus de requete');
  ok(h.indexOf("qrcode(0,'H')") > 0, 'correction d\'erreur H');
  /* fichiers heberges */
  Object.keys(SHA).forEach(n => { const p = path.join(VDIR, n); let hs = ''; try { hs = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); } catch (e) {} ok(hs === SHA[n], 'fichier vendor/' + n + ' absent ou modifie'); });
  ok(fs.existsSync(path.join(VDIR, 'LICENSES.txt')), 'vendor/LICENSES.txt present');
  const vj = path.join(path.dirname(path.resolve(file)), 'vercel.json');
  try { const j = JSON.parse(fs.readFileSync(vj, 'utf8')); const src = j.builds.map(b => b.src);
    ['vendor/jspdf.umd.min.js', 'vendor/html2canvas.min.js', 'vendor/supabase.js', 'vendor/qrcode.js', 'vendor/LICENSES.txt'].forEach(x => ok(src.indexOf(x) >= 0, 'vercel.json : ' + x + ' absent de builds'));
    ok(src.indexOf('index.html') >= 0 && src.indexOf('api/ocr.js') >= 0 && src.indexOf('sw.js') >= 0, 'vercel.json : anciennes entrees conservees'); } catch (e) { ok(false, 'vercel.json illisible : ' + e.message); }
  /* QR : script reel + bibliotheque reelle + canevas simule */
  const a = h.indexOf('<script id="qr-local">'); const s = a < 0 ? '' : h.slice(a, h.indexOf('</script>', a)).replace(/^<script[^>]*>/, '');
  try { new Function(s); } catch (e) { ok(false, 'script qr-local : syntaxe invalide'); }
  let qrlib = null; try { qrlib = new Function(fs.readFileSync(path.join(VDIR, 'qrcode.js'), 'utf8') + ';return qrcode;')(); } catch (e) { ok(false, 'qrcode.js illisible'); }
  const rects = [], fills = []; let size = 0;
  const canvas = { set width(v) { size = v; }, set height(v) { }, getContext: () => ({ set fillStyle(v) { fills.push(v); }, fillRect: (x, y, w, hh) => rects.push([x, y, w, hh]) }), toDataURL: t => 'data:' + t + ';base64,STUB' };
  const win = {}; const doc = { createElement: t => canvas };
  try { new Function('window', 'document', 'qrcode', s)(win, doc, qrlib); } catch (e) { ok(false, 'execution qr-local : ' + e.message); }
  ok(typeof win._thermosysQrPng === 'function', 'fonction _thermosysQrPng exposee');
  if (typeof win._thermosysQrPng === 'function' && qrlib) {
    const url = 'https://www.thermosys.app/?cert=TS-2026-12345';
    const out = win._thermosysQrPng(url);
    ok(out === 'data:image/png;base64,STUB', 'QR : image PNG renvoyee');
    const q = qrlib(0, 'H'); q.addData(url); q.make(); const n = q.getModuleCount(); let dark = 0; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) dark++;
    ok(rects.length === dark + 1, 'QR : un carre par module sombre (' + (rects.length - 1) + ' pour ' + dark + ')');
    ok(fills.indexOf('#ffffff') >= 0 && fills.indexOf('#1A3A5A') >= 0, 'QR : couleurs 1A3A5A sur blanc');
    const cell = rects[1] ? rects[1][2] : 0; const minX = Math.min.apply(null, rects.slice(1).map(r => r[0])), minY = Math.min.apply(null, rects.slice(1).map(r => r[1]));
    ok(cell >= 4 && minX >= 2 * cell && minY >= 2 * cell, 'QR : marge d\'au moins 2 modules');
    ok(size === (n + 4) * cell, 'QR : taille du canevas coherente');
    const w2 = {}; new Function('window', 'document', 'qrcode', s)(w2, doc, undefined);
    ok(/^data:image\/gif;base64,/.test(w2._thermosysQrPng('x')), 'QR : image de secours si la bibliotheque manque');
  }
  return f;
}
if (MUTSRC) { process.exit(suite(html0).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['jsPDF externe', '"/vendor/jspdf.umd.min.js"', '"https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"'],
  ['html2canvas externe', '"/vendor/html2canvas.min.js"', '"https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"'],
  ['supabase externe', '"/vendor/supabase.js"', '"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js"'],
  ['qrserver revenu', '<script id="qr-local">', '<script id="qr-local">/*api.qrserver.com*/'],
  ['qrcodejs revenu', '_0x4a8987(0x71c)+_0x4a8987(0x12b6)', '_0x4a8987(0x71c)+_0x4a8987(0x92d)+_0x4a8987(0x12b6)'],
  ['fonction QR renommee', 'window._thermosysQrPng=function(text){', 'window._x=function(text){'],
  ['couleur du QR', "g.fillStyle='#1A3A5A'", "g.fillStyle='#000000'"],
  ['correction d\'erreur', "qrcode(0,'H')", "qrcode(0,'L')"],
  ['marge supprimee', 'm=2, cell=', 'm=0, cell='],
  ['PDF sans image locale', '/^data:image/.test(qrImg.src)', 'false'],
  ['requete du PDF revenue', 'var qrImg=document.querySelector("#qrcode img");', 'var qrUrl=1;fetch(qrUrl);var qrImg=document.querySelector("#qrcode img");'],
  ['balise QR retiree', '<script src="/vendor/qrcode.js"></script>', ''],
  ['adresse inattendue', '<script id="qr-local">', '<script id="qr-local">/*https://exemple.org*/']
];
let surv = 0;
for (const m of MUT) {
  const c = html0.split(m[1]).length - 1; if (c < 1) { console.log('ANCRE ABSENTE : ' + m[0]); surv++; continue; }
  const r = cp.spawnSync(process.execPath, [__filename, '--mut', file], { input: html0.split(m[1]).join(m[2]), encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
