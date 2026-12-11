// Thermosys - Comparaison du moteur CHARGE PRO a l'exemple publie d'ASHRAE (methode RTS, bureau d'Atlanta, 21 juillet, 15 h)
// Usage (depuis le dossier files) :  node tests\chargepro_ashrae_rts_regression.js     (ou : node tests\chargepro_ashrae_rts_regression.js chemin\index.html)
// Codes de sortie : 0 = tout est bon ; 1 = au moins une verification echoue ; 2 = fichier ou module illisible.
//
// REFERENCE : ASHRAE, « Radiant Time Series (RTS) Method », supplement en ligne de « Principles of Heating, Ventilating, and Air Conditioning », 9e edition
//   (tableaux 18 a 25 : un bureau de 130 pi2, 2 fenetres de 40 pi2, murs, toit, 1 personne, 110 W d'eclairage, 130 W d'equipement ; Atlanta, 33,64 N).
//   Valeurs en Btu/h recopiees des tableaux du PDF.
//
// CE QUE CE TEST VERIFIE, ET CE QU'IL NE VERIFIE PAS (rien n'est cache) :
//  - Deux configurations. (A) le moteur tel quel, avec son ciel clair de Hottel (air sec, « midlat-summer ») : l'ecart a ASHRAE est enregistre (environ -10 % sur la charge
//    sensible totale a 15 h) et doit rester dans une plage ; ce n'est PAS un resultat de validation, c'est un ecart connu. (B) le meme moteur alimente avec l'eclairement
//    direct normal et le diffus horizontal d'ASHRAE (tableau 19) : l'ecart tombe a environ -2 % ; cela isole le calcul thermique (parois, inertie, vitrage, gains internes)
//    de la difference de ciel. Le ciel d'ASHRAE (Atlanta, humide) donne plus de diffus (153 W/m2 contre 98 W/m2 a 15 h).
//  - Un seul exemple, un seul climat. Pas de comparaison avec EnergyPlus dans ce test (voir chargepro_vitrage_rayonne_regression.js), ni avec les cas BESTEST de l'AIE.
//  - Murs en brique : ecart important (-40 % a -55 %), sur un poste faible (50 a 100 Btu/h) ; cause non elucidee (absorptivite et couches non donnees par ASHRAE) ; non verifie ici.
//  - Heure de la pointe : le moteur est environ 1 h en retard sur les postes a forte inertie ; les verifications portent donc sur les valeurs a 15 h, les sommes sur 24 h et les maxima, pas sur l'heure exacte.
//  - Hypotheses de reconstitution (a relire) : couches des parois ajustees pour retrouver les U de l'exemple ; cloisons interieures de 25 m2 ; absorptivite de la brique 0,45 ; temps solaire = heure
//    legale - 0,735 h (equation du temps et longitude, tableau 19) ; moteur en heures « fin d'intervalle » contre valeurs instantanees d'ASHRAE.
//  - Mutations volontaires du moteur : chacune doit faire echouer au moins une verification.
'use strict';
const fs = require('fs');
const path = require('path');
const htmlFile = process.argv[2] || path.join('dist', 'index.html');
let html; try { html = fs.readFileSync(htmlFile, 'utf8').replace(/\r\n/g, '\n'); } catch (e) { console.error('Fichier illisible : ' + htmlFile); process.exit(2); }
function grab(id) { const o = '<script id="' + id + '">', a = html.indexOf(o); if (a < 0) return null; const b = html.indexOf('</script>', a); return html.slice(a + o.length, b); }
const CODE = grab('chargepro-module');
if (!CODE) { console.error('Module CHARGE PRO introuvable'); process.exit(2); }

