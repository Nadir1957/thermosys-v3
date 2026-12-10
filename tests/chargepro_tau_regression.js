// Thermosys - Tests du ciel clair ASHRAE « tau » de CHARGE PRO (saisie facultative des profondeurs optiques taub et taud de la station)
// Usage (depuis le dossier files) :  node tests\chargepro_tau_regression.js     (ou : node tests\chargepro_tau_regression.js chemin\index.html)
// Codes de sortie : 0 = tout est bon ; 1 = au moins une verification echoue ; 2 = fichier ou module illisible.
//
// REFERENCE : 5 fiches « Climatic Design Conditions » d'ASHRAE (editions 2009 a 2025) fournies par l'utilisateur : Singapour (Changi, 2 fiches), Mumbai (2 fiches), Inde (1 fiche).
//   Chaque fiche donne, pour chaque mois, taub, taud et les irradiances de midi solaire (Ebn : direct normal ; Edh : diffus horizontal) du 21 du mois, en W/m2 arrondis a l'unite.
//
// CE QUE CE TEST VERIFIE, ET CE QU'IL NE VERIFIE PAS (rien n'est cache) :
//  - Le modele « tau » du moteur retrouve les 60 couples (direct, diffus) publies : ecart maximal attendu 4,1 W/m2 en direct et 1,3 W/m2 en diffus (tolerances : 5 et 2 W/m2).
//    Les valeurs publiees sont arrondies a l'unite ; le soleil du moteur (declinaison simplifiee) explique l'essentiel du reste.
//  - Aucune donnee de station n'est dans l'application (donnees ASHRAE sous licence) : l'utilisateur saisit les 12 valeurs. Le test verifie la lecture de cette saisie (separateurs, virgule decimale, erreurs).
//  - Le test NE compare PAS la charge frigorifique complete a une reference avec ces irradiances : seul le rayonnement de midi est verifie. L'exemple d'Atlanta (autre test) reste la seule comparaison de charge.
//  - Les 5 fiches couvrent des latitudes de 1 a 21 degres Nord, climats humides : pas de verification en climat sec, ni dans l'hemisphere sud, ni en haute latitude.
//  - Mutations volontaires : chacune doit faire echouer au moins une verification.
'use strict';
const fs = require('fs');
const path = require('path');
const htmlFile = process.argv[2] || path.join('dist', 'index.html');
let HTML; try { HTML = fs.readFileSync(htmlFile, 'utf8').replace(/\r\n/g, '\n'); } catch (e) { console.error('Fichier illisible : ' + htmlFile); process.exit(2); }

