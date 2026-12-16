// Service worker de warhapp (version web / PWA) : permet d'utiliser l'app HORS CONNEXION.
// Généré à chaque « npm run build:web » (vite.config.ts) : le nom du cache et la liste des fichiers sont remplis.
//
//  1re visite (en ligne) : tous les fichiers de l'app sont mis en cache.
//  Visites suivantes     : l'app est servie depuis le cache (même sans réseau).
//  Nouvelle version      : téléchargée en arrière-plan, puis l'app propose « Mettre à jour ».
//
// Les données (pack) ne passent PAS par ici : elles sont dans IndexedDB.

const CACHE = "warhapp-21b008ca0277";
const FILES = ["./","./apple-touch-icon.png","./assets/_warhapp-empty-bundled-9SgqqvoQ.js","./assets/index-DPfOpSQY.js","./assets/index-DrUhau0Q.css","./assets/translate-CdpC5Mhb.js","./favicon.svg","./icon-192.png","./icon-512.png","./icon-mono-512.png","./index.html","./manifest.webmanifest"];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('warhapp-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Demandé par l'app quand l'utilisateur clique « Mettre à jour »
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(request, { ignoreSearch: true });
      if (hit) return hit;
      // Ouverture d'une page : toujours l'app (navigation par #/…)
      if (request.mode === 'navigate') {
        const page = await cache.match('./index.html');
        if (page) return page;
      }
      return fetch(request);
    }),
  );
});