const A_SUN = 'sun(c.lat, n, t)', A_CS = "cs = clearSky(sunp, n, c.alt || 0, c.climate || 'midlat-summer', kc);";
if (CODE.split(A_SUN).length !== 2 || CODE.split(A_CS).length !== 2) { console.error('Points d\'accroche du moteur introuvables (temps solaire, ciel clair)'); process.exit(2); }
function load(code, irr) {
  let c = code.replace(A_SUN, 'sun(c.lat, n, t + (c.tshift || 0))');
  if (irr) c = c.replace(A_CS, 'cs = c.ovr(t);');
  const w = {}; try { new Function('window', c)(w); } catch (e) { return null; } return w.CLE || null;
}

const BTU = 0.29307107, FT2 = 0.09290304, K = 3.15459, UIP = 5.678263;
// tableau 19 : eclairement direct normal (Eb) et diffus horizontal (Ed), Btu/h.pi2, par heure legale 1..24 (zero la nuit)
const EBh = { 6: 8.7, 7: 105.6, 8: 168.6, 9: 205.2, 10: 227.3, 11: 240.4, 12: 247.0, 13: 248.2, 14: 244.2, 15: 234.4, 16: 217.0, 17: 188.2, 18: 139.7, 19: 55.0 };
const EDh = { 6: 6.7, 7: 23.1, 8: 34.0, 9: 41.5, 10: 46.8, 11: 50.2, 12: 52.1, 13: 52.4, 14: 51.3, 15: 48.6, 16: 44.3, 17: 37.9, 18: 28.7, 19: 15.3 };
function at(m, t) { const h = Math.floor(t), f = t - h; return ((m[h] || 0) * (1 - f) + (m[h + 1] || 0) * f) * K; }
function OVR(t) { return { Gbn: at(EBh, t), Gdh: at(EDh, t) }; }

// couches (SI) ; films du moteur : 1/17 + 1/3 (mur), 1/17 + 1/1,5 (toit)
const gyp = { d: 0.0159, k: 0.160, rho: 801, cp: 1089 };
function brickWall() { const base = [{ d: 0.1016, k: 0.894, rho: 1922, cp: 796 }, { d: 0.0254, k: 0.0288, rho: 43, cp: 1213 }, { d: 0.1524, k: 0.489, rho: 513, cp: 879 }];
  const R = 1 / (0.08 * UIP) - (1 / 17 + 1 / 3) - gyp.d / gyp.k - base.reduce((s, x) => s + x.d / x.k, 0); return base.concat([{ d: R * 0.046, k: 0.046, rho: 12, cp: 840 }, gyp]); }
function spandrel() { const g = { d: 0.00635, k: 0.995, rho: 2531, cp: 880 }, ai = { R: 0.87 * 0.17612 };
  const R = 1 / (0.077 * UIP) - (1 / 17 + 1 / 3) - g.d / g.k - ai.R - gyp.d / gyp.k; return [g, ai, { d: R * 0.035, k: 0.035, rho: 96, cp: 840 }, gyp]; }
function roofL() { const m = [{ d: 0.0095, k: 0.163, rho: 1121, cp: 1465 }, { d: 0.00076, k: 45, rho: 7800, cp: 500 }];
  const R = 1 / (0.032 * UIP) - (1 / 17 + 1 / 1.5) - m.reduce((s, x) => s + x.d / x.k, 0); return m.concat([{ d: R * 0.023, k: 0.023, rho: 32, cp: 1500 }]); }