const ST = [{"nom": "Singapore_Changi", "lat": 1.3678, "taub": [0.471, 0.467, 0.482, 0.482, 0.463, 0.464, 0.473, 0.489, 0.515, 0.498, 0.457, 0.459], "taud": [2.303, 2.296, 2.253, 2.256, 2.322, 2.322, 2.295, 2.236, 2.153, 2.21, 2.34, 2.351], "ebn": [857.0, 865.0, 847.0, 828.0, 822.0, 809.0, 807.0, 811.0, 807.0, 828.0, 863.0, 861.0], "edh": [135.0, 138.0, 144.0, 140.0, 127.0, 124.0, 129.0, 141.0, 157.0, 149.0, 129.0, 128.0]}, {"nom": "Singapore", "lat": 1.3678, "taub": [0.47, 0.481, 0.489, 0.486, 0.474, 0.485, 0.477, 0.519, 0.55, 0.577, 0.483, 0.471], "taud": [2.299, 2.251, 2.236, 2.246, 2.289, 2.26, 2.29, 2.148, 2.057, 1.962, 2.26, 2.305], "ebn": [861.0, 857.0, 845.0, 829.0, 817.0, 794.0, 807.0, 790.0, 783.0, 766.0, 843.0, 854.0], "edh": [137.0, 145.0, 147.0, 142.0, 132.0, 133.0, 130.0, 155.0, 174.0, 192.0, 141.0, 134.0]}, {"nom": "India", "lat": 20.9, "taub": [0.406, 0.41, 0.463, 0.498, 0.549, 0.699, 0.74, 0.667, 0.57, 0.54, 0.516, 0.442], "taud": [2.25, 2.25, 2.108, 2.049, 1.971, 1.692, 1.628, 1.767, 1.972, 1.971, 1.993, 2.144], "ebn": [859.0, 881.0, 846.0, 819.0, 771.0, 658.0, 632.0, 682.0, 746.0, 748.0, 741.0, 804.0], "edh": [127.0, 135.0, 161.0, 173.0, 186.0, 243.0, 260.0, 227.0, 182.0, 176.0, 164.0, 138.0]}, {"nom": "Mumbai", "lat": 19.089, "taub": [0.453, 0.452, 0.507, 0.548, 0.557, 0.664, 0.689, 0.629, 0.57, 0.588, 0.532, 0.492], "taud": [2.143, 2.156, 2.022, 1.957, 1.975, 1.765, 1.717, 1.845, 1.981, 1.89, 1.995, 2.05], "ebn": [819.0, 846.0, 812.0, 781.0, 765.0, 680.0, 665.0, 710.0, 749.0, 715.0, 737.0, 764.0], "edh": [144.0, 150.0, 177.0, 191.0, 185.0, 226.0, 238.0, 210.0, 182.0, 193.0, 166.0, 154.0]}, {"nom": "Mumbai", "lat": 19.089, "taub": [0.473, 0.466, 0.542, 0.594, 0.593, 0.699, 0.782, 0.688, 0.592, 0.609, 0.541, 0.495], "taud": [2.077, 2.114, 1.921, 1.831, 1.871, 1.701, 1.558, 1.725, 1.934, 1.843, 1.944, 2.033], "ebn": [795.0, 829.0, 779.0, 742.0, 734.0, 654.0, 603.0, 666.0, 729.0, 695.0, 725.0, 757.0], "edh": [153.0, 155.0, 195.0, 215.0, 205.0, 240.0, 278.0, 236.0, 190.0, 201.0, 174.0, 156.0]}];
const CUM = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

function grab(html, id) { const o = '<script id="' + id + '">', a = html.indexOf(o); if (a < 0) return null; const b = html.indexOf('</script>', a); return html.slice(a + o.length, b); }
function loadCLE(html) { const code = grab(html, 'chargepro-module'); if (!code) return null; const w = {}; try { new Function('window', code)(w); } catch (e) { return null; } return w.CLE || null; }

function cle(extra) {
  const base = { lat: 1.37, alt: 7, Ti: 24, Tmax: 33, dtr: 6, Wout: 0.0195, Wi: 0.0093, month: 1, day: 21, clear: 1.07, Vroom: 270, climate: 'tropical' };
  const wall = { type: 'wall', adj: 'ext', area: 20, az: 180, abs: 0.6, tilt: 90, layers: [{ d: 0.2, k: 1.7, rho: 2300, cp: 900 }, { d: 0.08, k: 0.04, rho: 30, cp: 1400 }] };
  const roof = { type: 'roof', adj: 'ext', area: 30, abs: 0.6, tilt: 0, layers: [{ d: 0.15, k: 1.7, rho: 2300, cp: 900 }, { d: 0.08, k: 0.04, rho: 30, cp: 1400 }] };
  const c = Object.assign({}, base); c.surfaces = [wall, roof];
  c.windows = [{ area: 4, az: 180, tilt: 90, U: 2.8, shgc: 0.7, tau: 0.78, iac: 1, fr: 0.1, oh: null }];
  return Object.assign(c, extra || {});
}

