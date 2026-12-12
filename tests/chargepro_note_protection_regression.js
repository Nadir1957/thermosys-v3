// Thermosys - CHARGE PRO : note « Protection interieure » (ecran, Aide, FR/EN/ES) et verification chiffree de ce qu'elle affirme.
// Usage : node tests\chargepro_note_protection_regression.js [dist\index.html]
// Ce que la note affirme, et ce que ce test verifie dans le moteur reel :
//   (1) l'energie solaire de la journee baisse avec un store (moins de 20 % d'energie en moins = echec) ;
//   (2) dans un local a parois lourdes la charge de pointe baisse tres peu (moins de 5 % d'ecart avec/sans store) ;
//   (3) dans un local leger la pointe baisse davantage (au moins 20 %).
// Si le moteur change et que l'une de ces phrases cesse d'etre vraie, ce test echoue : il faut alors corriger la note.
// Ne verifie pas le rendu a l'ecran. Mutations volontaires : chacune doit faire echouer au moins une verification.
'use strict';
const fs = require('fs'), path = require('path');
const htmlFile = process.argv[2] || path.join('dist', 'index.html');
let html; try { html = fs.readFileSync(htmlFile, 'utf8').replace(/\r\n/g, '\n'); } catch (e) { console.error('Fichier illisible : ' + htmlFile); process.exit(2); }
const o = '<script id="chargepro-module">', a = html.indexOf(o); if (a < 0) { console.error('Module CHARGE PRO introuvable'); process.exit(2); }
const CODE = html.slice(a + o.length, html.indexOf('</script>', a));
function load(code) { const w = {}; try { new Function('window', code)(w); } catch (e) { return null; } return w.CLE || null; }
const TAUB = [0.453, 0.452, 0.507, 0.548, 0.557, 0.664, 0.689, 0.629, 0.57, 0.588, 0.532, 0.492], TAUD = [2.143, 2.156, 2.022, 1.957, 1.975, 1.765, 1.717, 1.845, 1.981, 1.89, 1.995, 2.05];
const gyp = { k: 0.16, rho: 800, cp: 1090 }, conc = { k: 1.4, rho: 2100, cp: 840 };
function room(light) {
  const inner = light ? [Object.assign({ d: 0.0125 }, gyp)] : [Object.assign({ d: 0.10 }, conc)];
  const extL = light ? [{ d: 0.05, k: 0.04, rho: 30, cp: 1400 }, Object.assign({ d: 0.0125 }, gyp)] : [{ d: 0.05, k: 0.04, rho: 30, cp: 1400 }, { d: 0.20, k: 1.7, rho: 2300, cp: 900 }];
  const ad = (t, A) => ({ type: t, adj: 'int', area: A, abs: 0.6, layers: inner });
  return { lat: 19.089, alt: 11, Ti: 24, Tmax: 34, dtr: 6, Wout: 0.017, Wi: 0.017, month: 7, day: 21, clear: 1, Vroom: 60, climate: 'tropical', tau: { b: TAUB, d: TAUD }, rhoG: 0.2, floorBeam: 0.5,
    surfaces: [ad('floor', 20), ad('roof', 20), ad('wall', 12), ad('wall', 12), ad('wall', 15), { type: 'wall', adj: 'ext', area: 9, az: 270, tilt: 90, abs: 0.6, layers: extL }],
    windows: [{ area: 6, az: 270, tilt: 90, U: 2.8, shgc: 0.7, iac: 1, fr: 0 }] };
}
function run(C, c) { const r = C.runDay(c, { nsub: 4 }).hours.map(h => h.sens - h.comp.vent); return { pk: Math.max(...r), E: r.reduce((s, x) => s + x, 0) }; }
const pair = (C, light) => { const a = run(C, room(light)), c = room(light); c.windows[0].iac = 0.60; return { sans: a, avec: run(C, c) }; };

