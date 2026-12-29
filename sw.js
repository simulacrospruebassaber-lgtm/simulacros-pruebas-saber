// Cambia el número en cada despliegue para que los equipos reciban la versión nueva.
const VERSION = 'fp-simulacros-v1';
const BASE = ['./', 'estilos.css', 'config.js', 'api.js', 'comun.js', 'examen.js', 'marca-192.png', 'nunito-600.woff2', 'nunito-700.woff2', 'nunito-800.woff2', 'baloo-800.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
// Primero la red; la copia guardada solo se usa sin conexión. Nunca se guardan preguntas ni respuestas.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((x) => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
