// Thermosys - CHARGE PRO : part rayonnee du gain solaire du vitrage (sans store), comparee a EnergyPlus 26.2.0 et a la convention d'ASHRAE.
// Usage : node tests\chargepro_vitrage_rayonne_regression.js [dist\index.html]
// Regle (ASHRAE, methode RTS, Fundamentals ch. 18) : le rayonnement transmis est rayonne a 100 %, la part absorbee par le vitrage et renvoyee vers la piece l'est a 63 %.
//   Part rayonnee du gain total = t + 0,63 (1 - t), avec t = tau / SHGC. Vitrage avec store (facteur de protection < 1) : part rayonnee 0,54 (voir chargepro_vitrage_store_regression.js).
// Reference EnergyPlus (10/12/2026) : une piece de 4 x 5 x 3 m, Mumbai, ciel ASHRAE tau identique, consigne 24 C ; pointe et energie du jour de la charge sensible (4 cas).
// Limites : une piece, un site, un vitrage (U 2,8 ; SHGC 0,70) ; pas une certification. Mutations volontaires : chacune doit faire echouer au moins une verification.
'use strict';
const fs = require('fs'), path = require('path');
const htmlFile = process.argv[2] || path.join('dist', 'index.html');
let html; try { html = fs.readFileSync(htmlFile, 'utf8').replace(/\r\n/g, '\n'); } catch (e) { console.error('Fichier illisible : ' + htmlFile); process.exit(2); }
const o = '<script id="chargepro-module">', a = html.indexOf(o); if (a < 0) { console.error('Module CHARGE PRO introuvable'); process.exit(2); }
const CODE = html.slice(a + o.length, html.indexOf('</script>', a));
function load(code) { const w = {}; try { new Function('window', code)(w); } catch (e) { return null; } return w.CLE || null; }

const TAUB = [0.453, 0.452, 0.507, 0.548, 0.557, 0.664, 0.689, 0.629, 0.57, 0.588, 0.532, 0.492], TAUD = [2.143, 2.156, 2.022, 1.957, 1.975, 1.765, 1.717, 1.845, 1.981, 1.89, 1.995, 2.05];
const gyp = { k: 0.16, rho: 800, cp: 1090 }, conc = { k: 1.4, rho: 2100, cp: 840 };
const clone = x => JSON.parse(JSON.stringify(x));
function room(kind) {
  const light = kind === 'E', inner = light ? [Object.assign({ d: 0.0125 }, gyp)] : [Object.assign({ d: 0.10 }, conc)];
  const extL = light ? [{ d: 0.05, k: 0.04, rho: 30, cp: 1400 }, Object.assign({ d: 0.0125 }, gyp)] : [{ d: 0.05, k: 0.04, rho: 30, cp: 1400 }, { d: 0.20, k: 1.7, rho: 2300, cp: 900 }];
  const az = kind === 'G' ? 90 : 270, ad = (t, A) => ({ type: t, adj: 'int', area: A, abs: 0.6, layers: inner });
  const c = { lat: 19.089, alt: 11, Ti: 24, Tmax: 34, dtr: 6, Wout: 0.017, Wi: 0.017, month: 7, day: 21, clear: 1, Vroom: 60, climate: 'tropical', tau: { b: TAUB, d: TAUD }, rhoG: 0.2, floorBeam: 0.5,
    surfaces: [ad('floor', 20), ad('roof', 20), ad('wall', 12), ad('wall', 12), ad('wall', 15), { type: 'wall', adj: 'ext', area: 9, az: az, tilt: 90, abs: 0.6, layers: extL }],
    windows: [{ area: 6, az: az, tilt: 90, U: 2.8, shgc: 0.7, iac: 1, fr: 0 }] };
  if (kind === 'F') { c.month = 1; c.Tmax = 31; c.dtr = 9; }
  return c;
}
// references EnergyPlus (pointe W, heure, energie Wh/jour)
const EP = { B: { pk: 1122.5, h: 17, E: 17441, now: 1166.4 }, E: { pk: 2376.4, h: 17, E: 17495, now: 2503.0 }, F: { pk: 918.6, h: 16, E: 12714, now: 911.6 }, G: { pk: 1002.7, h: 10, E: 17433, now: 1021.0 } };
function run(C, c) { const r = C.runDay(c, { nsub: 4 }).hours.map(h => h.sens - h.comp.vent); let pk = 0; r.forEach((x, i) => { if (x > r[pk]) pk = i; }); return { pk: r[pk], h: pk + 1, E: r.reduce((s, x) => s + x, 0), z: r }; }
const pct = (v, r) => 100 * (v - r) / r;

