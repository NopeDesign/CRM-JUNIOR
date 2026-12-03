const CACHE_NAME = 'meu-crm-pwa-v1';
const ASSETS_ESTATICOS = [
  './',
  './index.html',
  './manifest.json',
  './shared/config.js',
  './shared/global.css',
  './shared/icon.svg',
  './painel-clientes/',
  './painel-clientes/index.html',
  './painel-clientes/style.css',
  './painel-clientes/script.js',
  './agenda-retornos/',
  './agenda-retornos/index.html',
  './agenda-retornos/style.css',
  './agenda-retornos/script.js',
  './consulta-cnpj/',
  './consulta-cnpj/index.html',
  './consulta-cnpj/style.css',
  './consulta-cnpj/script.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_ESTATICOS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Não intercepta APIs externas (Supabase, BrasilAPI, CDNs)
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copia = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copia));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});