const CACHE = "deazerr-vpn-v2";
const ASSETS = [
  "/deazerr-VPN/",
  "/deazerr-VPN/index.html",
  "/deazerr-VPN/manifest.json",
  "/deazerr-VPN/icon-192.png",
  "/deazerr-VPN/icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Подписку не кешируем
  if (url.pathname.endsWith(".txt")) return;
  e.respondWith(
    caches.match(e.request).then((cached) => {
      if (cached) return cached;
      return fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match("/deazerr-VPN/index.html"));
    })
  );
});
