// Thermosys - Tests du service worker (dist/sw.js) : fonctionnement hors ligne, mise a jour, cache
// Usage (depuis le dossier files) :  node tests\sw_regression.js     (ou : node tests\sw_regression.js chemin\sw.js)
// Codes de sortie : 0 = tout est bon ; 1 = au moins une verification echoue ; 2 = fichier illisible.
//
// CE QUE CE TEST VERIFIE (et ce qu'il ne verifie pas) :
//  - Le code du service worker est execute dans une simulation minimale (caches, fetch, Response) : installation, activation, reponses en ligne et hors ligne.
//  - Il ne remplace pas un essai dans un vrai navigateur : l'essai hors ligne complet (chargement, coupure du reseau, rechargement, mise a jour) a ete fait a part dans un navigateur de test.
//  - Ne verifie pas le serveur (vercel.json), ni la presence des icones du manifeste, ni la connexion Supabase hors ligne.
//  - Mutations volontaires : chacune doit faire echouer au moins une verification.
'use strict';
const fs = require('fs'), path = require('path');
const swFile = process.argv[2] || path.join('dist', 'sw.js');
let SW; try { SW = fs.readFileSync(swFile, 'utf8').replace(/\r\n/g, '\n'); } catch (e) { console.error('Fichier illisible : ' + swFile); process.exit(2); }

function Resp(status, body, extra) { this.status = status; this.ok = status >= 200 && status < 300; this.body = body; this.err = false; Object.assign(this, extra || {}); }
Resp.prototype.clone = function () { return new Resp(this.status, this.body, { err: this.err }); };
Resp.error = function () { const r = new Resp(0, ''); r.err = true; return r; };

function env(opts) {
  opts = opts || {};
  const stores = {}, handlers = {}, log = { skip: 0, claimed: 0, puts: [], deleted: [], fetched: [] };
  const key = r => (typeof r === 'string' ? new URL(r, 'https://t.app').href : r.url);
  const caches = {
    open: async n => { stores[n] = stores[n] || new Map(); const s = stores[n]; return {
      add: async u => { const res = await net(key(u)); if (!res || !res.ok) throw new Error('echec ' + u); s.set(key(u), res); },
      put: async (r, res) => { log.puts.push(key(r)); s.set(key(r), res); }, keys: async () => [...s.keys()].map(u => ({ url: u })) }; },
    keys: async () => Object.keys(stores),
    delete: async n => { log.deleted.push(n); delete stores[n]; return true; },
    match: async r => { for (const n of Object.keys(stores)) { const v = stores[n].get(key(r)); if (v) return v; } return undefined; }
  };
  async function net(u) { log.fetched.push(u); if (opts.offline) throw new Error('hors ligne'); if (opts.fail && opts.fail.indexOf(new URL(u).pathname) >= 0) return new Resp(404, ''); const f = opts.pages && opts.pages[new URL(u).pathname]; return f || new Resp(200, 'page:' + new URL(u).pathname); }
  const self = { location: { origin: 'https://t.app' }, addEventListener: (n, f) => { handlers[n] = f; }, skipWaiting: () => { log.skip++; }, clients: { claim: async () => { log.claimed++; } } };
  const fetchFn = async r => net(key(r));
  const run = new Function('self', 'caches', 'fetch', 'Response', 'URL', SW + '\nreturn { CACHE: CACHE, ASSETS: ASSETS };');
  const consts = run(self, caches, fetchFn, Resp, URL);
  return { stores, handlers, log, consts, caches };
}
async function life(ev, evt) { let p; evt.waitUntil = x => { p = x; }; ev.handlers[evt.type](evt); if (p) await p; }
async function fetchEv(ev, url, mode, method) {
  const evt = { request: { url: 'https://t.app' + url, method: method || 'GET', mode: mode || 'cors' }, responded: false };
  evt.respondWith = p => { evt.responded = true; evt.p = p; };
  ev.handlers.fetch(evt); if (evt.responded) { evt.result = await evt.p; await new Promise(r => setTimeout(r, 5)); } return evt;
}

