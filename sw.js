// Bei jeder Änderung an der App die Versionsnummer erhöhen, sonst bleibt die alte Fassung auf dem Handy.
const CACHE = 'labas-v2';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'data2.js', 'grammar.js', 'texts.js', 'today.js', 'geo.js', 'forms.js', 'app.js', 'audio.json', 'audio-1.bin', 'audio-2.bin', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('labas-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(async r => r || (e.request.mode === 'navigate' && await caches.match('index.html')) || fetch(e.request)));
});
