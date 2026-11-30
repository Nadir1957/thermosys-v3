// Test de non-regression : fiche catalogue hi02 (Hitachi RCUE-AG1) remplace la fiche "non confirmee"
const fs = require('fs'), path = require('path'), vm = require('vm'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
const h = fs.readFileSync(path.join(__dirname, '..', 'dist/index.html'), 'utf8');
function scr(id){ const i = h.indexOf('<script id="' + id + '">'); if (i < 0) return null; const a = h.indexOf('>', i) + 1; return h.slice(a, h.indexOf('</script>', a)); }
const fx = scr('catalog-fix17'), dc = scr('lang-hi02-rcue');
t('blocs presents', !!fx && !!dc);
t('appel __catFix17 apres __catFix16', h.indexOf('window.__catFix16&&window.__catFix16();window.__catFix17&&window.__catFix17();') >= 0);
t('entree RCUE300AG retiree de la liste devis', h.indexOf('"m":"RCUE300AG","pw":"300 kW"') < 0);
const ctx = { PRODS: [{ id: 'hi02', m: 'RCUE300AG', pow: '300 kW', sub: 'Fiche en cours de vérification', feat: ['Multi scroll compressor'] }, { id: 'hi01', m: 'RAS-8FSXNSE' }] }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(fx, ctx); ctx.__catFix17();
const p = ctx.PRODS[0], j = JSON.stringify(p);
t('serie RCUE-AG1 108-1068 kW', p.ser === 'RCUE-AG1' && p.pow === '108–1068 kW');
t('R407C et plus de R134a/scroll', /R407C/.test(p.detail['Réfrigérant']) && j.indexOf('R134a') < 0 && j.indexOf('scroll') < 0);
t('plus de mention non confirmee', j.indexOf('non confirmée') < 0 && j.indexOf('not confirmed') < 0);
t('source datee', /12\/2003/.test(p.detail['Source des données']) && /TCGB0074/.test(p.detail_en['Data source']));
t('fiche hi01 intacte', ctx.PRODS[1].m === 'RAS-8FSXNSE');
const c2 = { window: {} }; c2.window = c2; vm.createContext(c2); vm.runInContext(dc, c2);
const es = c2.I18N3.dict.es, en = c2.ENFIX.dict; let miss = [];
[p.n, p.sub].concat(p.feat, Object.keys(p.detail), Object.values(p.detail)).forEach(s => { if (!(s in es)) miss.push('ES:' + s.slice(0, 40)); if (!(s in en)) miss.push('EN:' + s.slice(0, 40)); });
t('FR->EN et FR->ES complets' + (miss.length ? ' (' + miss.slice(0, 3).join(' | ') + ')' : ''), miss.length === 0);
let m2 = []; [].concat(p.feat_en, Object.keys(p.detail_en), Object.values(p.detail_en)).forEach(s => { if (!(s in es)) m2.push(s.slice(0, 40)); });
t('EN->ES complet' + (m2.length ? ' (' + m2.slice(0, 3).join(' | ') + ')' : ''), m2.length === 0);
console.log('catalogue_hi02_rcue_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
