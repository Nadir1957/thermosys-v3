// Thermosys - test du "second point de calcul" de CHARGE PRO (climat chaud et humide)
// Usage (depuis le dossier files) :  node tests\charge_second_point_regression.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
function mk() { const f = function () { return mk(); }; return new Proxy(f, { get: (t, k) => { if (k === Symbol.toPrimitive) return () => ''; if (k === 'length') return 0; if (k === 'style') return {}; if (k === 'value') return ''; if (k === 'children' || k === 'options') return []; if (k === 'querySelectorAll') return () => []; if (k === 'getElementById') return () => null; if (k === 'addEventListener') return () => {}; if (k === 'readyState') return 'complete'; return mk(); }, apply: () => mk(), set: () => true }); }
function loadModule(h) {
  const a = h.indexOf('<script id="chargepro-module">'), b = h.indexOf('</script>', a); if (a < 0) return null;
  const code = h.slice(a, b).replace(/^<script[^>]*>/, '');
  const win = {}; const doc = { getElementById: () => null, querySelectorAll: () => [], createElement: () => mk(), addEventListener() {}, readyState: 'loading', body: mk(), head: mk(), documentElement: mk() };
  win.document = doc; win.addEventListener = () => {}; win.localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} }; win.window = win;
  const ctx = vm.createContext({ window: win, document: doc, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, localStorage: win.localStorage, navigator: {}, console, Math, Date, JSON, Object, Array, isFinite, parseFloat, parseInt, String, Number, Error, Promise, Uint8Array, DataView, ArrayBuffer, TextDecoder: require('util').TextDecoder, location: {}, requestAnimationFrame: () => 0 });
  try { vm.runInContext(code, ctx, { timeout: 30000 }); } catch (e) { return null; }
  ctx.CLE = win.CLE; /* dans la page, window.CLE est une variable globale */
  return win;
}
function room(CLE, alt) {
  const S = []; for (let i = 0; i < 24; i++) S.push(1);
  const lay = [{ d: 0.2, k: 1.7, rho: 2300, cp: 900 }, { d: 0.06, k: 0.04, rho: 30, cp: 1400 }];
  const sf = (type, area, az, tilt, adj) => ({ type, area, az, tilt, layers: lay, adj, abs: 0.6, f: 0.5 });
  const P = CLE.pAlt(alt);
  return { lat: 19.1, alt, month: 7, day: 21, climate: 'tropical', clear: 1.07, rhoG: 0.2, Tmax: 36, dtr: 5, Twin: 15, Wout: CLE.wFromWB(36, 22.7, P), Ti: 24, RHi: 50, Vroom: 54,
    surfaces: [sf('wall', 8, 180, 90, 'ext'), sf('wall', 11, 90, 90, 'ext'), sf('roof', 20, 0, 0, 'ext'), sf('floor', 20, 0, 180, 'ground')],
    windows: [{ area: 5, az: 180, tilt: 90, U: 2.8, shgc: 0.7, tau: 0.78, iac: 1, fr: 0.1, oh: null }], hO: 17, Rg: 1, floorBeam: 0.5,
    people: { n: 4, sens: 75, lat: 55, sched: S }, lights: { W: 200, sched: S }, equip: { W: 300, lat: 0, sched: S }, vent: { flow: 150, sched: S }, inf: { ach: 0.3, sched: null } };
}
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  /* 1. presence des elements dans la page */
  ['id="cp_Tmax2"', 'id="cp_Twb2"', 'function twoPointCalc(', 'window.__cpTwoPoint = twoPointCalc;', 'function twoPointRead(', 'function twoHtml(', 'html += twoHtml(two, pk, tot, mg, mp, I);', "capTot: capTot"].forEach(k => ok(h.indexOf(k) >= 0, 'absent : ' + k));
  ok(/td\(f1\(two\.W \* 1000\)\)/.test(h) && /td\(f1\(mp\.Wout \* 1000\)\)/.test(h) && /td\(f1\(two\.T\)\) \+ td\(f1\(two\.B\)\)/.test(h), 'tableau : humidites en g/kg et temperatures des deux points');
  ok(/capTot > tot \? T\('Puissance à installer \(point 2\)'/.test(h), 'carte : titre point 2');
  ok(/Math\.max\(0, Math\.max\(tot, two\.tot\)\) \* mg/.test(h), 'ligne retenue : plus grand des deux');
  ok(/two\.tot > tot \? two\.tot : tot/.test(h), 'carte : puissance retenue = plus grand');
  ok(/kw\(Math\.max\(0, _last\.capTot\) \* mg\)/.test(h), 'note imprimable : puissance retenue');
  ok(/_last\.two && _last\.two\.state === 'ok' \? \[T\('Second point de calcul', 'Second design point'\)/.test(h), 'note imprimable : ligne du second point');
  ok(/if \(_wx \|\| _mon\) \{ return \{ state: 'ignored' \}; \}/.test(h) && /if \(B2 > T2\) \{ return \{ state: 'bad' \}; \}/.test(h), 'cas fichier actif et humide > sec');
  /* 2. traductions espagnoles : cle = texte anglais exact */
  const dict = k => { const i = h.indexOf('"' + k + '": "'); if (i < 0) return null; const s = i + k.length + 5, e = h.indexOf('"', s); return h.slice(s, e); };
  [['Two design points', 'Dos puntos de cálculo'], ['Capacity to install (point 2)', 'Potencia a instalar (punto 2)'], ['(point 1)', '(punto 1)'], ['(point 2)', '(punto 2)'], ['Point 1 (main entry)', 'Punto 1 (entrada principal)'], ['Point 2 (optional)', 'Punto 2 (opcional)'],
   ['Capacity to install retained (larger of the two points):', 'Potencia a instalar retenida (la mayor de los dos puntos):'], ['Second design point (optional), dry bulb (°C):', 'Segundo punto de cálculo (opcional), temperatura seca (°C):'],
   ['Second design point (optional), coincident wet bulb (°C):', 'Segundo punto de cálculo (opcional), temperatura húmeda concomitante (°C):'], ['Dry bulb (°C)', 'Seca (°C)'], ['Wet bulb (°C)', 'Húmeda (°C)'], ['Humidity (g/kg)', 'Humedad (g/kg)'], ['Peak (kW)', 'Punta (kW)'], ['of which latent (kW)', 'de ello latente (kW)'], ['Hour', 'Hora'], ['To install (kW)', 'A instalar (kW)'], ['Point', 'Punto']
  ].forEach(p => ok(dict(p[0]) === p[1], 'ES : ' + p[0]));
  ['Same month and same solar gain for both points: a cautious result. Use the second point in a hot, humid climate: take the ASHRAE enthalpy or dehumidification point.', 'A weather file is active: the manual second point is ignored. Clear the file to use it.', 'The wet bulb of the second point exceeds its dry bulb: correct the entry.', 'Second point: enter the dry and wet bulb of the ASHRAE enthalpy or dehumidification point; the result retained is the larger of the two.'].forEach(k => ok(dict(k) && dict(k).length > 20 && h.split(k).length - 1 >= 2, 'ES (phrase) : ' + k.slice(0, 40)));
  /* 3. calcul reel avec le moteur */
  const win = loadModule(h); ok(!!win && !!win.CLE && typeof win.__cpTwoPoint === 'function', 'moteur charge et fonction exposee');
  if (win && win.CLE && typeof win.__cpTwoPoint === 'function') {
    const CLE = win.CLE, two = win.__cpTwoPoint;
    const c = room(CLE, 11), cc = Object.assign({}, c), r1 = CLE.runDay(cc, { nsub: 2 }), t1 = r1.peak.total;
    ok(t1 > 1500 && t1 < 6000, 'piece d\'essai plausible (' + Math.round(t1) + ' W)');
    const same = two(c, 7, c.dtr, 36, 22.7, 2, t1); ok(Math.abs(same.tot - t1) < 1, 'meme point : meme resultat (' + Math.round(same.tot) + ' / ' + Math.round(t1) + ')'); ok(same.sel === 1, 'meme point : le point 1 est retenu');
    const hum = two(c, 7, c.dtr, 31.5, 28.1, 2, t1); ok(hum.tot > t1 * 1.15 && hum.tot < t1 * 1.8, 'point d\'enthalpie : puissance plus grande de 15 a 80 % (' + (100 * (hum.tot / t1 - 1)).toFixed(0) + ' %)'); ok(hum.sel === 2, 'point d\'enthalpie : le point 2 est retenu');
    ok(hum.res.peak.latent > r1.peak.latent * 2, 'point d\'enthalpie : latent plus que double'); ok(Math.abs(hum.W * 1000 - 22.9) < 0.5, 'humidite du point 2 : 22,9 g/kg (' + (hum.W * 1000).toFixed(2) + ')');
    const dry = two(c, 7, c.dtr, 30, 15, 2, t1); ok(dry.tot < t1 && dry.sel === 1, 'point plus frais et sec : point 1 retenu');
    const w1 = two(c, 7, c.dtr, 32, 24, 2, t1), w2 = two(c, 7, c.dtr, 32, 28, 2, t1); ok(w2.res.peak.latent > w1.res.peak.latent && w2.tot > w1.tot, 'plus d\'humidite : latent et total plus grands');
    const t40 = two(c, 7, c.dtr, 40, 22.7, 2, t1), t30 = two(c, 7, c.dtr, 30, 22.7, 2, t1); ok(t40.tot > t30.tot * 1.05, 'temperature seche du point 2 prise en compte');
    const bad = two(c, 7, c.dtr, 31.5, 40, 2, t1); ok(bad.B === 31.5, 'humide limite a la seche');
    const cH = room(CLE, 1500), a0 = two(c, 7, c.dtr, 31.5, 28.1, 2, t1), a1 = two(cH, 7, cH.dtr, 31.5, 28.1, 2, t1); ok(Math.abs(a1.W - a0.W) / a0.W > 0.1, 'altitude : l\'humidite absolue depend de la pression (' + (a0.W * 1000).toFixed(1) + ' / ' + (a1.W * 1000).toFixed(1) + ' g/kg)');
    const dr0 = two(c, 7, 0, 31.5, 28.1, 2, t1), dr10 = two(c, 7, 10, 31.5, 28.1, 2, t1); ok(Math.abs(dr0.tot - dr10.tot) > 20, 'amplitude journaliere prise en compte');
    const m1 = two(c, 7, c.dtr, 31.5, 28.1, 2, t1), m2 = two(c, 12, c.dtr, 31.5, 28.1, 2, t1); ok(Math.abs(m1.tot - m2.tot) > 50, 'mois pris en compte (ensoleillement)');
  }
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['comparaison inversee', 'sel: r2.peak.total > tot1 ? 2 : 1', 'sel: r2.peak.total < tot1 ? 2 : 1'],
  ['humidite du point 1 au lieu du point 2', 'Wout: CLE.wFromWB(T2, Bw,', 'Wout: CLE.wFromWB(c.Tmax, Bw,'],
  ['amplitude ignoree', 'Tmax: T2, dtr: dtr,', 'Tmax: T2, dtr: 0,'],
  ['mois ignore', '{ month: month, Tmax: T2', '{ month: 7, Tmax: T2'],
  ['altitude ignoree', 'CLE.pAlt(c.alt))', 'CLE.pAlt(0))'],
  ['temperature seche du point 1', 'Tmax: T2,', 'Tmax: c.Tmax,'],
  ['fichier actif non detecte', "if (_wx || _mon) { return { state: 'ignored' }; }", ''],
  ['humide > sec non detecte', "if (B2 > T2) { return { state: 'bad' }; }", ''],
  ['humide non limite', 'var Bw = Math.min(B2, T2)', 'var Bw = B2'],
  ['carte : plus grand non retenu', 'two.tot > tot ? two.tot : tot;', 'tot;'],
  ['ligne retenue : minimum', 'Math.max(tot, two.tot)', 'Math.min(tot, two.tot)'],
  ['impression sans point 2', 'kw(Math.max(0, _last.capTot) * mg)', 'kw(Math.max(0, pk.total) * mg)'],
  ['impression : ligne retiree', "_last.two && _last.two.state === 'ok' ? [T('Second point de calcul'", "false ? [T('Second point de calcul'"],
  ['titre de carte inchange', "capTot > tot ? T('Puissance à installer (point 2)'", "false ? T('Puissance à installer (point 2)'"],
  ['traduction espagnole retiree', '"Two design points": "Dos puntos de cálculo"', '"Two design points": "Two design points"'],
  ['traduction du tableau retiree', '"Peak (kW)": "Punta (kW)"', '"Peak (kW)": "Peak (kW)"'],
  ['humidite affichee erronee', 'td(f1(two.W * 1000))', 'td(f1(two.W))'],
  ['champ de saisie retire', 'id="cp_Twb2"', 'id="cp_Twb3"']
];
let surv = 0;
for (const m of MUT) {
  const c = html0.split(m[1]).length - 1; if (c < 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: html0.split(m[1]).join(m[2]), encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
