// Thermosys - OCR : le contenu recu doit etre un PDF ou une image reconnue par sa signature (premiers octets), avant le quota et avant tout traitement.
// Usage (depuis files) : node tests\ocr_format_regression.js
'use strict';
var fs = require('fs');
function cnt(h, x) { return h.split(x).length - 1; }
function lire(p) { return fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n'); }
var F = ['api/ocr.js', 'dist/api/ocr.js'].filter(function (p) { return fs.existsSync(p); });
if (F.length !== 2) { console.log('ECHEC : api/ocr.js et dist/api/ocr.js doivent exister tous les deux'); process.exit(1); }
var A = lire(F[0]), B = lire(F[1]);
function fn(s) {
  var m = /function detectOcrMime\(b\) \{[\s\S]*?\n\}\n/.exec(s);
  return m ? new Function(m[0] + '; return detectOcrMime;')() : null;
}
function pad(a) { var b = Buffer.alloc(64); Buffer.from(a).copy(b); return b; }
function asc(t) { return Buffer.from(t, 'latin1'); }
var OKS = [
  ['jpeg', pad([0xFF, 0xD8, 0xFF, 0xE0, 0, 16, 74, 70, 73, 70]), 'image/jpeg'],
  ['png', pad([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 13]), 'image/png'],
  ['gif', pad(asc('GIF89a\x01\x00\x01\x00')), 'image/gif'],
  ['webp', pad(Buffer.concat([asc('RIFF'), Buffer.from([1, 2, 3, 4]), asc('WEBPVP8 ')])), 'image/webp'],
  ['pdf', pad(asc('%PDF-1.7\n%')), 'application/pdf'],
  ['heic', pad(Buffer.concat([Buffer.from([0, 0, 0, 24]), asc('ftypheic')])), 'image/heic'],
  ['heif', pad(Buffer.concat([Buffer.from([0, 0, 0, 24]), asc('ftypmif1')])), 'image/heif']
];
var KOS = [
  ['svg', pad(asc('<svg xmlns="http://www.w3.org/2000/svg" width="10"><image href="http://x/"/></svg>'))],
  ['html', pad(asc('<!DOCTYPE html><html><script>alert(1)</script>'))],
  ['zip', pad(asc('PK\x03\x04\x14\x00\x00\x00'))],
  ['exe', pad(asc('MZ\x90\x00\x03\x00\x00\x00'))],
  ['wav', pad(Buffer.concat([asc('RIFF'), Buffer.from([1, 2, 3, 4]), asc('WAVEfmt ')]))],
  ['mp4', pad(Buffer.concat([Buffer.from([0, 0, 0, 24]), asc('ftypisom')]))],
  ['texte', pad(asc('bonjour, ceci est un texte'))],
  ['zeros', Buffer.alloc(64)],
  ['octet FF seul', pad([0xFF, 0x00, 0x00, 0x00])],
  ['PNG incomplet', pad([0x89, 0x50, 0x4E, 0x47, 0x00, 0x00, 0x00, 0x00])],
  ['trop court', Buffer.from([0xFF, 0xD8, 0xFF])],
  ['vide', Buffer.alloc(0)],
  ['pdf precede d un espace', pad(asc(' %PDF-1.7'))]
];
function fails(s) {
  var r = [], d = fn(s);
  if (!d) return ['fonction detectOcrMime introuvable'];
  OKS.forEach(function (o) { var v = d(o[1]); if (v !== o[2]) r.push('type ' + o[0] + ' : ' + v + ' au lieu de ' + o[2]); });
  KOS.forEach(function (o) { var v = d(o[1]); if (v !== null) r.push('refus attendu pour ' + o[0] + ' : ' + v); });
  if (d(null) !== null) r.push('valeur nulle acceptee');
  if (cnt(s, 'THERMOSYS_OCR_FORMAT_V1') !== 2) r.push('reperes du controle de format (2 attendus)');
  if (cnt(s, "const _kind = detectOcrMime(Buffer.from(String(_b64 || '').slice(0, 64), 'base64'));") !== 1) r.push('appel de detectOcrMime');
  if (cnt(s, 'if (!_kind)') !== 1) r.push('refus si le format est inconnu');
  if (cnt(s, "code: 'format_invalid'") !== 1) r.push('code format_invalid');
  if (cnt(s, "processedMime   = _kind;") !== 1) r.push('type de repli pris sur la signature');
  if (cnt(s, "processedMime   = mimeType") !== 0) r.push('type annonce par le client encore utilise');
  var a = s.indexOf('if (rateLimited(uid))'), k = s.indexOf('const _kind = detectOcrMime('), q = s.indexOf("supaRpc('consommer_quota_ocr'"), b = s.indexOf('const base64Input =');
  if (!(a > 0 && a < k && k < q && q < b)) r.push('ordre : limite courte, controle du format, quota, traitement image');
  return r;
}
var bad = fails(A);
if (A !== B) bad.push('api/ocr.js et dist/api/ocr.js differents');
if (bad.length) { console.log(bad.map(function (x) { return 'ECHEC : ' + x; }).join('\n')); process.exit(1); }
var MUT = [
  ['pdf retire', function (s) { return s.replace("if (s(0, 5) === '%PDF-') return 'application/pdf';", ''); }],
  ['heic retire', function (s) { return s.replace("return 'image/heic';", "return null;"); }],
  ['svg accepte', function (s) { return s.replace("if (s(0, 6) === 'GIF87a'", "if (s(0, 4) === '<svg') return 'image/svg+xml'; if (s(0, 6) === 'GIF87a'"); }],
  ['jpeg trop large', function (s) { return s.replace('b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF', 'b[0] === 0xFF'); }],
  ['controle toujours accepte', function (s) { return s.replace("const _kind = detectOcrMime(Buffer.from(String(_b64 || '').slice(0, 64), 'base64'));", "const _kind = 'image/jpeg';"); }],
  ['controle apres le quota', function (s) { var i = s.indexOf('// THERMOSYS_OCR_FORMAT_V1 : le contenu'), j = s.indexOf('// THERMOSYS_OCR_QUOTA_V2 : quota journalier par compte'); if (i < 0 || j < 0 || i > j) return s; var blk = s.slice(i, j); return s.slice(0, i) + s.slice(j).replace('const base64Input =', blk + 'const base64Input ='); }],
  ['repli sur le type annonce', function (s) { return s.replace("processedMime   = _kind;", "processedMime   = mimeType || 'image/jpeg';"); }]
];
var miss = [];
MUT.forEach(function (m) { var s2 = m[1](A); if (s2 === A || fails(s2).length === 0) miss.push(m[0]); });
if (miss.length) { console.log('MUTATION NON DETECTEE : ' + miss.join(', ')); process.exit(1); }
console.log('ocr_format_regression : ' + (OKS.length + KOS.length + 9) + ' verifications, ' + MUT.length + ' mutations detectees');