const floorL = [{ d: 0.127, k: 1.95, rho: 2240, cp: 900 }, { d: 0.0127, k: 0.059, rho: 288, cp: 1380 }];
const partL = [gyp, { R: 0.17 }, gyp];
function sch(a, b) { const s = Array(24).fill(0); for (let i = a; i <= b; i++) s[i] = 1; return s; }
function room(o, irr) {
  const on = n => o.wall && o.wall.indexOf(n) >= 0, S = a => a * FT2, surf = [];
  const ext = (n, layers, area, az, abs) => surf.push({ layers, area: S(area), adj: on(n) ? 'ext' : 'adiab', type: 'wall', az, tilt: 90, abs });
  ext('brickS', brickWall(), 60, 150, 0.45); ext('brickW', brickWall(), 40, 240, 0.45); ext('spanS', spandrel(), 60, 150, 0.9); ext('spanW', spandrel(), 60, 240, 0.9);
  surf.push({ layers: roofL(), area: S(130), adj: o.roof ? 'ext' : 'adiab', type: 'roof', az: 180, tilt: 0, abs: 0.45 });
  surf.push({ layers: floorL, area: S(130), adj: 'adiab', type: 'floor' }); surf.push({ layers: partL, area: 25, adj: 'adiab', type: 'int' });
  const mk = w => ({ area: S(40), az: w.az, tilt: 90, shgc: 0.49, fr: 0, U: 0.56 * UIP, iac: w.blind ? 0.74 : 1, tau: w.blind ? 0.54 * 0.49 : 0.49, oh: w.oh ? { P: 3.048, G: 0, H: 1.95 } : undefined });
  return { Ti: 23.89, RHi: 50, Tmax: (91.6 - 32) / 1.8, dtr: 20.2 / 1.8, Wout: 0.0166, month: 7, day: 21, lat: 33.64, alt: 313, climate: 'midlat-summer', clear: 1, Vroom: 130 * 9 * 0.0283168, tshift: -0.735,
    ovr: irr ? OVR : undefined, surfaces: surf, windows: (o.win || []).map(mk),
    people: o.people ? { n: 1, sens: 250 * BTU, lat: 200 * BTU, rad: 0.58, sched: sch(7, 15) } : null, lights: o.lights ? { W: 110, rad: 0.57, sched: sch(6, 17) } : null,
    equip: o.equip ? { W: 130, rad: 0.3, sched: sch(7, 15) } : null, inf: null, vent: null };
}
const sum = a => a.reduce((s, x) => s + x, 0);
function pct(v, ref) { return 100 * (v - ref) / ref; }

// valeurs ASHRAE (Btu/h)
const REF = {
  light: [26, 26, 24, 21, 19, 17, 281, 315, 332, 341, 345, 347, 349, 349, 352, 354, 356, 358, 94, 60, 43, 34, 30, 28],
  wallW: [16, 10, 5, 2, -1, -2, 3, 18, 40, 65, 88, 108, 134, 184, 241, 286, 305, 290, 237, 153, 84, 51, 35, 24],
  win0: [165, 144, 129, 113, 100, 141, 301, 504, 700, 863, 991, 1108, 1372, 1995, 2666, 3122, 3168, 2739, 1753, 826, 525, 361, 265, 201],
  winB: [94, 70, 54, 39, 26, 56, 180, 348, 522, 674, 801, 913, 1149, 1668, 2171, 2495, 2484, 2094, 1242, 503, 339, 240, 176, 129],
  winBO: [42, 19, 4, -11, -23, 10, 141, 316, 496, 656, 791, 914, 1018, 1085, 1098, 1040, 915, 990, 816, 300, 212, 150, 106, 71]
};

