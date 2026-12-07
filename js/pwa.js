// ============================================
// EMPLOI GABON - LOGIQUE PWA
// Installation, notifications, offline
// ============================================

let deferredPrompt;
const pwaConfig = {
    appName: 'EmploiGabon',
    installPromptShown: false,
    notificationPermission: 'default'
};

// ============================================
// ENREGISTREMENT DU SERVICE WORKER
// ============================================
async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        try {
            const registration = await navigator.serviceWorker.register('/service-worker.js');
            console.log('✅ Service Worker enregistré:', registration.scope);
            
            // Vérifier les mises à jour
            registration.addEventListener('updatefound', () => {
                const newWorker = registration.installing;
                newWorker.addEventListener('statechange', () => {
                    if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                        showUpdateNotification();
                    }
                });
            });
            
            return registration;
        } catch (error) {
            console.error('❌ Erreur Service Worker:', error);
        }
    } else {
        console.warn('⚠️ Service Workers non supportés');
    }
}

// ============================================
// INSTALLATION PWA
// ============================================
function initInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        console.log('💾 Prompt d\'installation disponible');
        
        // Afficher le bouton d'installation après 30 secondes
        setTimeout(() => {
            if (!pwaConfig.installPromptShown && !isAppInstalled()) {
                showInstallBanner();
            }
        }, 30000);
    });

    window.addEventListener('appinstalled', () => {
        console.log('✅ PWA installée');
        pwaConfig.installPromptShown = true;
        hideInstallBanner();
        showToast('success', 'Application installée !', 'EmploiGabon est maintenant sur votre écran d\'accueil');
    });
}

async function installPWA() {
    if (!deferredPrompt) {
        showToast('info', 'Installation manuelle', 'Utilisez le menu de votre navigateur pour ajouter à l\'écran d\'accueil');
        return false;
    }

    deferredPrompt.prompt();
    const choiceResult = await deferredPrompt.userChoice;
    
    if (choiceResult.outcome === 'accepted') {
        console.log('✅ Utilisateur a accepté l\'installation');
        showToast('success', 'Installation en cours...', 'EmploiGabon sera ajouté à votre écran d\'accueil');
    } else {
        console.log('❌ Utilisateur a refusé l\'installation');
    }
    
    deferredPrompt = null;
    return choiceResult.outcome === 'accepted';
}

function isAppInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches || 
           window.navigator.standalone === true;
}

function showInstallBanner() {
    const banner = document.createElement('div');
    banner.id = 'installBanner';
    banner.className = 'alert-card';
    banner.style.cssText = 'position: fixed; bottom: 80px; left: 20px; right: 20px; background: var(--primary); color: white; z-index: 1000; border: none; display: flex; align-items: center; gap: 15px; padding: 15px 20px;';
    banner.innerHTML = `
        <i class="fas fa-mobile-alt" style="font-size: 2rem;"></i>
        <div style="flex: 1;">
            <div style="font-weight: bold; margin-bottom: 3px;">Installez EmploiGabon</div>
            <div style="font-size: 0.85rem; opacity: 0.9;">Accédez rapidement à vos offres d'emploi</div>
        </div>
        <button class="btn btn-primary" style="background: white; color: var(--primary); padding: 8px 15px;" onclick="installPWA()">Installer</button>
        <button onclick="document.getElementById('installBanner').remove()" style="background: none; border: none; color: white; font-size: 1.5rem; cursor: pointer;">×</button>
    `;
    document.body.appendChild(banner);
    pwaConfig.installPromptShown = true;
}

function hideInstallBanner() {
    const banner = document.getElementById('installBanner');
    if (banner) banner.remove();
}

// ============================================
// NOTIFICATIONS PUSH
// ============================================
async function requestNotificationPermission() {
    if (!('Notification' in window)) {
        console.warn('⚠️ Notifications non supportées');
        return false;
    }

    try {
        const permission = await Notification.requestPermission();
        pwaConfig.notificationPermission = permission;
        
        if (permission === 'granted') {
            console.log('✅ Permission de notification accordée');
            showToast('success', 'Notifications activées', 'Vous recevrez les alertes emploi');
            return true;
        } else {
            console.log('❌ Permission de notification refusée');
            return false;
        }
    } catch (error) {
        console.error('Erreur permission notification:', error);
        return false;
    }
}

