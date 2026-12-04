// Thermosys - test de la detection automatique du pays (fuseau horaire) et du reseau TEWI associe
// Usage (depuis le dossier files) :  node tests\detection_pays_regression.js
'use strict';
const fs = require('fs'), path = require('path');
const MUTSRC = process.argv[2] === '--mut' ? fs.readFileSync(0, 'utf8') : null;
const file = (!MUTSRC && process.argv[2]) || path.join('dist', 'index.html');
const html0 = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const CODES = ["DZ", "FR", "MA", "TN", "LY", "EG", "SA", "AE", "ES", "IT", "DE", "GB", "BE", "CH", "NL", "PT", "TR", "LB", "JO", "SN", "CM", "CI", "FI", "NO", "SE", "DK", "PL", "CZ", "SK", "HU", "RO", "BG", "HR", "SI", "RS", "BA", "ME", "MK", "AL", "GR", "CY", "MT", "LU", "AT", "EE", "LV", "LT", "IE", "IS", "MD", "UA", "BY", "RU", "XK", "MN", "AD", "SM", "VA", "LI", "KP", "KR", "JP", "CN", "TW", "HK", "MO", "MN2", "IN", "LK", "NP", "BT", "BD", "MM", "TH", "VN", "KH", "LA", "MY", "SG", "ID", "PH", "BN", "TL", "PG", "FJ", "WS", "TO", "VU", "SB", "KI", "NR", "TV", "FM", "PW", "MH", "NZ", "AU", "UZ", "TM", "KZ", "KG", "TJ", "AF", "PK", "IR", "IQ", "SY", "KW", "BH", "QA", "OM", "YE", "NG", "ZA", "KE", "ET", "GH", "TZ", "UG", "AO", "ZM", "ZW", "MZ", "MG", "RW", "BI", "MW", "NA", "BW", "SZ", "LS", "CD", "CG", "GA", "GQ", "CF", "TD", "NE", "ML", "BF", "TG", "BJ", "GN", "GW", "SL", "LR", "GM", "CV", "ST", "ER", "SS", "SO", "DJ", "KM", "MU", "SC", "MR", "SD", "US", "CA", "MX", "BR", "AR", "CL", "CO", "PE", "VE", "EC", "BO", "PY", "UY", "GY", "SR", "CU", "DO", "HT", "JM", "TT", "BB", "GT", "SV", "HN", "NI", "CR", "PA", "BZ", "GF", "NC", "PF", "RE", "PM"];
const NAMES = {"DZ": "Algeria", "FR": "France", "MA": "Morocco", "TN": "Tunisia", "SA": "Saudi Arabia", "AE": "UAE", "QA": "Qatar", "TR": "Turkey", "DE": "Germany", "IT": "Italy", "ES": "Spain", "GB": "United Kingdom", "US": "USA", "CA": "Canada", "CN": "China", "JP": "Japan", "LY": "Libya", "EG": "Egypt", "KW": "Kuwait", "BH": "Bahrain", "OM": "Oman", "JO": "Jordan", "LB": "Lebanon", "IQ": "Iraq", "IR": "Iran", "SY": "Syria", "YE": "Yemen", "NG": "Nigeria", "ZA": "South Africa", "KE": "Kenya", "GH": "Ghana", "ET": "Ethiopia", "TZ": "Tanzania", "CM": "Cameroon", "SN": "Senegal", "CI": "Ivory Coast", "NO": "Norway", "SE": "Sweden", "FI": "Finland", "DK": "Denmark", "NL": "Netherlands", "BE": "Belgium", "CH": "Switzerland", "AT": "Austria", "GR": "Greece", "PL": "Poland", "CZ": "Czech Republic", "RO": "Romania", "HU": "Hungary", "HR": "Croatia", "SK": "Slovakia", "RS": "Serbia", "UA": "Ukraine", "KR": "South Korea", "IN": "India", "AU": "Australia", "NZ": "New Zealand", "ID": "Indonesia", "MY": "Malaysia", "TH": "Thailand", "VN": "Vietnam", "PH": "Philippines", "SG": "Singapore", "PK": "Pakistan", "BD": "Bangladesh", "TW": "Taiwan", "BR": "Brazil", "MX": "Mexico", "AR": "Argentina", "CL": "Chile", "CO": "Colombia", "PE": "Peru"};
const AMBIGUOUS = ['Africa/Lagos', 'Africa/Nairobi', 'Africa/Johannesburg', 'Africa/Maputo', 'Asia/Bangkok', 'Asia/Singapore', 'Asia/Ho_Chi_Minh', 'Asia/Kuala_Lumpur', 'Europe/Budapest', 'Europe/Warsaw', 'Europe/Bucharest', 'Europe/Kiev', 'Europe/Kyiv', 'Europe/Chisinau', 'Atlantic/Reykjavik', 'Asia/Tashkent', 'Asia/Almaty', 'Pacific/Tarawa', 'America/Bogota', 'America/La_Paz', 'America/Cayenne', 'America/Guatemala', 'Pacific/Port_Moresby', 'Pacific/Guadalcanal'];
function suite(h) {
  const f = [], ok = (c, m) => { if (!c) f.push(m); };
  const i = h.indexOf('<script id="country-profile">'), j = h.indexOf('</script>', i), s = i < 0 ? '' : h.slice(i, j);
  const mt = /var TZ=\{([^}]*)\};/.exec(s), mg = /var GRID=\{([^;]*)\};/.exec(s);
  ok(!!mt, 'table des fuseaux TZ presente'); ok(!!mg, 'table GRID presente');
  const TZ = {}; let dup = 0;
  if (mt) mt[1].split(',').forEach(p => { const m = /^'([^']+)':'([A-Z0-9]+)'$/.exec(p.trim()); if (!m) { ok(false, 'entree TZ illisible : ' + p); return; } if (TZ[m[1]] !== undefined) dup++; TZ[m[1]] = m[2]; });
  ok(dup === 0, 'aucune zone en double : ' + dup);
  const zones = Object.keys(TZ);
  ok(zones.length >= 350, 'au moins 350 fuseaux : ' + zones.length);
  zones.forEach(z => { if (CODES.indexOf(TZ[z]) < 0) ok(false, 'code pays inconnu de la liste : ' + z + ' -> ' + TZ[z]); });
  const covered = new Set(Object.values(TZ));
  const sans = CODES.filter(c => !covered.has(c));
  ok(sans.length <= 18, 'pays sans fuseau : ' + sans.length + ' (' + sans.join(' ') + ')');
  [['Africa/Algiers', 'DZ'], ['Africa/Casablanca', 'MA'], ['Africa/Tunis', 'TN'], ['Asia/Kolkata', 'IN'], ['Asia/Calcutta', 'IN'], ['Asia/Karachi', 'PK'], ['Asia/Dhaka', 'BD'], ['Asia/Seoul', 'KR'], ['Asia/Taipei', 'TW'], ['Asia/Jakarta', 'ID'], ['Asia/Manila', 'PH'], ['Asia/Baghdad', 'IQ'], ['Asia/Tehran', 'IR'], ['Asia/Beirut', 'LB'], ['Asia/Amman', 'JO'], ['Africa/Cairo', 'EG'], ['Africa/Addis_Ababa', 'ET'], ['Africa/Accra', 'GH'], ['Africa/Dakar', 'SN'], ['Africa/Abidjan', 'CI'], ['Africa/Douala', 'CM'], ['America/Sao_Paulo', 'BR'], ['America/Mexico_City', 'MX'], ['America/Argentina/Buenos_Aires', 'AR'], ['America/Santiago', 'CL'], ['America/Lima', 'PE'], ['Australia/Sydney', 'AU'], ['Pacific/Auckland', 'NZ'], ['Europe/Oslo', 'NO'], ['Europe/Stockholm', 'SE'], ['Europe/Helsinki', 'FI'], ['Europe/Copenhagen', 'DK'], ['Europe/Vienna', 'AT'], ['Europe/Athens', 'GR'], ['Europe/Prague', 'CZ'], ['Europe/Zagreb', 'HR'], ['Europe/Bratislava', 'SK'], ['Europe/Belgrade', 'RS'], ['Europe/Monaco', 'MN'], ['Asia/Ulaanbaatar', 'MN2'], ['Africa/Dar_es_Salaam', 'TZ'], ['Asia/Tokyo', 'JP'], ['America/New_York', 'US'], ['America/Toronto', 'CA']].forEach(p => ok(TZ[p[0]] === p[1], 'fuseau ' + p[0] + ' attendu ' + p[1] + ' trouve ' + TZ[p[0]]));
  AMBIGUOUS.forEach(z => ok(TZ[z] === undefined, 'fuseau partage entre plusieurs pays NON detecte automatiquement : ' + z));
  ok(/'Africa\/Algiers':'DZ'/.test(s), 'Algerie conservee');
  // reseau TEWI : un regex par pays, qui designe une seule ligne de la liste, la bonne
  const gi = h.indexOf('<script id="tewi-grid-v1">'), gs = gi < 0 ? '' : h.slice(gi, h.indexOf('</script>', gi)), gm = /var GRID=(\[\[[\s\S]*?\]\]);/.exec(gs);
  ok(!!gm, 'liste TEWI presente');
  const labels = gm ? JSON.parse(gm[1]).filter(r => r[0] !== 'custom').map(r => r[1]) : [];
  const G = {}; if (mg) mg[1].split(/,(?=[A-Z]{2}:)/).forEach(p => { const m = /^([A-Z]{2}):\/(.*)\/$/.exec(p.trim()); if (!m) { ok(false, 'entree GRID illisible : ' + p); return; } G[m[1]] = new RegExp(m[2]); });
  ok(Object.keys(G).length === 72, '72 pays pilotes pour le reseau TEWI : ' + Object.keys(G).length);
  Object.keys(NAMES).forEach(c => { const re = G[c]; if (!re) { ok(false, 'pas de regle TEWI : ' + c); return; } const hit = labels.filter(l => re.test(l)); ok(hit.length === 1 && hit[0].replace(/ \(.*$/, '') === NAMES[c], 'regle TEWI ' + c + ' : ' + hit.map(x => x.replace(/ \(.*$/, '')).join(' | ') + ' (attendu ' + NAMES[c] + ')'); });
  ok(labels.length === 72, '72 pays dans la liste TEWI');
  ok(s.indexOf('navigator.language') < 0, 'pas de deduction par la langue du navigateur');
  return f;
}
if (MUTSRC) { process.exit(suite(MUTSRC).length ? 1 : 0); }
const base = suite(html0);
if (base.length) { console.log(base.slice(0, 20).join('\n')); console.log('ECHECS : ' + base.length); process.exit(1); }
const MUT = [
  ['Lagos detecte', "'Africa/Algiers':'DZ',", "'Africa/Algiers':'DZ','Africa/Lagos':'NG',"],
  ['Inde retiree', "'Asia/Kolkata':'IN',", ''],
  ['Calcutta (ancien nom) retire', "'Asia/Calcutta':'IN',", ''],
  ['Monaco confondu avec Mongolie', "'Europe/Monaco':'MN'", "'Europe/Monaco':'MN2'"],
  ['regle Nigeria retiree', 'NG:/^Nigeria/,', ''],
  ['regle Nigeria pointe vers le Ghana', 'NG:/^Nigeria/', 'NG:/^Ghana/'],
  ['regle Inde trop large', 'IN:/^India/', 'IN:/I/'],
  ['Algerie retiree', "'Africa/Algiers':'DZ'", "'Africa/Algiers':'MA'"],
  ['code inconnu', "'Asia/Seoul':'KR'", "'Asia/Seoul':'ZZ'"],
  ['zone en double', "'Asia/Seoul':'KR',", "'Asia/Seoul':'KR','Asia/Seoul':'KR',"]
];
let surv = 0;
const a = html0.indexOf('<script id="country-profile">'), b = html0.indexOf('</script>', a), seg = html0.slice(a, b);
for (const m of MUT) {
  const c = seg.split(m[1]).length - 1; if (c !== 1) { console.log('ANCRE ABSENTE : ' + m[0] + ' (' + c + ')'); surv++; continue; }
  const h2 = html0.slice(0, a) + seg.split(m[1]).join(m[2]) + html0.slice(b);
  const r = require('child_process').spawnSync(process.execPath, [__filename, '--mut'], { input: h2, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status === 0) { console.log('MUTANT SURVIVANT : ' + m[0]); surv++; }
}
if (surv) { console.log('ECHEC : ' + surv); process.exit(1); }
console.log('TOUT EST OK (' + MUT.length + '/' + MUT.length + ' mutations detectees)');