function suite(C, log, o) {
  let ok = 0, ko = 0; const chk = (c, m) => { if (c) ok++; else { ko++; if (log) console.log('  ECHEC  ' + m); } };
  try {
    for (const k of ['B', 'G', 'E', 'F']) {
      const r = run(C, room(k)), e = EP[k];
      chk(Math.abs(pct(r.pk, e.pk)) <= 8, 'cas ' + k + ' : pointe ' + r.pk.toFixed(0) + ' W contre ' + e.pk.toFixed(0) + ' (EnergyPlus), ' + pct(r.pk, e.pk).toFixed(1) + ' % (tolerance 8 %)');
      chk(Math.abs(r.pk - e.now) <= 0.004 * e.now, 'cas ' + k + ' : pointe attendue apres correctif ' + e.now + ' W, obtenue ' + r.pk.toFixed(1) + ' W (tolerance 0,4 %)');
      chk(Math.abs(r.h - e.h) <= 1, 'cas ' + k + ' : heure de pointe ' + r.h + ' h contre ' + e.h + ' h (tolerance 1 h)');
      chk(Math.abs(pct(r.E, e.E)) <= 6, 'cas ' + k + ' : energie du jour ' + r.E.toFixed(0) + ' Wh contre ' + e.E + ' (' + pct(r.E, e.E).toFixed(1) + ' %, tolerance 6 %)');
    }
    // bibliotheque : double vitrage clair (tau 0,60 ; SHGC 0,70) equivaut au defaut (tau absent -> 0,86 SHGC)
    const cd = room('B'), cl = clone(cd); cl.windows[0].tau = 0.60;
    const d = run(C, cd), l = run(C, cl);
    chk(Math.abs(pct(l.pk, d.pk)) <= 0.5, 'double vitrage clair (tau 0,60) et defaut (0,86 SHGC) : pointes ' + l.pk.toFixed(1) + ' et ' + d.pk.toFixed(1));
    // t = 1 (tau = SHGC) : tout rayonne, inchange
    const c1 = room('B'); c1.windows[0].tau = 0.7; const r1 = run(C, c1);
    chk(Math.abs(r1.pk - o.snapT1) <= 0.005 * o.snapT1, 'tau = SHGC : pointe ' + r1.pk.toFixed(1) + ' W (attendu ' + o.snapT1 + ', inchange)');
    // vitrage avec store : ancienne regle, inchangee
    const cs = room('B'); cs.windows[0].iac = 0.74; cs.windows[0].tau = 0.54 * 0.7; const rs = run(C, cs);
    chk(Math.abs(rs.pk - o.snapShade) <= 0.005 * o.snapShade, 'vitrage avec store : pointe ' + rs.pk.toFixed(1) + ' W (attendu ' + o.snapShade + ', inchange)');
    // la part rayonnee ne change pas l'energie du jour (a 1,5 % pres), seulement sa repartition dans le temps
    const c2 = room('B'); c2.windows[0].tau = 0.55 * 0.7; const r2 = run(C, c2), c3 = room('B'); c3.windows[0].tau = 0.95 * 0.7; const r3 = run(C, c3);
    chk(Math.abs(pct(r2.E, r3.E)) <= 1.5, 'energie du jour quasi independante de la part rayonnee : ' + r2.E.toFixed(0) + ' et ' + r3.E.toFixed(0) + ' Wh');
    chk(r2.pk > r3.pk, 'plus la part convective est grande, plus la pointe est haute : ' + r2.pk.toFixed(0) + ' W > ' + r3.pk.toFixed(0) + ' W');
  } catch (e) { ko++; if (log) console.log('  ECHEC  exception : ' + e.message); }
  return { ok, ko };
}
// valeurs de reference d'inchange (moteur d'avant correctif, memes entrees)
const SNAP = { snapT1: 1104.5, snapShade: 1398.0 };
const C0 = load(CODE); if (!C0 || typeof C0.runDay !== 'function') { console.error('Moteur CLE illisible'); process.exit(2); }
const r0 = suite(C0, true, SNAP);
console.log('Mutations (chacune doit etre detectee)');
const OLD = 'var tT = Math.min(1, tau / sh), rf = iac < 1 ? 0.54 : tT + 0.63 * (1 - tT);';
let det = 0, tot = 0;
if (CODE.split(OLD).length !== 2) { console.log('  ECHEC  point d\'accroche du moteur introuvable'); r0.ko++; } else {
  const MUT = [['retour a l\'ancienne regle (part absorbee 0 %)', 'rf = tT;'], ['part absorbee 100 %', 'rf = 1;'], ['part absorbee 63 % devient 30 %', 'rf = iac < 1 ? 0.54 : tT + 0.30 * (1 - tT);'],
    ['regle appliquee aussi avec store', 'rf = tT + 0.63 * (1 - tT);'], ['inversion : part convective 63 %', 'rf = iac < 1 ? 0.54 : tT + 0.37 * (1 - tT);']];
  MUT.forEach(m => { tot++; const code = CODE.replace(OLD, 'var tT = Math.min(1, tau / sh), ' + m[1]); const C = load(code); const r = C ? suite(C, false, SNAP) : { ko: 1 }; const d = r.ko > 0; if (d) det++; console.log('  ' + (d ? 'detectee   ' : 'NON DETECTEE ') + m[0]); });
}
const ko = r0.ko + (tot - det);
console.log(ko === 0 ? 'TOUT EST BON : ' + r0.ok + ' verification(s) reussie(s) (dont ' + det + '/' + tot + ' mutations detectees), 0 echec(s).' : 'ECHEC : ' + r0.ok + ' verification(s) reussie(s), ' + r0.ko + ' echec(s), ' + (tot - det) + ' mutation(s) non detectee(s).');
process.exit(ko === 0 ? 0 : 1);