function suite(C, irr, log) {
  let ok = 0, ko = 0;
  const chk = (c, m) => { if (c) ok++; else { ko++; if (log) console.log('  ECHEC  ' + m); } };
  const within = (v, ref, tolPct, nom) => chk(Math.abs(pct(v, ref)) <= tolPct, nom + ' : ' + v.toFixed(0) + ' vs ' + ref + ' Btu/h (' + pct(v, ref).toFixed(1) + ' %, tolerance ' + tolPct + ' %)');
  const run = (o, key) => C.runDay(room(o, irr)).hours.map(x => x.comp[key] / BTU);
  const win = o => { const r = C.runDay(room(o, irr)).hours; return r.map(x => (x.comp.winsol + x.comp.wincond) / BTU); };
  try {
    const full = { wall: ['brickS', 'brickW', 'spanS', 'spanW'], roof: 1, win: [{ az: 150, blind: 1, oh: 1 }, { az: 240, blind: 1, oh: 1 }], people: 1, lights: 1, equip: 1 };
    const r = C.runDay(room(full, irr)), tot = r.hours.map(h => (h.sens - 0.3 * h.comp.roof) / BTU);
    let pk = 0; tot.forEach((x, i) => { if (x > tot[pk]) pk = i; });
    if (!irr) {
      if (log) console.log('A) moteur tel quel (ciel clair de Hottel)');
      chk(pct(tot[14], 3724) <= -7 && pct(tot[14], 3724) >= -14, 'charge sensible totale a 15 h, ecart connu entre -14 % et -7 % : ' + tot[14].toFixed(0) + ' vs 3724 Btu/h (' + pct(tot[14], 3724).toFixed(1) + ' %)');
      chk(pct(tot[pk], 3675) <= -6 && pct(tot[pk], 3675) >= -14, 'pointe totale, ecart connu entre -14 % et -6 % : ' + tot[pk].toFixed(0) + ' vs 3675 Btu/h (' + pct(tot[pk], 3675).toFixed(1) + ' %)');
      within(run({ lights: 1 }, 'lights')[14], 352, 3, 'eclairage a 15 h');
      return { ok, ko };
    }
    if (log) console.log('B) moteur alimente avec l\'eclairement d\'ASHRAE (tableau 19)');
    within(tot[14], 3724, 4, 'charge sensible totale a 15 h (tableau 25)');
    within(tot[pk], 3675, 4, 'pointe de la charge sensible (texte, 3675 Btu/h a 14 h)');
    chk(pk >= 12 && pk <= 15, 'heure de la pointe entre 13 h et 16 h : ' + (pk + 1) + ' h');
    chk(Math.abs(r.hours[14].lat.people / BTU - 200) < 1, 'latent d\'une personne : 200 Btu/h');
    const L = run({ lights: 1 }, 'lights');
    within(L[14], 352, 3, 'eclairage a 15 h'); within(sum(L), sum(REF.light), 1, 'eclairage, somme sur 24 h');
    within(run({ people: 1 }, 'people')[14], 234, 5, 'personnes a 15 h (tableau 25)');
    within(run({ equip: 1 }, 'equip')[14], 429, 4, 'equipement a 15 h (tableau 25)');
    within(0.7 * run({ roof: 1 }, 'roof')[14], 132, 10, 'toit (70 % vers la piece) a 15 h (tableau 25)');
    const sp = run({ wall: ['spanW'] }, 'walls');
    within(Math.max.apply(null, sp), Math.max.apply(null, REF.wallW), 5, 'mur spandrel ouest, maximum');
    within(sum(sp), sum(REF.wallW), 8, 'mur spandrel ouest, somme sur 24 h');
    const wB = win({ win: [{ az: 240, blind: 1 }] });
    within(wB[14], 2171, 5, 'fenetre ouest + stores a 15 h (tableau 23)'); within(sum(wB), sum(REF.winB), 5, 'fenetre ouest + stores, somme sur 24 h');
    const wBO = win({ win: [{ az: 240, blind: 1, oh: 1 }] });
    within(wBO[14], 1098, 4, 'fenetre ouest + stores + auvent a 15 h (tableau 24)'); within(sum(wBO), sum(REF.winBO), 3, 'fenetre ouest + stores + auvent, somme sur 24 h');
    within(win({ win: [{ az: 240, blind: 1, oh: 1 }] })[14], 1141, 5, 'fenetre ouest + stores + auvent a 15 h (tableau 25)');
    within(win({ win: [{ az: 150, blind: 1, oh: 1 }] })[14], 962, 5, 'fenetre sud + stores + auvent a 15 h (tableau 25)');
    const w0 = win({ win: [{ az: 240 }] });
    within(sum(w0), sum(REF.win0), 4, 'fenetre ouest sans store, somme sur 24 h (tableau 22)');
    within(Math.max.apply(null, w0), Math.max.apply(null, REF.win0), 14, 'fenetre ouest sans store, maximum (ecart connu, retard de l\'heure de pointe)');
  } catch (e) { ko++; if (log) console.log('  ECHEC  exception : ' + e.message); }
  return { ok, ko };
}