async function suite(log) {
  let ok = 0, ko = 0; const chk = (c, m) => { if (c) ok++; else { ko++; if (log) console.log('  ECHEC  ' + m); } };
  try {
    // installation : tout est mis en cache, meme si un fichier manque
    let ev = env({ fail: ['/validation.html'] }); await life(ev, { type: 'install' });
    const cur = ev.consts.CACHE, inst = ev.stores[cur] ? [...ev.stores[cur].keys()].map(u => new URL(u).pathname) : [];
    chk(ev.log.skip === 1, 'installation : skipWaiting appele');
    chk(ev.consts.ASSETS.every(a => a === '/validation.html' || inst.indexOf(a) >= 0), 'installation : un fichier manquant empeche la mise en cache des autres (' + inst.join(',') + ')');
    ['/', '/index.html', '/manifest.json', '/dejavu-sans.js', '/vendor/jspdf.umd.min.js', '/vendor/html2canvas.min.js', '/vendor/supabase.js', '/vendor/qrcode.js'].forEach(a => chk(ev.consts.ASSETS.indexOf(a) >= 0, 'liste de pre-cache : ' + a + ' absent'));
    chk(cur !== 'thermosys-v3-cache-v2', 'nom du cache inchange : les anciennes copies ne seraient pas purgees');
    // activation : les anciens caches sont supprimes, le cache courant garde
    ev = env(); await caches_seed(ev); await life(ev, { type: 'activate' });
    chk(ev.log.deleted.indexOf('ancien') >= 0 && ev.log.deleted.indexOf(ev.consts.CACHE) < 0, 'activation : ancien cache non supprime ou cache courant supprime');
    chk(ev.log.claimed === 1, 'activation : clients.claim non appele');
    // requetes ignorees
    ev = env(); await life(ev, { type: 'install' });
    chk(!(await fetchEv(ev, '/x', 'cors', 'POST')).responded, 'une requete POST ne doit pas etre interceptee');
    chk(!(await fetchEv(ev, '/api/ocr', 'cors')).responded, 'les appels /api/ ne doivent pas etre interceptes');
    const ext = { request: { url: 'https://autre.site/x.js', method: 'GET', mode: 'cors' }, respondWith() { ext.r = true; } }; ev.handlers.fetch(ext);
    chk(!ext.r, 'une requete vers un autre site ne doit pas etre interceptee');
    // en ligne : reponse du reseau et copie
    ev = env(); await life(ev, { type: 'install' }); ev.log.puts.length = 0;
    let r = await fetchEv(ev, '/vendor/qrcode.js', 'no-cors');
    chk(r.responded && r.result.body === 'page:/vendor/qrcode.js', 'en ligne : la reponse du reseau doit etre renvoyee');
    chk(ev.log.puts.some(u => u.endsWith('/vendor/qrcode.js')), 'en ligne : une reponse 200 doit etre copiee dans le cache');
    ev = env({ pages: { '/partiel.js': new Resp(206, 'x'), '/absent.js': new Resp(404, 'x') } }); await life(ev, { type: 'install' }); ev.log.puts.length = 0;
    await fetchEv(ev, '/partiel.js', 'no-cors'); await fetchEv(ev, '/absent.js', 'no-cors');
    chk(ev.log.puts.length === 0, 'les reponses 206 et 404 ne doivent pas etre copiees dans le cache');
    ev = env(); await life(ev, { type: 'install' }); ev.log.puts.length = 0;
    await fetchEv(ev, '/page-inconnue', 'navigate'); chk(ev.log.puts.length === 0, 'une page inconnue (renvoyee en 200 par le serveur) ne doit pas etre copiee');
    await fetchEv(ev, '/', 'navigate'); chk(ev.log.puts.length === 1, 'la page d\'accueil en ligne doit etre copiee');
    // hors ligne
    const hors = env(); await life(hors, { type: 'install' }); hors.opts = 1;
    const on = await (async () => { const e2 = env(); await life(e2, { type: 'install' }); return e2; })();
    const off = env({ offline: true }); off.stores[on.consts.CACHE] = on.stores[on.consts.CACHE];
    r = await fetchEv(off, '/', 'navigate'); chk(r.result && r.result.body === 'page:/', 'hors ligne : la page d\'accueil doit venir du cache');
    r = await fetchEv(off, '/vendor/jspdf.umd.min.js', 'no-cors'); chk(r.result && r.result.body === 'page:/vendor/jspdf.umd.min.js', 'hors ligne : un script de pre-cache doit venir du cache');
    r = await fetchEv(off, '/?x=1', 'navigate'); chk(r.result && r.result.body === 'page:/index.html', 'hors ligne : une page inconnue doit recevoir la page d\'accueil');
    r = await fetchEv(off, '/fichier-absent.js', 'no-cors'); chk(r.result && r.result.err === true, 'hors ligne : un fichier absent du cache doit etre une erreur, pas la page d\'accueil');
  } catch (e) { ko++; if (log) console.log('  ECHEC  exception : ' + e.message); }
  return { ok, ko };
}
async function caches_seed(ev) { await ev.caches.open('ancien'); await ev.caches.open(ev.consts.CACHE); }

const MUT = [
  ['installation tout ou rien (addAll)', "return Promise.all(ASSETS.map(function(a) { return c.add(a).catch(function() {}); }));", "return c.addAll(ASSETS);"],
  ['nom du cache inchange', "'thermosys-v3-cache-v3'", "'thermosys-v3-cache-v2'"],
  ['dejavu-sans.js retire du pre-cache', "'/dejavu-sans.js', ", ''],
  ['anciens caches conserves', "k !== CACHE", "k === '__aucun__'"],
  ['requetes POST interceptees', "if (req.method !== 'GET') return;", ""],
  ['appels /api/ interceptes', "if (url.pathname.indexOf('/api/') === 0) return;", ""],
  ['reponses 206 et 404 copiees', "res.status === 200 &&", "res &&"],
  ['pages inconnues copiees', "!(nav && url.pathname !== '/' && !/\\.html$/.test(url.pathname))", "true"],
  ['fichier absent remplace par la page d\'accueil', "(nav ? caches.match('/index.html') : Response.error())", "caches.match('/index.html')"],
  ['pas de secours pour les pages', "(nav ? caches.match('/index.html') : Response.error())", "Response.error()"]
];
(async () => {
  const base = await suite(true); console.log('Mutations (chacune doit etre detectee)');
  let mok = 0, mko = 0; const orig = SW;
  for (const [nm, a, b] of MUT) {
    if (orig.split(a).length !== 2) { console.log('  ECHEC  mutation « ' + nm + ' » : ancre introuvable'); mko++; continue; }
    SW = orig.replace(a, b); const q = await suite(false); SW = orig;
    if (q.ko > 0) mok++; else { console.log('  ECHEC  mutation « ' + nm + ' » NON detectee'); mko++; }
  }
  const ok = base.ok + mok, ko = base.ko + mko;
  console.log('\n' + (ko === 0 ? 'TOUT EST BON' : 'ECHEC') + ' : ' + ok + ' verification(s) reussie(s) (dont ' + mok + '/' + MUT.length + ' mutations detectees), ' + ko + ' echec(s).');
  process.exit(ko === 0 ? 0 : 1);
})();
