// Test de non-regression : retrait des fiches ci02 / sy01 et compteurs coherents
const fs = require('fs'), path = require('path'), vm = require('vm'); let ok = 0, ko = 0;
function t(n, c){ if (c) ok++; else { ko++; console.log('ECHEC : ' + n); } }
const h = fs.readFileSync(path.join(__dirname, '..', 'dist/index.html'), 'utf8');
function scr(id){ const i = h.indexOf('<script id="' + id + '">'); if (i < 0) return null; const a = h.indexOf('>', i) + 1; return h.slice(a, h.indexOf('</script>', a)); }
const fx = scr('catalog-fix16'); t('bloc catalog-fix16 present', !!fx);
t('appel __catFix16 apres __catFix15', h.indexOf('window.__catFix15&&window.__catFix15();window.__catFix16&&window.__catFix16();') >= 0);
const ctx = { PRODS: [{ id: 'cv01' }, { id: 'ci01' }, { id: 'ci02' }, { id: 'sy01' }, { id: 'hi02' }] }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(fx, ctx); ctx.__catFix16();
t('ci02 et sy01 retires, autres fiches intactes', ctx.PRODS.map(p => p.id).join() === 'cv01,ci01,hi02');
t('plus de CAIB-10000 ni TM 12000 dans la liste devis', h.indexOf('"m":"CAIB-10000"') < 0 && h.indexOf('"m":"TM 12000"') < 0);
t('option Systemair retiree du filtre', h.indexOf('<option value="Systemair">') < 0);
['80 équipements', '80 equipment', '80 equipos', '80 produits', '80 products', '80 items', '38 constructeurs', '38 manufacturers', '38 fabricantes', 'plus de 80', 'Plus de 80', 'más de 80', 'Más de 80'].forEach(s => t('plus de "' + s + '"', h.indexOf(s) < 0));
['Catalogue 80', 'Catalogue\\x2080', 'Catalog\\x2080', '\\x2038\\x20manufacturers', '\\x2038\\x20constructeurs'].forEach(s => t('plus de "' + s + '"', h.indexOf(s) < 0));
t('compteurs 78 / 37 presents', h.indexOf('78 équipements') >= 0 && h.indexOf('37 constructeurs') >= 0 && h.indexOf('37 manufacturers') >= 0 && h.indexOf('37 fabricantes') >= 0);
console.log('catalogue_retrait_ci02_sy01_regression : ' + ok + ' OK, ' + ko + ' echec(s)'); process.exit(ko ? 1 : 0);