// la note imprimable et la traduction espagnole citent la comparaison (sans cela, l'utilisateur ne voit pas l'ecart connu)
const NOTE_OK = html.indexOf("Exemple publi\u00e9 ASHRAE (m\u00e9thode RTS") >= 0 && html.indexOf('"Published ASHRAE example (RTS method, Atlanta office)": "Ejemplo publicado') >= 0 && html.indexOf('(diffus du ciel)') >= 0;
const NOTE_KO = NOTE_OK ? 0 : 1;
if (!NOTE_OK) { console.log('  ECHEC  la note imprimable de CHARGE PRO ne cite pas la comparaison a l\'exemple ASHRAE ou sa traduction espagnole'); }
const CA = load(CODE, false), CB = load(CODE, true);
if (!CA || !CB || typeof CA.runDay !== 'function') { console.error('Moteur CLE illisible ou non expose'); process.exit(2); }
const rA = suite(CA, false, true), rB = suite(CB, true, true);

console.log('Mutations (chacune doit etre detectee)');
function nth(code, s, r, n) { let i = -1; for (let k = 0; k <= n; k++) { i = code.indexOf(s, i + 1); if (i < 0) return null; } return code.slice(0, i) + r + code.slice(i + s.length); }
const MUT = [
  ['diffus du ciel : retour au ciel uniforme', 'return w * aniso + (1 - w) * iso;', 'return iso;'],
  ['diffus du ciel : Y, coefficient 0,437 devient 0,30', '0.55 + 0.437 * cv', '0.55 + 0.30 * cv'],
  ['conduction du vitrage : part rayonnee 0,33 devient 0,6', 'qradWinCond[s_] = 0.33 * qC; qconvWinCond[s_] = 0.67 * qC;', 'qradWinCond[s_] = 0.6 * qC; qconvWinCond[s_] = 0.4 * qC;'],
  ['vitrage : diffus 0,9 devient 0,6', 'Agl * sh * 0.9 * (Id + Ir) * iac', 'Agl * sh * 0.6 * (Id + Ir) * iac'],
  ['coefficient d\'echange exterieur 17 devient 30', 'hO: c.hO || 17', 'hO: c.hO || 30'],
  ['auvent : profondeur ignoree', 'wn.oh && wn.oh.P > 0 && ci > 0', 'wn.oh && wn.oh.P > 1e9 && ci > 0'],
  ['capacite thermique des cellules oubliee', 'C: rho * cp * d / n', 'C: 1e-9 * rho * cp * d / n'],
  ['temperature sol-air : correction infrarouge du toit 3,9 K devient 12 K', '(tilt < 45 ? 3.9 : 0)', '(tilt < 45 ? 12 : 0)'],
  ['temperature sol-air : rayonnement absorbe majore de 30 %', 'a * (Ib + Id + Ir) / cfg.hO', '1.3 * a * (Ib + Id + Ir) / cfg.hO']
];
let mok = 0, mko = 0;
for (const [nm, s, rr] of MUT) {
  const code = nth(CODE, s, rr, 0);
  if (code === null) { console.log('  ECHEC  mutation « ' + nm + ' » : ancre introuvable'); mko++; continue; }
  const A2 = load(code, false), B2 = load(code, true);
  if (!A2 || !B2) { console.log('  ECHEC  mutation « ' + nm + ' » : code illisible'); mko++; continue; }
  const q = suite(A2, false, false), q2 = suite(B2, true, false);
  if (q.ko + q2.ko > 0) mok++; else { console.log('  ECHEC  mutation « ' + nm + ' » NON detectee'); mko++; }
}
const ok = rA.ok + rB.ok + mok, ko = rA.ko + rB.ko + mko + NOTE_KO;
console.log('\n' + (ko === 0 ? 'TOUT EST BON' : 'ECHEC') + ' : ' + ok + ' verification(s) reussie(s) (dont ' + mok + '/' + MUT.length + ' mutations detectees), ' + ko + ' echec(s).');
process.exit(ko === 0 ? 0 : 1);
