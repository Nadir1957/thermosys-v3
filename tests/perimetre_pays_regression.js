// Thermosys - test du perimetre par pays (bandeaux d'information sur les modules a regle europeenne)
// Usage (depuis le dossier files) :  node tests\perimetre_pays_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? Buffer.from(process.argv[3], 'base64').toString('utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
let ok = 0, ko = 0;
function chk(c, m) { if (c) { ok++; } else { ko++; console.log('ECHEC : ' + m); } }
const a = html.indexOf('<script id="country-scope">');
chk(a > 0 && html.indexOf('<script id="country-scope">', a + 5) < 0, 'script country-scope present une seule fois');
const src0 = MUTSRC || (a > 0 ? html.slice(a, html.indexOf('</script>', a)).replace(/^<script[^>]*>/, '') : '');
chk(a > 0 && a < html.indexOf('<script id="country-profile">'), 'script place avant country-profile');
function load(src, st) {
  const w = { authLang: () => (st && st.lang) || 'fr' }, els = {};
  const mk = (id, cls) => { const e = { id, className: cls || '', children: [], parentNode: null, textContent: '', style: {}, value: '' };
    e.insertBefore = (n, ref) => { if (n.parentNode) n.parentNode.removeChild(n); const i = ref ? e.children.indexOf(ref) : -1; if (i < 0) e.children.push(n); else e.children.splice(i, 0, n); n.parentNode = e; };
    e.removeChild = n => { const i = e.children.indexOf(n); if (i >= 0) e.children.splice(i, 1); n.parentNode = null; };
    Object.defineProperty(e, 'nextSibling', { get() { if (!e.parentNode) return null; const k = e.parentNode.children; return k[k.indexOf(e) + 1] || null; } });
    Object.defineProperty(e, 'firstChild', { get() { return e.children[0] || null; } });
    return e; };
  const find = (n, id) => { if (n.id === id) return n; for (const c of n.children) { const r = find(c, id); if (r) return r; } return null; };
  const doc = { getElementById: id => { if (els[id]) return els[id]; for (const k of Object.keys(els)) { const r = find(els[k], id); if (r) return r; } return null; }, createElement: () => mk('') };
  (st && st.pages || []).forEach(p => { const pg = mk('pg-' + p); els['pg-' + p] = pg; const t = mk('', 'ptitle'); pg.insertBefore(t, null); pg.insertBefore(mk('', 'panel'), null); });
  const sel = mk('profilePays'); sel.value = (st && st.cc) || ''; els.profilePays = sel;
  const ls = { getItem: () => '' };
  let tickFn = null; const si = f => { tickFn = f; return 1; };
  new Function('window', 'document', 'localStorage', 'setInterval', src)(w, doc, ls, si);
  return { w, els, tickFn, doc };
}
const PAGES = ['elec', 'heat', 'chargepro', 'charge', 'consignation', 'desenfumage', 'fluides'];
const T = load(src0).w.__cscopeText;
chk(typeof T === 'function', 'fonction de texte exposee');
if (typeof T === 'function') {
  // pays sans bandeau
  ['', 'DZ', 'FR', 'MA', 'TN', 'DE', 'ES', 'IT', 'GB', 'SA', 'AE'].forEach(c => PAGES.forEach(p => [0, 1, 2].forEach(i => { if (T(c, p, i) !== '') chk(false, 'bandeau inattendu : ' + c + ' ' + p); })));
  chk(true, 'aucun bandeau pour Algerie, France, Maghreb, Europe, Golfe');
  // pays avec bandeau : 5 pays x 7 modules x 3 langues
  const KEY = { US: { elec: ['NEC', 'NFPA 70', 'AWG', '60 Hz', '480 V'], heat: ['Manual J', 'Manual N'], chargepro: ['Manual J'], charge: ['Manual J'], consignation: ['OSHA', '1910.147'], desenfumage: ['NFPA 92'], fluides: ['AIM Act', '608'] },
    CA: { elec: ['CSA C22.1', '60 Hz', '347/600 V'], heat: ['CSA F280'], chargepro: ['F280'], charge: ['F280'], consignation: ['CSA Z460'], desenfumage: ['National Building Code of Canada'], fluides: ['ECCC'] },
    JP: { elec: ['JIS', '50 Hz', '60 Hz'], heat: ['JIS', 'SHASE'], chargepro: ['SHASE'], charge: ['SHASE'], consignation: ['Industrial Safety and Health Act'], desenfumage: ['Building Standards Act'], fluides: ['High Pressure Gas Safety Act'] },
    CN: { elec: ['GB 50054', '50 Hz', '220/380 V'], heat: ['GB 50736'], chargepro: ['GB 50736'], charge: ['GB 50736'], consignation: ['GB'], desenfumage: ['GB 51251'], fluides: ['GB/T 9237'] },
    IN: { elec: ['BIS SP 30', '415 V', '50 Hz'], heat: ['NBC 2016', 'ECSBC 2024'], chargepro: ['mousson|monsoon|monz'], charge: ['mousson|monsoon|monz'], consignation: ['Factories Act'], desenfumage: ['NBC 2016'], fluides: ['ODS'] } };
  const FRAME = [['IEC 60364', 'EN 12831', 'ISO 14118', 'F-Gas'], ['IEC 60364', 'EN 12831', 'ISO 14118', 'F-Gas'], ['IEC 60364', 'EN 12831', 'ISO 14118', 'F-Gas']];
  Object.keys(KEY).forEach(c => PAGES.forEach(p => [0, 1, 2].forEach(i => {
    const t = T(c, p, i); chk(t.length > 60, 'texte vide : ' + c + ' ' + p + ' ' + i);
    KEY[c][p].forEach(k => chk(new RegExp(k, 'i').test(t), 'mention « ' + k + ' » absente : ' + c + ' ' + p + ' ' + i));
    chk(/ne modifie pas ce calcul|does not change this calculation|no modifica este cálculo/.test(t), 'mention « le pays ne modifie pas le calcul » : ' + c + ' ' + p + ' ' + i);
  })));
  // langues : le texte differe, sans accents casses
  chk(/Pays :/.test(T('US', 'elec', 0)) && /Country :/.test(T('US', 'elec', 1)) && /País :/.test(T('US', 'elec', 2)), 'cadre FR / EN / ES');
  chk(/IEC 60364/.test(T('US', 'elec', 0)) && /EN 12831/.test(T('US', 'heat', 1)) && /ISO 14118/.test(T('US', 'consignation', 2)) && /2024\/573/.test(T('US', 'fluides', 0)), 'norme du module rappelee');
  chk(/120\/240 V/.test(T('US', 'elec', 0)) && !/120\/240 V/.test(T('US', 'heat', 0)), 'reseau usuel uniquement dans le module electricite');
  chk(!/mousson|monsoon/i.test(T('US', 'charge', 0)) && /mousson/.test(T('IN', 'charge', 0)), 'mousson uniquement pour l\'Inde');
  // comportement : insertion, mise a jour, retrait, reconstruction de page
  const st = { pages: PAGES, cc: 'US', lang: 'fr' }; const L = load(src0, st); L.tickFn();
  PAGES.forEach(p => { const pg = L.els['pg-' + p], b = L.els['pg-' + p].children.filter(x => x.id === 'cscope-' + p)[0]; chk(!!b && pg.children.indexOf(b) === 1, 'bandeau insere apres le titre : ' + p); });
  L.els.profilePays.value = 'FR'; L.tickFn(); chk(PAGES.every(p => !L.els['pg-' + p].children.some(x => x.id === 'cscope-' + p)), 'bandeaux retires pour la France');
  L.els.profilePays.value = 'JP'; st.lang = 'en'; L.tickFn(); chk(/Japan/.test(L.els['pg-elec'].children[1].textContent), 'bandeau mis a jour (Japon, anglais)');
  const pgE = L.els['pg-elec']; pgE.children.length = 0; pgE.children.push({ id: '', className: 'x', children: [], parentNode: pgE }); L.tickFn(); chk(pgE.children.some(x => x.id === 'cscope-elec'), 'bandeau recree apres reconstruction de la page');
  let thrown = false; try { load(src0, { pages: ['heat'], cc: 'US' }).tickFn(); } catch (e) { thrown = true; } chk(!thrown, 'page absente sans erreur');
}
// aucun calcul touche : le script n'ecrit jamais dans un champ de calcul
chk(!/\.value\s*=/.test(src0) && !/dispatchEvent/.test(src0), 'le script ne modifie aucun champ ni calcul');
// mutations : le test doit echouer
const MUT = [
  ['pays US retire', "US:{n:['États-Unis'", "XX:{n:['États-Unis'"],
  ['OSHA retire', 'OSHA 29 CFR 1910.147 (lockout/tagout)', 'lockout/tagout'],
  ['reseau 60 Hz retire', '120/240 V, 208 V, 480 V — 60 Hz', '120/240 V, 208 V, 480 V'],
  ['espagnol retire (cadre)', "['Pays','Country','País']", "['Pays','Country','Pays']"],
  ['mention du calcul inchange retiree', "'Le pays choisi ne modifie pas ce calcul", "'Pays choisi"],
  ['bandeau pour la France', "var C={", "var C={FR:{n:['France','France','Francia'],g:'230/400 V — 50 Hz',elec:'NF C 15-100',heat:'x',cool:'x',loto:'x',smoke:'x',gaz:'x'},"],
  ['ecriture dans un champ', "window.__cscopeText=text;", "window.__cscopeText=text; try{ document.getElementById('scopCountry').value='US'; }catch(e){}"],
  ['mousson pour tous', "if(m.lat&&code==='IN')", "if(m.lat)"],
  ['module fluides retire', " fluides:{k:'gaz'", " fluidesX:{k:'gaz'"]
];
let surv = 0;
if (a > 0 && !MUTSRC) for (const m of MUT) {
  const c = src0.split(m[1]).length - 1; chk(c === 1, 'mutation « ' + m[0] + ' » : ancre ' + c);
  if (c !== 1) continue;
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut', Buffer.from(src0.split(m[1]).join(m[2])).toString('base64')], { encoding: 'utf8' });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (!MUTSRC) chk(surv === 0, surv + ' mutation(s) non detectee(s)');
console.log(ko ? 'KO : ' + ko + ' echec(s)' : 'TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
process.exit(ko ? 1 : 0);