// retourne la liste des verifications : [nom, ok]
function checks(html) {
  const out = []; const ck = (n, ok) => out.push([n, !!ok]);
  const CLE = loadCLE(html);
  ck('module CHARGE PRO charge et exporte tauSky, parseTau, tauMonth', CLE && typeof CLE.tauSky === 'function' && typeof CLE.parseTau === 'function' && typeof CLE.tauMonth === 'function');
  if (!CLE || !CLE.tauSky) return out;

  // 1. irradiances de midi : 5 stations x 12 mois
  let mb = 0, md = 0, sb = 0, n = 0;
  ST.forEach(function (s) {
    for (let k = 0; k < 12; k++) {
      const nn = CUM[k] + 21, sp = CLE.sun(s.lat, nn, 12), r = CLE.tauSky(sp, nn, s.taub[k], s.taud[k]);
      const eb = r ? Math.abs(r.Gbn - s.ebn[k]) : 1e9, ed = r ? Math.abs(r.Gdh - s.edh[k]) : 1e9;
      mb = Math.max(mb, eb); md = Math.max(md, ed); sb += eb; n++;
      ck(s.nom + ', mois ' + (k + 1) + ' : direct a 5 W/m2 pres', eb <= 5);
      ck(s.nom + ', mois ' + (k + 1) + ' : diffus a 2 W/m2 pres', ed <= 2);
    }
  });
  ck('ecart moyen direct <= 2,5 W/m2 (60 valeurs)', n === 60 && sb / n <= 2.5);

  // 2. nuit, entrees invalides, sens de variation
  const nuit = CLE.sun(1.37, 21, 0);
  const rn = CLE.tauSky(nuit, 21, 0.47, 2.3);
  ck('nuit : irradiance nulle', rn && rn.Gbn === 0 && rn.Gdh === 0);
  const jour = CLE.sun(20.9, 202, 12);
  ck('tau invalide (0, negatif, absent) : pas de ciel (null)', CLE.tauSky(jour, 202, 0, 2.3) === null && CLE.tauSky(jour, 202, 0.5, -1) === null && CLE.tauSky(jour, 202, undefined, 2.3) === null && CLE.tauSky(jour, 202, NaN, 2.3) === null);
  const a = CLE.tauSky(jour, 202, 0.45, 2.1), b = CLE.tauSky(jour, 202, 0.75, 2.1), d2 = CLE.tauSky(jour, 202, 0.45, 2.8);
  ck('taub plus grand : direct plus faible', a && b && b.Gbn < a.Gbn);
  ck('taud plus grand : diffus plus faible', a && d2 && d2.Gdh < a.Gdh);
  const bas = CLE.sun(20.9, 202, 7);
  ck('soleil bas : direct inferieur a midi', CLE.tauSky(bas, 202, 0.45, 2.1).Gbn < a.Gbn);

  // 2b. soleil bas et haut : equation d'ASHRAE reimplementee dans le test (verifie la saisie des coefficients ; la verite vient du controle des 60 valeurs de midi)
  const ref = function (alt, n, tb, td) {
    const be = alt, m = 1 / (Math.sin(be * Math.PI / 180) + 0.50572 * Math.pow(6.07995 + be, -1.6364));
    const ab = 1.454 - 0.406 * tb - 0.268 * td + 0.021 * tb * td, ad = 0.507 + 0.205 * tb - 0.080 * td - 0.190 * tb * td;
    const E0 = 1367 * (1 + 0.033 * Math.cos(2 * Math.PI * (n - 3) / 365));
    return [E0 * Math.exp(-tb * Math.pow(m, ab)), E0 * Math.exp(-td * Math.pow(m, ad))];
  };
  [2, 5, 10, 20, 40, 65, 88].forEach(function (alt) {
    const sp = { cz: Math.sin(alt * Math.PI / 180) }, r = CLE.tauSky(sp, 100, 0.52, 2.05), q = ref(alt, 100, 0.52, 2.05);
    ck('hauteur du soleil ' + alt + ' degres : direct et diffus conformes a l\'equation d\'ASHRAE', r && Math.abs(r.Gbn - q[0]) < 1e-6 * Math.max(1, q[0]) + 1e-9 && Math.abs(r.Gdh - q[1]) < 1e-6 * Math.max(1, q[1]) + 1e-9);
  });

  // 3. lecture de la saisie
  const P = CLE.parseTau;
  const L1 = '0.471 0.467 0.482 0.482 0.463 0.464 0.473 0.489 0.515 0.498 0.457 0.459';
  const r1 = P(L1, 'b');
  ck('lecture : 12 valeurs separees par des espaces', r1 && r1.v && r1.v.length === 12 && r1.v[0] === 0.471 && r1.v[11] === 0.459);
  ck('lecture : tabulations et retours a la ligne', (function () { const r = P(L1.split(' ').join('\t'), 'b'); const r2 = P(L1.split(' ').join('\n'), 'b'); return r && r.v && r2 && r2.v && r.v.length === 12 && r2.v.length === 12; })());
  ck('lecture : virgule decimale (0,471 0,467 ...)', (function () { const r = P(L1.replace(/\./g, ','), 'b'); return r && r.v && r.v[0] === 0.471 && r.v[8] === 0.515; })());
  ck('lecture : valeurs separees par des virgules et des espaces', (function () { const r = P(L1.split(' ').join(', '), 'b'); return r && r.v && r.v.length === 12 && r.v[1] === 0.467; })());
  ck('lecture : valeurs separees par des virgules sans espace', (function () { const r = P(L1.split(' ').join(','), 'b'); return r && r.v && r.v.length === 12; })());
  ck('lecture : point-virgule', (function () { const r = P(L1.split(' ').join(';'), 'b'); return r && r.v && r.v.length === 12; })());
  ck('lecture : vide ou espaces -> null (rien a signaler)', P('', 'b') === null && P('   ', 'b') === null && P(undefined, 'b') === null);
  ck('lecture : 11 valeurs -> erreur count', (function () { const r = P(L1.split(' ').slice(0, 11).join(' '), 'b'); return r && r.err === 'count' && !r.v; })());
  ck('lecture : 13 valeurs -> erreur count', (function () { const r = P(L1 + ' 0.5', 'b'); return r && r.err === 'count'; })());
  ck('lecture : texte -> erreur format', (function () { const r = P(L1.replace('0.482', 'abc'), 'b'); return r && r.err === 'format'; })());
  ck('lecture : taub hors plage (>1,5) -> erreur range', (function () { const r = P(L1.replace('0.482', '4.82'), 'b'); return r && r.err === 'range'; })());
  ck('lecture : taub hors plage (<0,1) -> erreur range', (function () { const r = P(L1.replace('0.482', '0.05'), 'b'); return r && r.err === 'range'; })());
  ck('lecture : valeurs de taub refusees pour taud (plage 0,5 a 3,5)', (function () { const r = P(L1, 'd'); return r && r.err === 'range'; })());
  const L2 = '2.303 2.296 2.253 2.256 2.322 2.322 2.295 2.236 2.153 2.210 2.340 2.351';
  ck('lecture : taud valides acceptes', (function () { const r = P(L2, 'd'); return r && r.v && r.v.length === 12 && r.v[11] === 2.351; })());
  ck('lecture : valeur negative refusee', (function () { const r = P(L1.replace('0.482', '-0.482'), 'b'); return r && !r.v; })());

  // 4. valeurs du mois
  const tb = P(L1, 'b').v, td = P(L2, 'd').v;
  const tm = (m, t) => CLE.tauMonth({ month: m, tau: t });
  ck('mois 1 : taub et taud de janvier', (function () { const r = tm(1, { b: tb, d: td }); return r && r[0] === 0.471 && r[1] === 2.303; })());
  ck('mois 7 : taub et taud de juillet', (function () { const r = tm(7, { b: tb, d: td }); return r && r[0] === 0.473 && r[1] === 2.295; })());
  ck('mois 12 : taub et taud de decembre', (function () { const r = tm(12, { b: tb, d: td }); return r && r[0] === 0.459 && r[1] === 2.351; })());
  ck('tau absent ou incomplet : null', tm(7, undefined) === null && tm(7, { b: tb }) === null && tm(7, { b: tb, d: td.slice(0, 11) }) === null);
  ck('valeur du mois hors plage : null', (function () { const t = tb.slice(); t[6] = 9; return tm(7, { b: t, d: td }) === null && tm(1, { b: t, d: td }) !== null; })());

  // 5. calcul complet
  const run = (extra) => CLE.runDay(cle(extra), {});
  const T0 = run({}).peak.total, Tnull = run({ tau: null }).peak.total;
  ck('sans tau : resultat identique a tau = null (comportement inchange)', T0 === Tnull && isFinite(T0));
  const tau = { b: tb, d: td }, T1 = run({ tau: tau }).peak.total;
  ck('avec tau : charge finie et differente de Hottel (> 0,1 %)', isFinite(T1) && Math.abs(T1 - T0) / T0 > 0.001);
  ck('avec tau : facteur de clarte et type de ciel ignores', run({ tau: tau, clear: 0.8, climate: 'midlat-winter' }).peak.total === T1);
  ck('sans tau : le facteur de clarte agit (controle)', run({ clear: 0.8 }).peak.total !== T0);
  const tb2 = tb.slice(); tb2[6] = 0.7;
  ck('tau de juillet modifie : janvier inchange', run({ month: 1, tau: { b: tb2, d: td } }).peak.total === T1);
  ck('tau de juillet modifie : juillet change', run({ month: 7, tau: { b: tb2, d: td } }).peak.total !== run({ month: 7, tau: tau }).peak.total);
  ck('taub plus grand (ciel moins clair) : charge plus faible', (function () { const t = tb.map(function (x) { return x + 0.25; }); return run({ tau: { b: t, d: td } }).peak.total < T1; })());
  ck('scanMonths avec tau : 12 mois, valeurs finies', (function () { const r = CLE.scanMonths(cle({ tau: tau }), {}); return r.rows.length === 12 && r.rows.every(function (x) { return isFinite(x.total); }); })());

  // 6. interface, note imprimable, textes (lecture du fichier)
  ck('interface : champs cp_taub, cp_taud et zone d\'etat', html.indexOf('id="cp_taub"') > 0 && html.indexOf('id="cp_taud"') > 0 && html.indexOf('id="cp_taustat"') > 0);
  ck('interface : saisie lue par le moteur (parseTau b et d) et transmise (c.tau)', html.indexOf("CLE.parseTau($('cp_taub')") > 0 && html.indexOf("CLE.parseTau($('cp_taud')") > 0 && html.indexOf('c.tau = { b: tpb.v, d: tpd.v }') > 0);
  ck('interface : etat affiche (showTau appele)', html.indexOf('showTau(tpb, tpd, !!c.tau);') > 0);
  ck('interface : l\'exemple vide les deux champs', html.indexOf("clear: 1.07, taub: '', taud: '' };") > 0);
  ck('note imprimable : ligne « ciel clair ASHRAE tau » avec les valeurs du mois', html.indexOf("(c.tau ? [T('Ciel clair (ASHRAE « tau »)'") > 0 && html.indexOf("c.tau.b[month - 1]") > 0);
  ck('note imprimable : ligne de sources ASHRAE tau (FR, EN, ES)', html.indexOf('(ciel clair « tau », facultatif)') > 0 && html.indexOf('(optional “tau” clear sky)') > 0 && html.indexOf('(cielo despejado «tau», opcional)') > 0);
  ck('aide : texte « comparé » complete (FR, EN, ES)', html.indexOf('ciel clair « tau » d’ASHRAE (facultatif) recoupé') > 0 && html.indexOf('ASHRAE “tau” clear sky (optional) cross-checked') > 0 && html.indexOf('cielo despejado «tau» de ASHRAE (opcional) contrastado') > 0);
  ck('aide : limites completees (FR, EN, ES)', html.indexOf('non corrigé par défaut') > 0 && html.indexOf('not corrected by default') > 0 && html.indexOf('no corregida por defecto') > 0);
  ck('aide : la charge complete avec ces valeurs est declaree non comparee (FR, EN, ES)', html.indexOf('n’a pas été comparée à une référence') > 0 && html.indexOf('has not been compared with a reference') > 0 && html.indexOf('no se ha comparado con una referencia') > 0);
  ck('espagnol : libelles, note et etats de la saisie', html.indexOf('"ASHRAE optical depths τb, January to December (optional):": "Profundidades ópticas ASHRAE τb') > 0 && html.indexOf('"τd: value outside the accepted range (0.5 to 3.5).": "τd: valor fuera del rango admitido (de 0,5 a 3,5)."') > 0 && html.indexOf('"Hottel model used.": "Se utiliza el modelo de Hottel."') > 0);
  ck('espagnol : note imprimable (cle anglaise exacte)', html.indexOf('"Clear sky (ASHRAE “tau”)": "Cielo despejado (ASHRAE «tau»)"') > 0);
  ck('aucune valeur de station n\'est embarquee (donnees ASHRAE sous licence)', html.indexOf('0.471, 0.467') < 0 && html.indexOf('0.471 0.467 0.482 0.482') < 0 && html.indexOf('2.303, 2.296') < 0);
  ck('aucune erreur de syntaxe dans le module', !!loadCLE(html));
  return out;
}

