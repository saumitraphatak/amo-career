/* AMO Toolkit — Offline-first Service Worker for PWA support */
const CACHE_NAME = 'amo-toolkit-v5';   // v5 (2026-12-25): installable phone app; saves every sitemap page on install
const CORE_ASSETS = [
  './',
  './home.html',
  './404.html',
  './manifest.json',
  './favicon.svg',
  './app.html',
  './js/pwa.js?v=3',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './css/styles.css?v=44',
  './js/main.js?v=62',
  // vendored libraries (vendor/README.md): most pages need them, so precache them for offline lab use
  './vendor/katex/0.16.11/katex.min.css',
  './vendor/katex/0.16.11/katex.min.js',
  './vendor/katex/0.16.11/contrib/auto-render.min.js',
  './vendor/chart.js/4.4.3/chart.umd.js',
];

// Phone app: on install, also save every page in sitemap.xml plus the scripts and stylesheets
// each page uses, so the whole toolkit opens offline (best effort: a failure never blocks install).
const ROOT = new URL('./', self.location).href;
const WARM_SKIP = /\.(pdf|ipynb|zip|mp3|mp4)(\?|#|$)/i;
async function warmFromSitemap(cache) {
  try {
    const res = await fetch('./sitemap.xml', { cache: 'no-cache' });
    if (res.status !== 200) return;
    const xml = await res.text();
    const queue = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map(m => m[1].trim().replace(/^https:\/\/amotoolkit\.com\//, ROOT))
      .filter(u => u.startsWith(ROOT) && !WARM_SKIP.test(u));
    const seen = new Set(CORE_ASSETS.map(u => new URL(u, ROOT).href));
    const worker = async () => {
      while (queue.length) {
        const url = queue.shift();
        if (seen.has(url)) continue;
        seen.add(url);
        let r;
        try { r = await fetch(url, { cache: 'no-cache' }); } catch (e) { continue; }
        if (!r || r.status !== 200 || r.redirected || r.type !== 'basic') continue;
        await cache.put(url, r.clone());
        if (!(r.headers.get('content-type') || '').includes('text/html')) continue;
        const html = await r.text();
        for (const m of html.matchAll(/<(?:script[^>]+src|link[^>]+rel=["']stylesheet["'][^>]*href)=["']([^"']+)["']/gi)) {
          const sub = new URL(m[1], url).href;
          if (sub.startsWith(ROOT) && !seen.has(sub) && !WARM_SKIP.test(sub)) queue.push(sub);
        }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
  } catch (e) { /* ignore */ }
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS).then(() => warmFromSitemap(cache)))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isCdnAsset = /^(cdn\.jsdelivr\.net|cdn\.plot\.ly|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  if (!isSameOrigin && !isCdnAsset) return;
  // Leave large downloads (the book PDF, notebooks) and range requests to the network:
  // caching them would fill the visitor's storage, and a 206 partial response can't be cached.
  if (req.headers.has('range') || /\.(pdf|ipynb|zip)$/i.test(url.pathname)) return;

  // Network-first for HTML pages so updates arrive immediately when online,
  // with cache fallback for offline lab use.
  if (req.mode === 'navigate' || (isSameOrigin && url.pathname.endsWith('.html'))) {
    // Safari refuses to show a page whose service-worker response has "redirected" set ("Response served by
    // service worker has redirections"), which Chrome tolerates. So a followed redirect (e.g. /book → /book/)
    // is handed back as a real redirect, and redirected responses are never cached or served from the cache.
    const safe = res => (res && res.redirected && req.mode === 'navigate') ? Response.redirect(res.url, 302) : res;
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.status === 200 && !res.redirected && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy));
          }
          return safe(res);
        })
        .catch(() => caches.match(req).then(m => (m && !m.redirected ? m : null) || (req.mode === 'navigate'
          // Redirect rather than serve home.html under another URL: its relative CSS/JS paths only resolve at the root.
          ? Response.redirect(new URL('./home.html', self.location).href, 302)
          : Response.error())))
    );
    return;
  }

  // Stale-while-revalidate for CSS, JS, fonts and images (KaTeX and Chart.js are vendored, so same-origin), Plotly and Google Fonts.
  event.respondWith(
    caches.match(req).then(cached => {
      const net = fetch(req)
        .then(res => {
          if (res && !res.redirected && (res.status === 200 || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || net;
    })
  );
});
