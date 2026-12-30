/* Interactive Math & Physics Lab — Service Worker (App Shell + Offline Cache) */
const CACHE_NAME = "mip-app-v3";
const CORE_ASSETS = [
  "/",
  "/index.html",
  "/tools.html",
  "/learn.html",
  "/lab-theme.css",
  "/lab-theme.js",
  "/lab-ai.js?v=3",
  "/lab-progress.js",
  "/lab2d.css",
  "/lab2d-core.js",
  "/manifest.json",
  "/favicon.svg",
  "/icon-192.png",
  "/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("mip-") && k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Let Grammar Context Lab's own service worker handle /Grammar-context-lab/
  if (url.pathname.startsWith("/Grammar-context-lab/")) return;

  // Never intercept media streams
  if (req.headers.has("range") || /\.(mp4|mp3|webm|m4a)(\?|$)/i.test(url.pathname)) return;

  // Network-first for HTML documents (ignore query strings when matching cache)
  if (req.mode === "navigate" || req.destination === "document") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // Stale-while-revalidate for JS, CSS, JSON, SVG, PNG
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