// mutations : [description, ancre, remplacement] appliquees au module ou au fichier ; chacune doit faire echouer au moins une verification
const MUT = [
  ['coefficient ab : 0,406 -> 0,306', '1.454 - 0.406 * tb', '1.454 - 0.306 * tb'],
  ['coefficient ad : -0,190 -> +0,190', '- 0.190 * tb * td', '+ 0.190 * tb * td'],
  ['E0 sans le decalage de 3 jours (n - 3 -> n)', 'Math.cos(2 * PI * (n - 3) / 365)', 'Math.cos(2 * PI * (n) / 365)'],
  ['diffus calcule avec taub au lieu de taud', 'Gdh: E0 * Math.exp(-td * Math.pow(m, ad))', 'Gdh: E0 * Math.exp(-tb * Math.pow(m, ad))'],
  ['masse d\'air : 0,50572 -> 0,5', '0.50572 *', '0.5 *'],
  ['masse d\'air : exposant -1,6364 -> -1,5', '-1.6364', '-1.5'],
  ['garde de nuit supprimee', 'if (s.cz <= 0.017) { return { Gbn: 0, Gdh: 0 }; }\n    var beta', 'var beta'],
  ['facteur de clarte non remis a 1 avec tau', 'if (tauOn) { kc = 1; }', 'if (tauOn) { /* rien */ }'],
  ['mois decale (c.month - 1 -> c.month - 2)', 'var i = (c.month || 7) - 1,', 'var i = (c.month || 7) - 2,'],
  ['ciel tau jamais applique au calcul', 'if (tauOn) { cs = tauSky(sunp, n, tauOn[0], tauOn[1]); }', ''],
  ['lecture : controle des 12 valeurs retire', "if (parts.length !== 12) { return { err: 'count' }; }", ''],
  ['lecture : plage de taub elargie (1,5 -> 15)', 'TAU_B = [0.1, 1.5]', 'TAU_B = [0.1, 15]'],
  ['lecture : virgule decimale non convertie', ".replace(/^,+|,+$/g, '').replace(',', '.')", ".replace(/^,+|,+$/g, '')"],
  ['interface : saisie non transmise au moteur', 'c.tau = { b: tpb.v, d: tpd.v }', 'c.tauX = { b: tpb.v, d: tpd.v }'],
  ['interface : champ taud supprime', 'id="cp_taud"', 'id="cp_taudX"'],
  ['note imprimable : valeurs du mois non affichees', 'c.tau.b[month - 1]', 'c.tau.b[0]'],
  ['espagnol : libelle de la saisie retire', '"ASHRAE optical depths τb, January to December (optional):": "Profundidades', '"X": "Profundidades'],
  ['aide : limite « non comparee » retiree (FR)', 'n’a pas été comparée à une référence', 'a été comparée'],
  ['export de tauSky retire', 'tauSky: tauSky, parseTau', 'parseTau'],
  ['une valeur de station embarquee', '<script id="chargepro-module">', '<script id="chargepro-module">/* 0.471 0.467 0.482 0.482 */']
];

