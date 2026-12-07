// ============================================
// EWILO GRH - SERVICE WORKER (PWA)
// ============================================
const CACHE_NAME = 'ewilogrh-v1.0.0';
const STATIC_CACHE = 'ewilogrh-static-v1';
const DYNAMIC_CACHE = 'ewilogrh-dynamic-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/offres.html',
  '/css/main.css',
  '/css/components.css',
  '/css/responsive.css',
  '/js/app.js',
  '/js/utils.js',
  '/js/whatsapp.js',
  '/manifest.json'
];

// INSTALL — résilient (ne plante pas si un fichier manque)
self.addEventListener('install', event => {
  console.log('[SW] Installation');
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('[SW] Mise en cache des ressources statiques');
        return Promise.all(
          STATIC_ASSETS.map(async url => {
            try {
              const response = await fetch(url);
              if (response.ok) {
                await cache.put(url, response);
              } else {
                console.warn('[SW] Ignoré (non-200):', url);
              }
            } catch (err) {
              console.warn('[SW] Ignoré (erreur):', url, err.message);
            }
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

// ACTIVATE
self.addEventListener('activate', event => {
  console.log('[SW] Activation');
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== STATIC_CACHE && name !== DYNAMIC_CACHE)
          .map(name => {
            console.log('[SW] Suppression ancien cache:', name);
            return caches.delete(name);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// FETCH
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }

  if (url.origin !== location.origin &&
      !url.hostname.includes('cdnjs.cloudflare.com') &&
      !url.hostname.includes('fonts.googleapis.com')) {
    return;
  }

  // Assets statiques : Cache First
  if (request.url.includes('/css/') || request.url.includes('/js/') || request.url.includes('/assets/')) {
    event.respondWith(
      caches.match(request).then(cached => {
        return cached || fetch(request).then(response => {
          const responseClone = response.clone();
          caches.open(STATIC_CACHE).then(cache => cache.put(request, responseClone));
          return response;
        });
      })
    );
    return;
  }

  // Pages HTML : Network First
  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response.status === 200) {
            const responseClone = response.clone();
            caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, responseClone));
          }
          return response;
        })
        .catch(() => {
          return caches.match(request).then(cached => cached || caches.match('/index.html'));
        })
    );
    return;
  }

  // Défaut : Cache First
  event.respondWith(
    caches.match(request).then(cached => {
      return cached || fetch(request).then(response => {
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, responseClone));
        }
        return response;
      }).catch(() => new Response('Offline', { status: 503 }));
    })
  );
});

// BACKGROUND SYNC
self.addEventListener('sync', event => {
  if (event.tag === 'sync-candidatures') event.waitUntil(syncCandidatures());
  if (event.tag === 'sync-alertes') event.waitUntil(syncAlertes());
});

async function syncCandidatures() {
  const pending = JSON.parse(localStorage.getItem('pendingCandidatures') || '[]');
  if (pending.length === 0) return;
  for (const c of pending) {
    try {
      await fetch('/api/candidatures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(c)
      });
    } catch (e) { console.error('[SW] Erreur sync candidature:', e); }
  }
  localStorage.setItem('pendingCandidatures', '[]');
}

async function syncAlertes() {
  const pending = JSON.parse(localStorage.getItem('pendingAlertes') || '[]');
  if (pending.length === 0) return;
  for (const a of pending) {
    try {
      await fetch('/api/alertes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(a)
      });
    } catch (e) { console.error('[SW] Erreur sync alerte:', e); }
  }
  localStorage.setItem('pendingAlertes', '[]');
}

// PUSH NOTIFICATIONS
self.addEventListener('push', event => {
  const data = event.data.json();
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/assets/icons/icon-192x192.png',
      badge: '/assets/icons/icon-72x72.png',
      vibrate: [200, 100, 200],
      data: { url: data.url || '/offres.html' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const urlToOpen = event.notification.data.url;
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(clientsList => {
      for (const client of clientsList) {
        if (client.url === urlToOpen && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(urlToOpen);
    })
  );
});

// MESSAGES
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') self.skipWaiting();
  if (event.data === 'clearCache') {
    caches.keys().then(names => names.forEach(name => caches.delete(name)));
  }
});

console.log('[SW] Service worker EwiloGRH chargé');