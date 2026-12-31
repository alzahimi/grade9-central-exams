/* Service Worker — الاختبارات المركزية ونافس (النسخة السحابية PWA v8) */
const CACHE_NAME = "central-exams-all-grades-pwa-v14";
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./supabase.min.js",
  "./config.js",
  "./avatars.js",
  "./auth.js",
  "./admin.js",
  "./data-g3.js",
  "./data-g4.js",
  "./data-g6.js",
  "./data-m2.js",
  "./data-m3.js",
  "./diagrams.js",
  "./audio-map.js",
  "./app.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  // لا تخزّن أي طلب ليس GET أو أي طلب إلى Supabase أو مصادر خارجية
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.hostname.endsWith("supabase.co") || url.origin !== self.location.origin) return;

  // ملفات النطق الصوتية: من الذاكرة أولًا، وإلا من الشبكة ثم تُحفظ لتعمل بدون إنترنت
  if (url.pathname.includes("/audio/")) {
    const audioKey = new URL("./audio/" + url.pathname.split("/audio/").pop(), self.location.href).href;
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(audioKey).then((cached) => {
          if (cached) return cached;
          // نجلب الملف كاملًا (بدون Range) حتى يُحفظ رد كامل صالح
          return fetch(audioKey)
            .then((res) => {
              if (res && res.status === 200 && res.type === "basic") {
                cache.put(audioKey, res.clone());
              }
              return res;
            })
            .catch(() => Response.error());
        })
      )
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
