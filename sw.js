// Service worker de ¡Salvá a Pepe!
// Guarda el juego en el teléfono para que funcione sin conexión.
// Al publicar una versión nueva, cambiá VERSION para que los teléfonos la actualicen.
const VERSION = 'pepe-v31';
const APP = [
  './',
  './index.html',
  './i18n.js',
  ...['en','es-UY','es-AR','es-MX','es-ES','es-VE','es-CU','es-419'].flatMap(l => ['./data/words.' + l + '.json', './data/stories.' + l + '.json']),
  './manifest.webmanifest',
  './confetti.browser.js',
  './vendor/peerjs.min.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-512.png',
  './icons/apple-touch-icon.png',
  ...['icon-192','icon-512','maskable-512','apple-touch-icon'].map(f => './icons/navidad/' + f + '.png'),
  ...[1,2,3,4,5,6,7,8].map(i => './sounds/error_' + i + '.mp3'),
  ...[1,2,3,4,5].map(i => './sounds/scratch_' + i + '.mp3'),
  './sounds/drop.mp3',
  './sounds/pepe_final.mp3',
  './sounds/map_theme.mp3',
  './sounds/map_xmas.mp3',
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

// El código y los textos (html, js, json) se buscan primero en internet, así cada versión nueva
// llega apenas se publica. Si no hay conexión o la red tarda más de 3 s, se usa la copia del teléfono.
// Sonidos, íconos y tipografías salen primero del teléfono (no cambian) y se actualizan en segundo plano.
const CODE = /(\/|\.html|\.js|\.json|\.webmanifest)$/;
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mine = url.origin === location.origin;
  const fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!mine && !fonts) return;
  const code = mine && (req.mode === 'navigate' || CODE.test(url.pathname));

  e.respondWith(
    caches.open(VERSION).then(async cache => {
      const key = mine ? url.origin + url.pathname : req;
      const cached = await cache.match(key, { ignoreSearch: mine });
      // no-cache: pregunta al servidor si hay algo nuevo en vez de usar la copia vieja del navegador
      const fresh = fetch(code ? new Request(req.url, { cache: 'no-cache' }) : req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) cache.put(key, res.clone());
        return res;
      }).catch(() => null);
      if (code) {
        const timeout = new Promise(ok => setTimeout(() => ok(null), cached ? 3000 : 15000));
        const res = await Promise.race([fresh, timeout]);
        if (res && res.ok) return res;
        if (cached) { e.waitUntil(fresh); return cached; }
        const late = await fresh;
        if (late) return late;
        if (req.mode === 'navigate') return cache.match('./index.html');
        return new Response('', { status: 504 });
      }
      if (cached) { e.waitUntil(fresh); return cached; }
      const res = await fresh;
      return res || new Response('', { status: 504 });
    })
  );
});
