/* PVSR INVEST — service worker (PWA)
   Capa/estrutura: rede primeiro, cache como reserva offline.
   Arquivos do PWA (manifest/ícones): cache primeiro. */
var CACHE = "pvsr-invest-v1";
var CORE = ["./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; /* fontes/APIs: rede direta */
  var isCore = CORE.some(function (p) { return url.pathname.endsWith(p.replace("./", "/")); });
  if (isCore) {
    e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
    return;
  }
  /* Navegação e página: rede primeiro (edição nova aparece), cache offline de reserva. */
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.ok && (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("index.html"))) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put("./index.html", copy).catch(function () {}); });
    }
    return res;
  }).catch(function () {
    return caches.match("./index.html").then(function (hit) {
      return hit || new Response("PVSR INVEST — sem conexão no momento. Volte quando a internet retornar.", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    });
  }));
});
