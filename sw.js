// Guarda a "casca" da agenda no iPhone. Se o GitHub cair, o ícone abre pelo que ficou guardado.
var CACHE = 'agenda-casca-v1';
var ARQUIVOS = ['./', './index.html', './manifest.json', './apple-touch-icon.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARQUIVOS); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return; // a agenda (Google) passa direto
  e.respondWith(caches.open(CACHE).then(function (c) {
    var chave = req.mode === 'navigate' ? './index.html' : req;
    return c.match(chave, { ignoreSearch: true }).then(function (guardado) {
      var daRede = fetch(req).then(function (r) {
        if (r && r.ok) c.put(chave, r.clone()); // só guarda resposta boa, nunca a página de erro
        return r;
      }).catch(function () { return null; });
      if (guardado) { e.waitUntil(daRede); return guardado; }
      return daRede.then(function (r) { return r || new Response('Sem conexão', { status: 503 }); });
    });
  }));
});
