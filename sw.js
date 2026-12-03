const CACHE = "entre-nous-v1";
const FICHIERS = ["./", "index.html", "cercle.html", "cercle.js", "effacer.js", "confidentialite.html", "manifest.json", "icone-192.png"];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  // Un fichier absent ne doit pas empêcher la mise en cache des autres
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FICHIERS.map((f) => c.add(f)))));
});
self.addEventListener("activate", (e) => e.waitUntil(clients.claim()));

// Réseau d'abord (pour recevoir les mises à jour), copie locale si hors connexion
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  const utile = url.origin === location.origin || url.href.startsWith("https://www.gstatic.com/firebasejs/");
  if (e.request.method !== "GET" || !utile) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copie = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copie)); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window" }).then((l) => l[0] ? l[0].focus() : clients.openWindow("./")));
});
