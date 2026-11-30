// Test de non-regression : fiche catalogue cv02 (Climaveneta TECS2-G05) remplace la reference non confirmee VDOF-Z 2802
const fs = require('fs'), path = require('path'), vm = require('vm'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
const h = fs.readFileSync(path.join(__dirname, '..', 'dist/index.html'), 'utf8');
function scr(id){ const i = h.indexOf('<script id="' + id + '">'); if (i < 0) return null; const a = h.indexOf('>', i) + 1; return h.slice(a, h.indexOf('</script>', a)); }
const fx = scr('catalog-fix15'), dc = scr('lang-cv02-tecs2');
t('bloc catalog-fix15 present', !!fx); t('bloc dictionnaire present', !!dc);
t('appel __catFix15 apres __catFix14', h.indexOf('window.__catFix14&&window.__catFix14();window.__catFix15&&window.__catFix15();') >= 0);
t('entree VDOF retiree de la liste devis', h.indexOf('"n":"VDOF Centrifuge 1000kW"') < 0 && h.indexOf('IPLV 8.80') < 0 || h.indexOf('"m":"VDOF-Z 2802","pw":"1000 kW"') < 0);
const ctx = { window: {}, PRODS: [{ id: 'cv02', m: 'VDOF-Z 2802', pow: '1000 kW', sub: 'Fiche en cours de vérification', note_dz: 'x' }, { id: 'cv01', m: 'FX-G05 0751 – 1801' }] };
ctx.window = ctx; vm.createContext(ctx); vm.runInContext(fx, ctx); ctx.__catFix15();
const p = ctx.PRODS[0];
t('modele TECS2-G05', /^TECS2-G05/.test(p.m) && p.ser === 'TECS2-G05');
t('plage 218-1313 kW', p.pow === '218–1313 kW' && p.detail['Plage de puissance frigorifique'] === '218 – 1313 kW');
t('R513A', /R513A/.test(p.detail['Réfrigérant']) && /R513A/.test(p.detail_en['Refrigerant']));
t('plus de reference non confirmee', JSON.stringify(p).indexOf('non confirmée') < 0 && JSON.stringify(p).indexOf('not confirmed') < 0);
t('source datee', /02-2019/.test(p.detail['Source des données']) && /02-2019/.test(p.detail_en['Data source']));
t('fiche cv01 intacte', ctx.PRODS[1].m === 'FX-G05 0751 – 1801');
const c2 = { window: {} }; c2.window = c2; vm.createContext(c2); vm.runInContext(dc, c2);
const es = c2.I18N3.dict.es, en = c2.ENFIX.dict; let miss = [];
const strs = [p.n, p.sub].concat(p.feat, Object.keys(p.detail), Object.values(p.detail));
strs.forEach(s => { if (!(s in es)) miss.push('ES:' + s.slice(0, 50)); if (!(s in en)) miss.push('EN:' + s.slice(0, 50)); });
t('FR->EN et FR->ES complets' + (miss.length ? ' (' + miss.slice(0, 3).join(' | ') + ')' : ''), miss.length === 0);
let miss2 = []; [].concat(p.feat_en, Object.keys(p.detail_en), Object.values(p.detail_en)).forEach(s => { if (!(s in es)) miss2.push(s.slice(0, 50)); });
t('EN->ES complet' + (miss2.length ? ' (' + miss2.slice(0, 3).join(' | ') + ')' : ''), miss2.length === 0);
console.log('catalogue_cv02_tecs2_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