const base = checks(HTML);
let fails = base.filter(function (x) { return !x[1]; });
base.filter(function (x) { return !x[1]; }).forEach(function (x) { console.log('ECHEC : ' + x[0]); });
let ok = base.length - fails.length;
console.log('Verifications : ' + ok + '/' + base.length + ' reussies');
let miss = 0, tot = 0;
console.log('Mutations (chacune doit etre detectee)');
MUT.forEach(function (m) {
  const parts = HTML.split(m[1]);
  if (parts.length !== 2) { console.log('  ancre introuvable ou non unique (' + (parts.length - 1) + ') : ' + m[0]); miss++; tot++; return; }
  const mh = parts[0] + m[2] + parts[1];
  let det; try { det = checks(mh).some(function (x) { return !x[1]; }); } catch (e) { det = true; }
  tot++; if (!det) { miss++; console.log('  NON DETECTEE : ' + m[0]); } else { console.log('  detectee : ' + m[0]); }
});
const nf = fails.length + miss;
console.log(nf ? ('ECHEC : ' + fails.length + ' verification(s) et ' + miss + ' mutation(s) non detectee(s)') : ('TOUT EST BON : ' + base.length + ' verification(s) reussie(s) (dont ' + (tot - miss) + '/' + tot + ' mutations detectees), 0 echec(s).'));
process.exit(nf ? 1 : 0);
