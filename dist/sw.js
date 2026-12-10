// Thermosys v3 - Service Worker (reseau d'abord, copie hors ligne)
const CACHE = 'thermosys-v3-cache-v3';
const ASSETS = ['/', '/index.html', '/manifest.json', '/dejavu-sans.js', '/validation.html',
  '/vendor/jspdf.umd.min.js', '/vendor/html2canvas.min.js', '/vendor/supabase.js', '/vendor/qrcode.js'];

self.addEventListener('install', function(e) {
  // chaque fichier est mis en cache separement : l'absence d'un seul n'empeche plus l'installation
  e.waitUntil(caches.open(CACHE).then(function(c) {
    return Promise.all(ASSETS.map(function(a) { return c.add(a).catch(function() {}); }));
  }));
  self.skipWaiting();
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k) { return k !== CACHE; }).map(function(k) { return caches.delete(k); }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // CDN, Supabase, etc. : non intercepte
  if (url.pathname.indexOf('/api/') === 0) return;   // appels API : non intercepte
  var nav = req.mode === 'navigate';
  // Reseau d'abord : toujours la derniere version en ligne, cache en secours hors ligne
  e.respondWith(
    fetch(req).then(function(res) {
      // seules les reponses completes (200) sont gardees ; une page inconnue (renvoyee en 200 par le serveur) n'est pas gardee
      if (res && res.status === 200 && !(nav && url.pathname !== '/' && !/\.html$/.test(url.pathname))) {
        var copy = res.clone();
        caches.open(CACHE).then(function(c) { return c.put(req, copy); }).catch(function() {});
      }
      return res;
    }).catch(function() {
      return caches.match(req).then(function(cached) {
        // la page d'accueil sert de secours aux pages (navigation) seulement ; un fichier manquant reste une erreur
        return cached || (nav ? caches.match('/index.html') : Response.error());
      });
    })
  );
});
