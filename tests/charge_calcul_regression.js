// Thermosys - test du calcul CHARGE (module simplifie) : champs lus, latente de l'air neuf, traductions
// Usage (depuis le dossier files) :  node tests\charge_calcul_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
/* reference independante : Hyland-Wexler (ASHRAE Fundamentals ch.1), rho 1,2 ; hfg 2501 kJ/kg */
function pwsHW(t) { const T = t + 273.15; return Math.exp(-5.8002206e3 / T + 1.3914993 - 4.8640239e-2 * T + 4.1764768e-5 * T * T - 1.4452093e-8 * T ** 3 + 6.5459673 * Math.log(T)); }
const Wr = (t, rh) => { const p = rh / 100 * pwsHW(t); return 0.62198 * p / (101325 - p); };
function latRef(Q, Te, he, Ti) { return Q / 3600 * 1.2 * 2501000 * Math.max(0, Wr(Te, he) - Wr(Ti, 50)) / 1000; }
function run(h, vals, lng) {
  const m = /<script id="charge-50-module">([\s\S]*?)<\/script>/.exec(h); if (!m) return null;
  const els = {}; const base = { chgSurf: 100, chgH: 2.7, chgIso: 0.9, chgSol: 30, chgPers: 4, chgEquip: 500, chgText: 35, chgTint: 24, chgType: 'bur' };
  Object.assign(els, base, vals);
  const E = {}; Object.keys(els).forEach(k => { if (els[k] !== undefined) E[k] = { value: String(els[k]) }; });
  E.chgResult = { textContent: '' }; E.chgReco = { textContent: '' };
  const win = { lang: lng || 'fr' };
  new Function('window', 'document', 'setInterval', m[1])(win, { readyState: 'complete', getElementById: id => E[id] || null, addEventListener() { } }, () => 1);
  win.calcCharge();
  return { res: E.chgResult.textContent, reco: E.chgReco.textContent };
}
const W = (s, re) => { const m = re.exec(s); return m ? parseFloat(m[1]) : NaN; };
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  let r;
  try { r = run(h, { chgVit: 15, chgVmc: 0.5 }); } catch (e) { ok(false, 'execution : ' + e.message); return f; }
  ok(r, 'module charge-50 present'); if (!r) return f;
  const ren = 100 * 2.7 * 0.5 * 1.2 * 1006 * 11 / 3600;
  ok(Math.abs(W(r.res, /Renouvellement:\s+(\d+) W/) - ren) <= 1, 'renouvellement lu dans chgVmc (0,5 vol/h)');
  ok(Math.abs(W(r.res, /TOTAL: ([\d.]+) kW/) - (990 + 2250 + 300 + 500 + ren) / 1000) < 0.006, 'total sans latente air neuf (cas de base)');
  ok(/non inclus : renseignez/.test(r.res) && !/\+ latent air neuf/.test(r.res), 'humidite vide : latente air neuf non incluse et message');
  ok(/latente de l’air neuf non incluse/.test(r.res), 'hypotheses : non incluse (FR)');
  let r3 = run(h, { chgVit: 15, chgVmc: 3 });
  ok(Math.abs(W(r3.res, /Renouvellement:\s+(\d+) W/) - ren * 6) <= 2, 'chgVmc = 3 : renouvellement x6');
  let r4 = run(h, { chgVit: 40, chgVmc: 0.5 });
  ok(W(r4.res, /Apports solaires:\s+(\d+) W/) === 6000, 'chgVit = 40 : apports solaires 40 x 150');
  let r5 = run(h, {});
  ok(Math.abs(W(r5.res, /Renouvellement:\s+(\d+) W/) - ren * 3) <= 2, 'champs absents : repli sur la valeur par type (1,5 vol/h bureau)');
  ok(W(r5.res, /Apports solaires:\s+(\d+) W/) === 2250, 'champ vitrage absent : 15 % de la surface');
  const cases = [[35, 60, 24], [40, 60, 24], [33, 70, 24], [40, 25, 24], [30, 80, 26], [20, 80, 24]];
  cases.forEach(([te, he, ti]) => {
    const rr = run(h, { chgVit: 15, chgVmc: 0.5, chgText: te, chgTint: ti, chgHext: he });
    const lat = W(rr.res, /\+ latent air neuf[^:]*: ([\d.]+) kW/), ref = latRef(100 * 2.7 * 0.5, te, he, ti);
    ok(Math.abs(lat - ref) <= Math.max(0.011, ref * 0.02), 'latente air neuf ' + te + ' C / ' + he + ' % : ' + lat + ' vs ref ' + ref.toFixed(3));
    const tot2 = W(rr.res, /TOTAL avec latent air neuf : ([\d.]+) kW/), t1 = W(rr.res, /TOTAL avec latent personnes : ([\d.]+) kW/);
    ok(Math.abs(tot2 - t1 - lat) <= 0.011, 'total avec latente air neuf = total occupants + latente (' + te + ')');
  });
  const rh = run(h, { chgVit: 15, chgVmc: 0.5, chgText: 40, chgTint: 24, chgHext: 60 });
  const t2 = W(rh.res, /TOTAL avec latent air neuf : ([\d.]+) kW/), rule = 50;
  const needRef = Math.max(Math.ceil(t2 * 1.2 / 1.5) * 1.5, 100 * rule / 1000);
  ok(Math.abs(W(rh.reco, /: ([\d.]+) kW/) - needRef) <= 1.5, 'recommandation fondee sur le total avec latente air neuf');
  ok(/humidité ext\. 60 %/.test(rh.res) && /m³\/h/.test(rh.res), 'humidite et debit affiches dans le resultat');
  const rn = run(h, { chgVit: 15, chgVmc: 0.5, chgText: 20, chgTint: 24, chgHext: 30 });
  ok(W(rn.res, /\+ latent air neuf[^:]*: ([\d.]+) kW/) === 0, 'air exterieur plus sec que l’interieur : latente air neuf nulle (pas de valeur negative)');
  const re = run(h, { chgVit: 15, chgVmc: 0.5, chgText: 40, chgTint: 24, chgHext: 60 }, 'en');
  ok(/\+ fresh-air latent \(\d+ m³\/h, outdoor RH 60 %\): [\d.]+ kW/.test(re.res) && /TOTAL incl\. fresh-air latent: /.test(re.res) && /fresh-air latent included/.test(re.res), 'sortie anglaise complete');
  const rb = run(h, { chgVit: 15, chgVmc: 0.5, chgHext: 150 });
  ok(/non inclus : renseignez/.test(rb.res), 'humidite > 100 % refusee (latente non incluse)');
  /* traductions espagnoles : on execute les vraies regles du traducteur sur les lignes anglaises produites */
  const stmts = []; ['if((a=/^Assumptions: glazing (', 'if((a=/^\\+ fresh-air latent \\(', 'if((a=/^TOTAL incl\\. fresh-air latent: ', "if(k==='ℹ️ Fresh-air latent not included"].forEach(st => {
    const i = h.indexOf(st); if (i < 0) { ok(false, 'regle de traduction absente : ' + st); return; }
    const j = h.indexOf(';\n', h.indexOf('return', i)); stmts.push(h.slice(i, j + 1));
  });
  const cv = x => String(x).replace('.', ','), cvAll = s => String(s).replace(/\d+(?:\.\d+)?/g, cv);
  let tr; try { tr = new Function('k', 'cv', 'cvAll', 'var a; ' + stmts.join('\n') + ' return null;'); } catch (e) { ok(false, 'regles espagnoles : syntaxe ' + e.message); tr = () => null; }
  const en = run(h, { chgVit: 15, chgVmc: 0.5, chgText: 40, chgTint: 24, chgHext: 60 }, 'en').res.split('\n').map(l => l.replace(/\s+/g, ' ').trim());
  const en2 = run(h, { chgVit: 15, chgVmc: 0.5 }, 'en').res.split('\n').map(l => l.replace(/\s+/g, ' ').trim());
  const T = (ls, re) => { const l = ls.find(x => re.test(x)); return l ? tr(l, cv, cvAll) : null; };
  ok(/^\+ latente del aire exterior \(\d+ m³\/h, HR ext\. 60 %\): [\d,]+ kW$/.test(T(en, /^\+ fresh-air latent/) || ''), 'ES : ligne latente air neuf');
  ok(/^TOTAL con latente del aire exterior: [\d,]+ kW  \(\d+ W\/m²\)$/.test(T(en, /^TOTAL incl\. fresh-air latent/) || ''), 'ES : ligne total avec latente air neuf');
  ok(/acristalamiento 15 m², renovación de aire 0,5 vol\/h/.test(T(en, /^Assumptions/) || '') && /latente del aire exterior incluida \(humedad ext\. 60 %, interior 50 %\)/.test(T(en, /^Assumptions/) || ''), 'ES : hipotesis (latente incluida)');
  ok(/latente del aire exterior no incluida/.test(T(en2, /^Assumptions/) || ''), 'ES : hipotesis (latente non incluida)');
  ok(/Latente del aire exterior no incluida: indique la humedad exterior simultánea/.test(T(en2, /^ℹ️/) || ''), 'ES : message humidite manquante');
  ok(h.indexOf('"Coincident outdoor humidity (%):": "Humedad exterior simultánea (%):"') > 0, 'etiquette espagnole du champ humidite');
  /* interface */
  ok(h.split('id="chgHext"').length - 1 === 1 && /placeholder="—"/.test(h), 'champ humidite exterieure present une fois, vide par defaut');
  ok(h.indexOf('<select class="fsel" id="chgOrient">') < 0 && h.indexOf("['Orientation', chgOrientEl") < 0, 'champ Orientation retire (page et PDF)');
  ok(h.indexOf("id=\"chgHextLbl\")") < 0 && h.indexOf("getElementById('chgHextLbl')") > 0, 'etiquette du champ humidite traduite FR/EN');
  ok(h.indexOf("Humidité ext. simultanée") > 0, 'PDF : humidite exterieure indiquee');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['vitrage ignore', "vit=(isFinite(vi)&&vi>=0)?vi:S*0.15", "vit=S*0.15"],
  ['renouvellement ignore', "ach=(isFinite(am)&&am>=0)?am:", "ach=0*am+"],
  ['constante latente fausse', "Qa/3600*1.2*2501000*", "Qa/3600*1.2*2400000*"],
  ['debit double compte', "Qa=S*H*ach, latA=0", "Qa=S*H*ach*2, latA=0"],
  ['humidite interieure 60 %', "wrat(Ti,50)", "wrat(Ti,60)"],
  ['recommandation sans latente air neuf', "Math.ceil(all2*1.2/1.5)", "Math.ceil(all*1.2/1.5)"],
  ['humidite > 100 acceptee', "he>0&&he<=100", "he>0"],
  ['latente toujours ajoutee sans humidite', "hasL=isFinite(he)&&he>0&&he<=100", "hasL=true"],
  ['formule Bolton modifiee', "17.67*t/(t+243.5)", "17.0*t/(t+243.5)"],
  ['latente negative non protegee', "Math.max(0,wrat(Te,he)-wrat(Ti,50))", "(wrat(Te,he)-wrat(Ti,50))"],
  ['orientation reintroduite', "id=\"chgHext\" type=\"number\"", "id=\"chgHext\" type=\"number\" data-x=\"1\"></div><select class=\"fsel\" id=\"chgOrient\"></select><div hidden"],
  ['regle espagnole retiree', "'+ latente del aire exterior ('", "'+ latente ('"],
  ['regle espagnole du total retiree', "TOTAL con latente del aire exterior: ", "TOTAL: "],
  ['etiquette espagnole retiree', '"Coincident outdoor humidity (%):": "Humedad exterior simultánea (%):"', '"Coincident outdoor humidity (%):x": "Humedad exterior simultánea (%):"'],
  ['PDF sans humidite', "['Humidité ext. simultanée'", "['Humidité x'"],
  ['total latente air neuf faux', "all2=all+latA", "all2=all"]
];
let surv = 0;
for (const m of MUT) {
  const c = html0.split(m[1]).length - 1; if (c !== 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const h2 = html0.split(m[1]).join(m[2]);
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: h2, encoding: 'utf8', maxBuffer: 1 << 29 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