async function sendLocalNotification(title, body, url = '/offres.html', icon = '/assets/icons/icon-192x192.png') {
    if (Notification.permission !== 'granted') {
        await requestNotificationPermission();
    }

    if (Notification.permission === 'granted') {
        const notification = new Notification(title, {
            body: body,
            icon: icon,
            badge: '/assets/icons/badge-72x72.png',
            vibrate: [200, 100, 200],
            data: { url: url },
            actions: [
                { action: 'view', title: 'Voir' },
                { action: 'close', title: 'Fermer' }
            ]
        });

        notification.onclick = (event) => {
            event.preventDefault();
            window.focus();
            window.location.href = url;
            notification.close();
        };

        return notification;
    }
}

// ============================================
// GESTION HORS LIGNE
// ============================================
function initOfflineDetection() {
    window.addEventListener('online', () => {
        showToast('success', 'Connexion rétablie', 'Vous êtes de nouveau en ligne');
        document.body.classList.remove('offline');
        syncPendingData();
    });

    window.addEventListener('offline', () => {
        showToast('warning', 'Mode hors ligne', 'Certaines fonctionnalités sont limitées');
        document.body.classList.add('offline');
    });

    // État initial
    if (!navigator.onLine) {
        document.body.classList.add('offline');
    }
}

async function syncPendingData() {
    // Synchroniser les candidatures en attente
    const pendingCandidatures = JSON.parse(localStorage.getItem('pendingCandidatures') || '[]');
    if (pendingCandidatures.length > 0) {
        console.log(`🔄 Synchronisation de ${pendingCandidatures.length} candidatures`);
        // Ici: appel API pour envoyer les candidatures
        localStorage.setItem('pendingCandidatures', '[]');
    }

    // Synchroniser les alertes en attente
    const pendingAlertes = JSON.parse(localStorage.getItem('pendingAlertes') || '[]');
    if (pendingAlertes.length > 0) {
        console.log(`🔄 Synchronisation de ${pendingAlertes.length} alertes`);
        localStorage.setItem('pendingAlertes', '[]');
    }
}

// ============================================
// BACKGROUND SYNC
// ============================================
function registerBackgroundSync(tag) {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready.then(registration => {
            return registration.sync.register(tag);
        }).catch(err => {
            console.warn('️ Background Sync non disponible:', err);
        });
    }
}

// ============================================
// NOTIFICATION DE MISE À JOUR
// ============================================
function showUpdateNotification() {
    const toast = document.createElement('div');
    toast.className = 'toast info';
    toast.style.cssText = 'position: fixed; bottom: 20px; left: 20px; z-index: 9999;';
    toast.innerHTML = `
        <i class="fas fa-sync-alt"></i>
        <div class="toast-content">
            <div class="toast-title">Nouvelle version disponible</div>
            <div class="toast-message">Cliquez pour mettre à jour EmploiGabon</div>
        </div>
        <button class="btn btn-primary" style="padding: 5px 10px; font-size: 0.85rem;" onclick="updateApp()">Mettre à jour</button>
    `;
    document.body.appendChild(toast);
}

async function updateApp() {
    if ('serviceWorker' in navigator) {
        const registrations = await navigator.serviceWorker.getRegistrations();
        for (let registration of registrations) {
            registration.update();
        }
        window.location.reload();
    }
}

// ============================================
// BADGE NOTIFICATION (iOS)
// ============================================
function setAppBadge(count = 0) {
    if ('setAppBadge' in navigator) {
        navigator.setAppBadge(count);
    }
}

function clearAppBadge() {
    if ('clearAppBadge' in navigator) {
        navigator.clearAppBadge();
    }
}

// ============================================
// SHARE API
// ============================================
async function shareJob(job) {
    const shareData = {
        title: job.titre,
        text: `${job.titre} chez ${job.entreprise.nom} - ${job.localisation.ville}`,
        url: window.location.href
    };

    if (navigator.share) {
        try {
            await navigator.share(shareData);
            console.log('✅ Partage réussi');
        } catch (err) {
            console.log('Partage annulé');
        }
    } else {
        // Fallback : copier dans le presse-papier
        navigator.clipboard.writeText(window.location.href);
        showToast('success', 'Lien copié', 'Le lien a été copié dans le presse-papier');
    }
}

// ============================================
// INITIALISATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    registerServiceWorker();
    initInstallPrompt();
    initOfflineDetection();
    
    // Exposer les fonctions globalement
    window.installPWA = installPWA;
    window.requestNotificationPermission = requestNotificationPermission;
    window.sendLocalNotification = sendLocalNotification;
    window.shareJob = shareJob;
    window.updateApp = updateApp;
    window.isAppInstalled = isAppInstalled;
    
    console.log('✅ PWA.js initialisé');
});