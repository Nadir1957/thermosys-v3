// Thermosys - CHARGE PRO : part rayonnee du gain solaire d'un vitrage AVEC protection interieure (store, rideau), regle d'ASHRAE.
// Usage : node tests\chargepro_vitrage_store_regression.js [dist\index.html]
// Regle : pour un vitrage dont le facteur de protection (iac) est inferieur a 1, la part rayonnee du gain solaire est 0,54 et la part convective 0,46, quelle que soit
//   la transmission du verre. Source : ASHRAE, methode RTS (supplement en ligne, exemple d'Atlanta : « IAC(0) = 0,74, IAC(60) = 0,65, IAC(diff) = 0,79, radiant fraction = 0,54 » ;
//   ASHRAE Fundamentals 2021, ch. 18 : gain divise en 46 % convectif et 54 % rayonne pour une fenetre a stores interieurs ; le tableau plus ancien du supplement donne 63 / 37).
// AVANT : le moteur utilisait pour ces vitrages tau / SHGC du verre (environ 0,86 par defaut), donc une part rayonnee trop forte : la pointe etait sous-estimee de 25 a 45 %.
// Ce test verifie : le resultat ne depend plus de tau quand il y a un store ; les vitrages sans store sont inchanges ; les valeurs de reference d'une piece ; l'exemple d'Atlanta
//   (chargepro_ashrae_rts_regression.js) reste le controle externe de cette regle.
// Limites : une seule piece (4 x 5 x 3 m, Mumbai, parois lourdes), un seul facteur 0,54 pour tous les types de store (ASHRAE donne des valeurs selon le type dans le chapitre 15,
//   non consultees), pas de comparaison avec EnergyPlus (stores non simules), pas une certification. Mutations volontaires : chacune doit faire echouer au moins une verification.
'use strict';
const fs = require('fs'), path = require('path');
const htmlFile = process.argv[2] || path.join('dist', 'index.html');
let html; try { html = fs.readFileSync(htmlFile, 'utf8').replace(/\r\n/g, '\n'); } catch (e) { console.error('Fichier illisible : ' + htmlFile); process.exit(2); }
const o = '<script id="chargepro-module">', a = html.indexOf(o); if (a < 0) { console.error('Module CHARGE PRO introuvable'); process.exit(2); }
const CODE = html.slice(a + o.length, html.indexOf('</script>', a));
function load(code) { const w = {}; try { new Function('window', code)(w); } catch (e) { return null; } return w.CLE || null; }

const TAUB = [0.453, 0.452, 0.507, 0.548, 0.557, 0.664, 0.689, 0.629, 0.57, 0.588, 0.532, 0.492], TAUD = [2.143, 2.156, 2.022, 1.957, 1.975, 1.765, 1.717, 1.845, 1.981, 1.89, 1.995, 2.05];
const gyp = { k: 0.16, rho: 800, cp: 1090 }, conc = { k: 1.4, rho: 2100, cp: 840 };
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
function run(C, c) { const r = C.runDay(c, { nsub: 4 }).hours.map(h => h.sens - h.comp.vent); let p = 0; r.forEach((x, i) => { if (x > r[p]) p = i; }); return { pk: r[p], h: p + 1, E: r.reduce((s, x) => s + x, 0) }; }
const near = (v, r, tol) => Math.abs(v - r) <= tol * r;
// valeurs de reference du moteur apres correctif (W et Wh ; facteur de protection 0,60)
const SNAP = { unsh: { B: 1166.4, G: 1021.0, E: 2503.0, F: 911.6 }, sh: { B: 1174.3, G: 1076.3, E: 1716.3, F: 1001.3 }, EshB: 12727 };

