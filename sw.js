/* Service worker: keeps a copy of the game on the phone so repeat visits open instantly.
   The build script stamps VERSION; a new deploy gets a new cache and the old one is dropped. */
const VERSION = '1756cf742d';
const CACHE = 'christmas-joker-' + VERSION;
const FILES = ['./', 'index.html', 'css/style.css', 'lib/phaser.min.js', 'js/game.min.js',
  'assets/atlas.png', 'assets/atlas.json', 'assets/menu.png', 'assets/menu.json', 'assets/reveal.jpg',
  'assets/fonts/tiny5-latin-400-normal.woff2', 'assets/fonts/tiny5-latin-ext-400-normal.woff2', 'assets/fonts/tiny5-vietnamese-400-normal.woff2']
  .map(f => f.endsWith('/') || f.endsWith('.html') ? f : f + '?v=' + VERSION);

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('christmas-joker-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // the page itself: always try the network first so a new version shows up right away
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put('index.html', copy));
      return res;
    }).catch(() => caches.match('index.html')));
    return;
  }
  // only versioned files (?v=...) are cached; anything else (e.g. dev.html's src/ files) goes to the network
  if (!new URL(req.url).searchParams.has('v')) return;
  // versioned files never change: cache first
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
