// Thermosys - test du Mode 1 du DESENFUMAGE (IT 246 : 12 renouvellements/h, minimum 1,5 m3/s par local, amenee d'air 0,6)
// Usage (depuis le dossier files) :  node tests\desenfumage_it246_regression.js
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = (MUTSRC || fs.readFileSync(file, 'utf8')).replace(/\r\n/g, '\n');
function grab(h, name) {
  const a = h.indexOf('function ' + name + '('); if (a < 0) return null;
  let i = h.indexOf('{', a), d = 0;
  for (; i < h.length; i++) { if (h[i] === '{') d++; else if (h[i] === '}') { d--; if (d === 0) break; } }
  return h.slice(a, i + 1);
}
function el(v, extra) { return Object.assign({ value: v, style: {}, innerHTML: '', textContent: '' }, extra || {}); }
function runCalc(h, type, S, H, cant, mode) {
  const src = grab(h, '_calcIT246'); if (!src) return null;
  let rows = null;
  const els = {
    dsf1_type: el(type, { options: [{ text: type.split(',')[0] + ' — x' }], selectedIndex: 0 }),
    dsf1_mode: el(mode || 'meca'), dsf1_cantons: el(String(cant || 1)), dsf1_fan: el('')
  };
  const doc = { getElementById: id => els[id] || el('') };
  const win = { lang: 'fr' };
  const f = new Function('document', 'window', '_showResult', src + '; return _calcIT246;');
  f(doc, win, (t, fl, r) => { rows = r.filter(Boolean); })(S, H);
  const get = l => { const r = (rows || []).find(x => x.l_fr === l); return r ? r.v : null; };
  return { canton: get('Débit par canton'), total: get('Débit total installation'), amenee: get("Amenée d'air min") };
}
function runVerif(h, type, S, H, cant) {
  const src = grab(h, 'runVerifIT246'); if (!src) return null;
  const els = {
    verif_it246_table: el(''), verif_it246_nomode: el(''), verif_it246_rows: el(''), verif_it246_bilan: el(''),
    dsf_surface: el(String(S)), dsf_hauteur: el(String(H)), dsf1_cantons: el(String(cant || 1)),
    dsf1_type: el(type), dsf1_mode: el('meca')
  };
  const doc = { getElementById: id => els[id] || el('') };
  new Function('document', 'window', src + '; var _dsfMode=1; runVerifIT246();')(doc, { lang: 'fr' });
  return els.verif_it246_rows.innerHTML.replace(/<[^>]+>/g, '|').replace(/\|+/g, '|');
}
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  ok(!!grab(h, '_calcIT246') && !!grab(h, 'runVerifIT246'), 'fonctions presentes');
  [['bureaux,12,1.0', 'bureaux'], ['erp_m,12,1.0', 'erp_m'], ['erp_l,12,1.0', 'erp_l'], ['erp_r,12,1.0', 'erp_r'], ['erp_w,12,1.0', 'erp_w'], ['hopital,12,1.0', 'hopital']]
    .forEach(p => ok(h.indexOf('value="' + p[0] + '"') > 0, 'option ' + p[1] + ' a 12 vol/h'));
  ok(h.indexOf('value="couloir,6,1.0"') > 0 && h.indexOf('value="parking,6,2.0"') > 0 && h.indexOf('value="igh,6,1.0"') > 0 && h.indexOf('value="industriel,8,1.5"') > 0 && h.indexOf('value="atrium,8,1.5"') > 0, 'autres types non modifies');
  ok(/Bureaux \/ Offices — 12 vol\/h/.test(h) && /Oficinas — 12 ren\/h/.test(h) && /Offices — 12 ACH/.test(h), 'libelles 12 FR/EN/ES');
  ok(!/(Bureaux|Magasins|Hôpital|Enseignement|Salles spectacles)[^"<]{0,60}— [68] vol\/h/.test(h), 'plus de libelle ERP a 6 ou 8');
  /* calcul principal */
  let r = runCalc(h, 'bureaux,12,1.0', 100, 3);
  ok(r && r.canton === '5400 m³/h', 'minimum 1,5 m3/s par local (local de 300 m3) : ' + (r && r.canton));
  ok(r && r.amenee === '3240 m³/h', 'amenee 0,6 x 5400 : ' + (r && r.amenee));
  r = runCalc(h, 'bureaux,12,1.0', 500, 4);
  ok(r && r.canton === '24000 m³/h' && r.amenee === '14400 m³/h', '12 vol/h sur 2000 m3 : ' + (r && r.canton + ' / ' + r.amenee));
  r = runCalc(h, 'erp_m,12,1.0', 200, 3, 3);
  ok(r && r.canton === '7200 m³/h' && r.total === '21600 m³/h', 'trois cantons : ' + (r && r.canton + ' / ' + r.total));
  r = runCalc(h, 'couloir,6,1.0', 100, 3);
  ok(r && r.canton === '1800 m³/h' && r.amenee === '1080 m³/h', 'couloir : sans minimum, 6 vol/h inchange : ' + (r && r.canton));
  r = runCalc(h, 'parking,6,2.0', 100, 3);
  ok(r && r.canton === '3600 m³/h', 'parking inchange : ' + (r && r.canton));
  /* verification imprimable */
  let v = runVerif(h, 'bureaux,12,1.0', 100, 3);
  ok(v && /5400 m³\/h/.test(v), 'verification : minimum 5400 : ' + (v || '').slice(0, 200));
  ok(v && /3240 m³\/h/.test(v) && /60%/.test(v), 'verification : amenee 0,6');
  v = runVerif(h, 'couloir,6,1.0', 100, 3);
  ok(v && /1800 m³\/h/.test(v) && /1080 m³\/h/.test(v), 'verification couloir inchangee');
  /* textes */
  ok(/≈ 60% of extracted flow/.test(h) && /≈ 60 % del caudal extraído/.test(h) && !/≥ 50% of extracted flow/.test(h), 'texte amenee 60 % (EN/ES)');
  ok(/environ 60 % du débit extrait/.test(h) && /about 60% of extract flow/.test(h) && /aproximadamente 60 % del caudal extraído/.test(h) && !/50 % du débit extrait minimum/.test(h), 'liste de controle 60 %');
  ok(/au moins 12 renouvellements d’air par heure et 1,5 m³\/s par local/.test(h) && /at least 12 air changes per hour and 1\.5 m³\/s per room/.test(h) && /al menos 12 renovaciones de aire por hora y 1,5 m³\/s por local/.test(h), 'note IT 246 FR/EN/ES');
  return f;
}
if (MUTSRC) { process.exit(suite(html0).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['bureaux repasse a 6', 'value="bureaux,12,1.0"', 'value="bureaux,6,1.0"'],
  ['magasins repasse a 8', 'value="erp_m,12,1.0"', 'value="erp_m,8,1.0"'],
  ['hopital repasse a 6', 'value="hopital,12,1.0"', 'value="hopital,6,1.0"'],
  ['couloir change', 'value="couloir,6,1.0"', 'value="couloir,12,1.0"'],
  ['minimum retire (calcul)', 'Q_canton = Math.max(Q_canton, 5400);', ';'],
  ['minimum faux (calcul)', 'Q_canton = Math.max(Q_canton, 5400);', 'Q_canton = Math.max(Q_canton, 3600);'],
  ['minimum applique a tous les types', "/^(bureaux|erp_m|erp_l|erp_r|erp_w|hopital)$/.test(typeData[0])", "true"],
  ['amenee revenue a 0,5 (calcul)', 'var Q_amenee = Q_total * 0.6;', 'var Q_amenee = Q_total * 0.5;'],
  ['minimum retire (verification)', 'Qh = Math.max(Qh, 5400 * cantons);', ';'],
  ['amenee revenue a 0,5 (verification)', 'var Qa      = Qh * 0.6;', 'var Qa      = Qh * 0.5;'],
  ['libelle ancien (FR)', 'Bureaux / Offices — 12 vol/h', 'Bureaux / Offices — 6 vol/h'],
  ['texte amenee ancien (ES)', '≈ 60 % del caudal extraído', '≥ 50 % del caudal extraído'],
  ['note IT 246 retiree (EN)', 'at least 12 air changes per hour and 1.5 m³/s per room', 'x'],
  ['liste de controle ancienne', 'environ 60 % du débit extrait', '50 % du débit extrait minimum']
];
let surv = 0;
for (const m of MUT) {
  const c = html0.split(m[1]).length - 1; if (c < 1) { console.log('ANCRE ABSENTE : ' + m[0]); surv++; continue; }
  const r = cp.spawnSync(process.execPath, [__filename, '--mut'], { input: html0.split(m[1]).join(m[2]), encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