const FR_NOTE = 'Protection intérieure (store, rideau)', EN_NOTE = 'Inside shading (blind, curtain)', ES_NOTE = 'Protección interior (estor, cortina)';
function suite(C, H, log) {
  let ok = 0, ko = 0; const chk = (c, m) => { if (c) ok++; else { ko++; if (log) console.log('  ECHEC  ' + m); } };
  try {
    // textes
    const cm = (() => { const a = H.indexOf(o); return H.slice(a, H.indexOf('</script>', a)); })();
    chk(cm.indexOf(FR_NOTE) >= 0 && cm.indexOf(EN_NOTE) >= 0, 'la note FR et EN est dans la section 5 de CHARGE PRO');
    chk(H.indexOf('"' + 'Inside shading (blind, curtain): it reduces') >= 0 && H.indexOf(ES_NOTE) >= 0, 'la traduction espagnole de la note est dans le dictionnaire');
    chk(H.indexOf('<b>Protection intérieure :</b>') >= 0 && H.indexOf('<b>Inside shading:</b>') >= 0 && H.indexOf('"Inside shading:": "Protección interior:"') >= 0, 'la ligne de l\'Aide existe en FR, EN et ES');
    chk(H.indexOf('54 % rayonnée, 46 % convective') >= 0 && H.indexOf('54 % radiant, 46 % convective') >= 0 && H.indexOf('54 % radiante y el 46 % convectivo') >= 0, 'la regle 54 / 46 est citee en FR, EN et ES');
    // chiffres
    const lourd = pair(C, false), leger = pair(C, true);
    chk(lourd.avec.E < 0.80 * lourd.sans.E && leger.avec.E < 0.80 * leger.sans.E, 'energie du jour : au moins 20 % de moins avec store (local lourd ' + (100 * (lourd.avec.E / lourd.sans.E - 1)).toFixed(0) + ' %, leger ' + (100 * (leger.avec.E / leger.sans.E - 1)).toFixed(0) + ' %)');
    chk(Math.abs(lourd.avec.pk / lourd.sans.pk - 1) < 0.05, 'local lourd : pointe quasi inchangee avec store (' + (100 * (lourd.avec.pk / lourd.sans.pk - 1)).toFixed(1) + ' %, tolerance 5 %)');
    chk(leger.avec.pk < 0.80 * leger.sans.pk, 'local leger : pointe d\'au moins 20 % plus basse avec store (' + (100 * (leger.avec.pk / leger.sans.pk - 1)).toFixed(1) + ' %)');
  } catch (e) { ko++; if (log) console.log('  ECHEC  exception : ' + e.message); }
  return { ok, ko };
}
const C0 = load(CODE); if (!C0) { console.error('Moteur illisible'); process.exit(2); }
console.log('Note Protection interieure : textes et chiffres');
const r0 = suite(C0, html, true);
console.log('Mutations (chacune doit etre detectee)');
let det = 0, tot = 0;
const R = 'rf = iac < 1 ? 0.54 : tT + 0.63 * (1 - tT);';
const MUT = [
  ['moteur : part rayonnee du store 0,86 (ancienne regle)', h => h.replace(R, 'rf = iac < 1 ? tT : tT + 0.63 * (1 - tT);')],
  ['moteur : plus aucun effet du store', h => h.replace('iac = wn.iac == null ? 1 : wn.iac', 'iac = 1')],
  ['moteur : store tout rayonne', h => h.replace(R, 'rf = 1;')],
  ['note de l\'ecran retiree', h => h.replace(FR_NOTE + ' : elle', 'X : elle')],
  ['traduction espagnole de la note retiree', h => h.replace(ES_NOTE, 'Protección')],
  ['ligne FR de l\'Aide retiree', h => h.replace('<b>Protection intérieure :</b>', '<b>Autre :</b>')],
  ['ligne EN de l\'Aide retiree', h => h.replace('<b>Inside shading:</b>', '<b>Other:</b>')],
  ['ligne ES de l\'Aide retiree', h => h.replace('"Inside shading:": "Protección interior:"', '"Inside shading:": "X"')],
  ['regle 54 / 46 alteree', h => h.split('54 % radiant, 46 % convective').join('63 % radiant, 37 % convective')]
];
MUT.forEach(m => { tot++; const H = m[1](html); if (H === html) { console.log('  MUTATION SANS EFFET : ' + m[0]); return; } const a2 = H.indexOf(o), code = H.slice(a2 + o.length, H.indexOf('</script>', a2)); const C = load(code); const r = C ? suite(C, H, false) : { ko: 1 }; const d = r.ko > 0; if (d) det++; console.log('  ' + (d ? 'detectee   ' : 'NON DETECTEE') + ' : ' + m[0]); });
const ko = r0.ko + (tot - det);
console.log(ko === 0 ? 'TOUT EST BON : ' + r0.ok + ' verification(s) reussie(s) (dont ' + det + '/' + tot + ' mutations detectees), 0 echec(s).' : 'ECHEC : ' + r0.ok + ' verification(s) reussie(s), ' + r0.ko + ' echec(s), ' + (tot - det) + ' mutation(s) non detectee(s).');
process.exit(ko === 0 ? 0 : 1);