function suite(C, log) {
  let ok = 0, ko = 0; const chk = (c, m) => { if (c) ok++; else { ko++; if (log) console.log('  ECHEC  ' + m); } };
  try {
    for (const k of ['B', 'G', 'E', 'F']) {
      const u = run(C, room(k)); chk(near(u.pk, SNAP.unsh[k], 0.004), 'cas ' + k + ' sans store : pointe ' + u.pk.toFixed(1) + ' W (attendu ' + SNAP.unsh[k] + ', inchange)');
      const c = room(k); c.windows[0].iac = 0.6; const s = run(C, c);
      chk(near(s.pk, SNAP.sh[k], 0.004), 'cas ' + k + ' avec store (iac 0,60) : pointe ' + s.pk.toFixed(1) + ' W (attendu ' + SNAP.sh[k] + ')');
    }
    const cb = room('B'); cb.windows[0].iac = 0.6; const sb = run(C, cb);
    chk(near(sb.E, SNAP.EshB, 0.005), 'cas B avec store : energie du jour ' + sb.E.toFixed(0) + ' Wh (attendu ' + SNAP.EshB + ')');
    // avec store, la transmission du verre ne change plus rien
    const ref = sb.pk;
    [0.60, 0.7, 0.54 * 0.7, 0.4].forEach(t => { const c = room('B'); c.windows[0].iac = 0.6; c.windows[0].tau = t; const r = run(C, c); chk(near(r.pk, ref, 0.002), 'avec store, tau ' + t + ' : pointe ' + r.pk.toFixed(1) + ' W, identique a ' + ref.toFixed(1)); });
    // sans store, la transmission du verre compte toujours (regle de la part absorbee 63 %)
    const c1 = room('B'); c1.windows[0].tau = 0.4; const c2 = room('B'); c2.windows[0].tau = 0.7; const r1 = run(C, c1), r2 = run(C, c2);
    chk(r1.pk > r2.pk * 1.02, 'sans store, tau 0,40 donne une pointe plus haute que tau 0,70 : ' + r1.pk.toFixed(0) + ' W contre ' + r2.pk.toFixed(0) + ' W');
    // plus la protection est efficace (iac petit), plus l'energie du jour baisse
    const e = [1, 0.75, 0.6, 0.45].map(i => { const c = room('B'); c.windows[0].iac = i; return run(C, c).E; });
    chk(e[0] > e[1] && e[1] > e[2] && e[2] > e[3], 'energie du jour decroissante avec la protection : ' + e.map(x => x.toFixed(0)).join(' > '));
  } catch (e) { ko++; if (log) console.log('  ECHEC  exception : ' + e.message); }
  return { ok, ko };
}
const C0 = load(CODE); if (!C0) { console.error('Moteur illisible'); process.exit(2); }
const OLD = 'var tT = Math.min(1, tau / sh), rf = iac < 1 ? 0.54 : tT + 0.63 * (1 - tT);';
if (CODE.split(OLD).length !== 2) { console.error('Point d\'accroche du moteur introuvable'); process.exit(2); }
console.log('Vitrage avec store : part rayonnee 0,54 (ASHRAE)');
const r0 = suite(C0, true);
console.log('Mutations (chacune doit etre detectee)');
let det = 0, tot = 0;
const MUT = [['ancienne regle avec store (part rayonnee = tau / SHGC)', 'rf = iac < 1 ? tT : tT + 0.63 * (1 - tT);'], ['part rayonnee 0,63 avec store', 'rf = iac < 1 ? 0.63 : tT + 0.63 * (1 - tT);'], ['part rayonnee 0,46 (inversion)', 'rf = iac < 1 ? 0.46 : tT + 0.63 * (1 - tT);'],
  ['regle 0,54 aussi sans store', 'rf = 0.54;'], ['regle 0,54 pour iac <= 1', 'rf = iac <= 1 ? 0.54 : tT + 0.63 * (1 - tT);'], ['seuil iac < 0,5', 'rf = iac < 0.5 ? 0.54 : tT + 0.63 * (1 - tT);']];
MUT.forEach(m => { tot++; const code = CODE.replace(OLD, 'var tT = Math.min(1, tau / sh), ' + m[1]); const C = load(code); const r = C ? suite(C, false) : { ko: 1 }; const d = r.ko > 0; if (d) det++; console.log('  ' + (d ? 'detectee   ' : 'NON DETECTEE') + ' : ' + m[0]); });
const ko = r0.ko + (tot - det);
console.log(ko === 0 ? 'TOUT EST BON : ' + r0.ok + ' verification(s) reussie(s) (dont ' + det + '/' + tot + ' mutations detectees), 0 echec(s).' : 'ECHEC : ' + r0.ok + ' verification(s) reussie(s), ' + r0.ko + ' echec(s), ' + (tot - det) + ' mutation(s) non detectee(s).');
process.exit(ko === 0 ? 0 : 1);
