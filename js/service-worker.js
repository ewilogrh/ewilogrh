// ============================================
// EMPLOI GABON - SERVICE WORKER (PWA)
// ============================================

const CACHE_NAME = 'emploigabon-v1.0.0';
const STATIC_CACHE = 'emploigabon-static-v1';
const DYNAMIC_CACHE = 'emploigabon-dynamic-v1';

// Ressources à mettre en cache immédiatement
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/offres.html',
    '/offre-detail.html',
    '/candidat-dashboard.html',
    '/candidat-profil.html',
    '/candidat-candidatures.html',
    '/candidat-favoris.html',
    '/candidat-alertes.html',
    '/agence-landing.html',
    '/agence-dashboard.html',
    '/agence-offres.html',
    '/agence-candidatures.html',
    '/barometre.html',
    '/blog.html',
    '/contact.html',
    '/login.html',
    '/register.html',
    '/css/main.css',
    '/css/components.css',
    '/css/responsive.css',
    '/js/app.js',
    '/js/search.js',
    '/js/auth.js',
    '/js/candidat.js',
    '/js/agence.js',
    '/js/whatsapp.js',
    '/js/mobile-money.js',
    '/manifest.json',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap'
];

// ============================================
// INSTALLATION
// ============================================
self.addEventListener('install', event => {
    console.log('[SW] Installation du service worker');
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('[SW] Mise en cache des ressources statiques');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

// ============================================
// ACTIVATION
// ============================================
self.addEventListener('activate', event => {
    console.log('[SW] Activation du service worker');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.filter(name => name !== STATIC_CACHE && name !== DYNAMIC_CACHE)
                    .map(name => {
                        console.log('[SW] Suppression ancien cache:', name);
                        return caches.delete(name);
                    })
            );
        }).then(() => self.clients.claim())
    );
});

// ============================================
// FETCH - STRATÉGIE CACHE FIRST
// ============================================
self.addEventListener('fetch', event => {
    const { request } = event;
    const url = new URL(request.url);
    
    // Ignorer les requêtes non-GET
    if (request.method !== 'GET') return;
    
    // Ignorer les requêtes externes (sauf CDN)
    if (url.origin !== location.origin && !url.hostname.includes('cdnjs.cloudflare.com') && !url.hostname.includes('fonts.googleapis.com')) {
        return;
    }
    
    // Stratégie: Cache First pour les assets statiques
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
    
    // Stratégie: Network First pour les pages HTML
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
                    return caches.match(request).then(cached => {
                        return cached || caches.match('/index.html');
                    });
                })
        );
        return;
    }
    
    // Stratégie par défaut: Cache First
    event.respondWith(
        caches.match(request).then(cached => {
            return cached || fetch(request).then(response => {
                if (response.status === 200) {
                    const responseClone = response.clone();
                    caches.open(DYNAMIC_CACHE).then(cache => cache.put(request, responseClone));
                }
                return response;
            }).catch(() => {
                return new Response('Offline', { status: 503 });
            });
        })
    );
});

// ============================================
// BACKGROUND SYNC (pour formulaires offline)
// ============================================
self.addEventListener('sync', event => {
    if (event.tag === 'sync-candidatures') {
        event.waitUntil(syncCandidatures());
    }
    if (event.tag === 'sync-alertes') {
        event.waitUntil(syncAlertes());
    }
});

async function syncCandidatures() {
    const pendingCandidatures = JSON.parse(localStorage.getItem('pendingCandidatures') || '[]');
    if (pendingCandidatures.length === 0) return;
    
    console.log('[SW] Synchronisation de', pendingCandidatures.length, 'candidatures');
    
    // Envoyer au serveur
    for (const candidature of pendingCandidatures) {
        try {
            await fetch('/api/candidatures', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(candidature)
            });
        } catch (error) {
            console.error('[SW] Erreur sync candidature:', error);
        }
    }
    
    localStorage.setItem('pendingCandidatures', '[]');
}

async function syncAlertes() {
    const pendingAlertes = JSON.parse(localStorage.getItem('pendingAlertes') || '[]');
    if (pendingAlertes.length === 0) return;
    
    console.log('[SW] Synchronisation de', pendingAlertes.length, 'alertes');
    
    for (const alerte of pendingAlertes) {
        try {
            await fetch('/api/alertes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(alerte)
            });
        } catch (error) {
            console.error('[SW] Erreur sync alerte:', error);
        }
    }
    
    localStorage.setItem('pendingAlertes', '[]');
}

// ============================================
// PUSH NOTIFICATIONS
// ============================================
self.addEventListener('push', event => {
    const data = event.data.json();
    
    const options = {
        body: data.body,
        icon: '/assets/icons/icon-192x192.png',
        badge: '/assets/icons/badge-72x72.png',
        vibrate: [200, 100, 200],
        data: { url: data.url || '/offres.html' },
        actions: [
            { action: 'view', title: 'Voir' },
            { action: 'close', title: 'Fermer' }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

self.addEventListener('notificationclick', event => {
    event.notification.close();
    
    if (event.action === 'view' || !event.action) {
        const urlToOpen = event.notification.data.url;
        event.waitUntil(
            clients.matchAll({ type: 'window' }).then(clientsList => {
                for (const client of clientsList) {
                    if (client.url === urlToOpen && 'focus' in client) {
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow(urlToOpen);
                }
            })
        );
    }
});

// ============================================
// MESSAGES DU CLIENT
// ============================================
self.addEventListener('message', event => {
    if (event.data === 'skipWaiting') {
        self.skipWaiting();
    }
    if (event.data === 'clearCache') {
        caches.keys().then(names => {
            names.forEach(name => caches.delete(name));
        });
    }
});

console.log('[SW] Service worker EmploiGabon chargé');