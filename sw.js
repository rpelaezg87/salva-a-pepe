// Service worker de ¡Salvá a Pepe!
// Guarda el juego en el teléfono para que funcione sin conexión.
// Al publicar una versión nueva, cambiá VERSION para que los teléfonos la actualicen.
const VERSION = 'pepe-v3';
const APP = [
  './',
  './index.html',
  './i18n.js',
  ...['en','es-UY','es-AR','es-MX','es-ES','es-419'].flatMap(l => ['./data/words.' + l + '.json', './data/stories.' + l + '.json']),
  './manifest.webmanifest',
  './confetti.browser.js',
  './vendor/peerjs.min.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  ...[1,2,3,4,5,6,7,8].map(i => './sounds/error_' + i + '.mp3'),
  ...[1,2,3,4,5].map(i => './sounds/scratch_' + i + '.mp3'),
  './sounds/drop.mp3',
  './sounds/pepe_final.mp3',
  './sounds/map_theme.mp3',
  ...['pradera','bosque','montanas','volcan','espacio'].map(z => './sounds/zone_' + z + '.mp3')
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero responde desde el teléfono (rápido y sin conexión) y, en segundo plano,
// busca la versión nueva para la próxima vez. Las tipografías de Google se guardan al usarse.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mine = url.origin === location.origin;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!mine && !fonts) return;

  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const cached = await cache.match(req, { ignoreSearch: mine });
      const fresh = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
        return res;
      }).catch(() => null);
      if (cached) { e.waitUntil(fresh); return cached; }
      const res = await fresh;
      if (res) return res;
      if (req.mode === 'navigate') return cache.match('./index.html');
      return new Response('', { status: 504 });
    })
  );
});
