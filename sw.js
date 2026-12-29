// SERVICE WORKER: conserva i file per usare l'app senza rete.
// Dopo aver cambiato i file pubblicati, aumenta il numero di versione.
const CACHE = 'scheda-dnd-v1';
const LOCAL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png'];
const EXTERNAL = [
    "https://cdn.tailwindcss.com/3.4.17",
    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css",
    "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap"
];

// Scarica un file esterno, lo salva e salva anche i font che il suo CSS richiama.
async function store(cache, url) {
    let res;
    try { res = await fetch(url, { mode: 'cors' }); }
    catch (e) { res = await fetch(url, { mode: 'no-cors' }); }
    if (!res.ok && res.type !== 'opaque') return;
    await cache.put(url, res.clone());
    if (res.type === 'opaque' || !(res.headers.get('content-type') || '').includes('text/css')) return;
    const css = await res.text();
    const fonts = [...css.matchAll(/url\(["']?([^"')]+\.(?:woff2|ttf))["']?\)/g)]
        .map(m => new URL(m[1], url).href)
        .filter(f => !f.endsWith('.ttf'));
    await Promise.allSettled(fonts.map(f => store(cache, f)));
}

// Installazione: i file locali sono obbligatori, quelli esterni si salvano se raggiungibili.
self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE).then(async cache => {
        await cache.addAll(LOCAL);
        await Promise.allSettled(EXTERNAL.map(url => store(cache, url)));
        await self.skipWaiting();
    }));
});

// Attivazione: elimina le versioni precedenti.
self.addEventListener('activate', event => {
    event.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k.startsWith('scheda-dnd-') && k !== CACHE).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

// Richieste: la pagina arriva prima dalla rete (così si aggiorna), il resto prima dalla copia salvata.
self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET' || !req.url.startsWith('http')) return;
    const save = res => {
        if (res.ok || res.type === 'opaque') {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
    };
    if (req.mode === 'navigate') {
        event.respondWith(fetch(req).then(save)
            .catch(() => caches.match(req).then(hit => hit || caches.match('index.html'))));
    } else {
        event.respondWith(caches.match(req, { ignoreVary: true }).then(hit => hit || fetch(req).then(save)));
    }
});
