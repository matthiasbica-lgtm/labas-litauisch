// Bei jeder Änderung an der App die Versionsnummer erhöhen, sonst bleibt die alte Fassung auf dem Handy.
const CACHE = 'labas-v12';
const FILES = ['./', 'index.html', 'style.css', 'data.js', 'data2.js', 'words1.js', 'words2.js', 'words3.js', 'grammar.js', 'texts.js', 'today.js', 'geo.js', 'deep1.js', 'deep2.js', 'flug.js', 'visuals.js', 'topics.js', 'topics2.js', 'topics3.js', 'topics4.js', 'austria.js', 'meteo.js', 'forms.js', 'karte.js', 'story.js', 'misch.js', 'bild.js', 'markt.js', 'klassik.js', 'szenen.js', 'wortschatz.js', 'gespraech.js', 'satzbau.js', 'weg.js', 'pfad.js', 'looks.js', 'app.js', 'audio.json', 'audio-1.bin', 'audio-2.bin', 'audio-3.bin', 'audio-4.bin', 'audio-5.bin', 'audio-6.bin', 'audio-7.bin', 'audio-8.bin', 'audio-9.bin', 'audio-10.bin', 'audio-11.bin', 'images.json', 'images-1.bin', 'images-2.bin', 'images-3.bin', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('labas-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(async r => r || (e.request.mode === 'navigate' && await caches.match('index.html')) || fetch(e.request)));
});
