// ============================================
// EMPLOI GABON - AUTHENTIFICATION
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initLoginPage();
    initRegisterPage();
    checkAuthStatus();
});

// ============================================
// PAGE LOGIN
// ============================================
function initLoginPage() {
    const tabCandidat = document.getElementById('tabCandidat');
    const tabAgence = document.getElementById('tabAgence');
    const formCandidat = document.getElementById('loginFormCandidat');
    const formAgence = document.getElementById('loginFormAgence');

    if (!tabCandidat) return;

    // Switch tabs
    tabCandidat.addEventListener('click', function() {
        tabCandidat.classList.remove('btn-outline');
        tabCandidat.classList.add('btn-primary');
        tabAgence.classList.remove('btn-primary');
        tabAgence.classList.add('btn-outline');
        formCandidat.classList.remove('hidden');
        formAgence.classList.add('hidden');
    });

    tabAgence.addEventListener('click', function() {
        tabAgence.classList.remove('btn-outline');
        tabAgence.classList.add('btn-primary');
        tabCandidat.classList.remove('btn-primary');
        tabCandidat.classList.add('btn-outline');
        formAgence.classList.remove('hidden');
        formCandidat.classList.add('hidden');
    });

    // Form Candidat
    if (formCandidat) {
        formCandidat.addEventListener('submit', function(e) {
            e.preventDefault();
            loginCandidat();
        });
    }

    // Form Agence
    if (formAgence) {
        formAgence.addEventListener('submit', function(e) {
            e.preventDefault();
            loginAgence();
        });
    }

    // Social login
    const socialButtons = document.querySelectorAll('.btn-social');
    socialButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            const provider = this.classList.contains('google') ? 'Google' : 'LinkedIn';
            showToast('info', 'Connexion ' + provider, 'Redirection en cours...');
            // Simuler OAuth
            setTimeout(() => {
                simulateLogin('candidat', 'Jean Dupont', 'jean@email.com');
            }, 1500);
        });
    });
}

// ============================================
// PAGE REGISTER
// ============================================
function initRegisterPage() {
    const accountTypes = document.querySelectorAll('input[name="accountType"]');
    const formCandidat = document.getElementById('registerFormCandidat');
    const formAgence = document.getElementById('registerFormAgence');
    const accountTypeLabels = document.querySelectorAll('.account-type');

    if (accountTypes.length === 0) return;

    accountTypes.forEach(radio => {
        radio.addEventListener('change', function() {
            if (this.value === 'candidat') {
                formCandidat.classList.remove('hidden');
                formAgence.classList.add('hidden');
                accountTypeLabels[0].style.borderColor = 'var(--primary)';
                accountTypeLabels[0].style.background = 'rgba(30, 60, 114, 0.05)';
                accountTypeLabels[1].style.borderColor = 'var(--light)';
                accountTypeLabels[1].style.background = 'var(--white)';
            } else {
                formAgence.classList.remove('hidden');
                formCandidat.classList.add('hidden');
                accountTypeLabels[1].style.borderColor = 'var(--primary)';
                accountTypeLabels[1].style.background = 'rgba(30, 60, 114, 0.05)';
                accountTypeLabels[0].style.borderColor = 'var(--light)';
                accountTypeLabels[0].style.background = 'var(--white)';
            }
        });
    });

    // Initial style
    if (accountTypeLabels[0]) {
        accountTypeLabels[0].style.borderColor = 'var(--primary)';
        accountTypeLabels[0].style.background = 'rgba(30, 60, 114, 0.05)';
    }

    if (formCandidat) {
        formCandidat.addEventListener('submit', function(e) {
            e.preventDefault();
            registerCandidat();
        });
    }

    if (formAgence) {
        formAgence.addEventListener('submit', function(e) {
            e.preventDefault();
            registerAgence();
        });
    }
}

// ============================================
// LOGIN CANDIDAT
// ============================================
function loginCandidat() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const remember = document.getElementById('remember').checked;

    if (!email || !password) {
        showToast('error', 'Erreur', 'Veuillez remplir tous les champs');
        return;
    }

    // Simulation d'authentification
    showLoading('Connexion en cours...');

    setTimeout(() => {
        hideLoading();
        
        // Simuler utilisateur (à remplacer par API)
        const user = {
            id: 'USR_' + Date.now(),
            email: email,
            nom: 'Jean Dupont',
            prenom: 'Jean',
            type: 'candidat',
            telephone: '+241 077 12 34 56',
            ville: 'libreville',
            avatar: null
        };

        // Sauvegarder session
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userType', 'candidat');
        
        if (remember) {
            localStorage.setItem('rememberMe', 'true');
        }

        showToast('success', 'Connexion réussie', 'Bienvenue ' + user.prenom + ' !');

        // Redirection
        setTimeout(() => {
            const redirect = new URLSearchParams(window.location.search).get('redirect');
            window.location.href = redirect || 'candidat-dashboard.html';
        }, 1000);
    }, 1500);
}

// ============================================
// LOGIN AGENCE
// ============================================
function loginAgence() {
    const email = document.getElementById('agenceEmail').value;
    const password = document.getElementById('agencePassword').value;
    const code = document.getElementById('agenceCode').value;

    if (!email || !password || !code) {
        showToast('error', 'Erreur', 'Veuillez remplir tous les champs');
        return;
    }

    showLoading('Connexion en cours...');

    setTimeout(() => {
        hideLoading();

        const user = {
            id: 'AGC_' + Date.now(),
            email: email,
            nom: 'Cabinet Recrut+',
            type: 'agence',
            code: code,
            plan: 'pro'
        };

        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userType', 'agence');

        showToast('success', 'Connexion réussie', 'Bienvenue ' + user.nom + ' !');

        setTimeout(() => {
            window.location.href = 'agence-dashboard.html';
        }, 1000);
    }, 1500);
}

// ============================================
// REGISTER CANDIDAT
// ============================================
function registerCandidat() {
    const prenom = document.getElementById('prenom').value;
    const nom = document.getElementById('nom').value;
    const email = document.getElementById('regEmail').value;
    const telephone = document.getElementById('telephone').value;
    const password = document.getElementById('password').value;

    if (!prenom || !nom || !email || !telephone || !password) {
        showToast('error', 'Erreur', 'Veuillez remplir tous les champs obligatoires');
        return;
    }

    if (password.length < 8) {
        showToast('error', 'Erreur', 'Le mot de passe doit contenir au moins 8 caractères');
        return;
    }

    showLoading('Création du compte...');

    setTimeout(() => {
        hideLoading();

        const user = {
            id: 'USR_' + Date.now(),
            prenom: prenom,
            nom: nom,
            email: email,
            telephone: telephone,
            type: 'candidat',
            dateInscription: new Date().toISOString()
        };

        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userType', 'candidat');

        showToast('success', 'Compte créé !', 'Bienvenue sur EmploiGabon ' + prenom + ' !');

        setTimeout(() => {
            window.location.href = 'candidat-dashboard.html';
        }, 1500);
    }, 1500);
}

// ============================================
// REGISTER AGENCE
// ============================================
function registerAgence() {
    const nom = document.getElementById('agenceNom').value;
    const email = document.getElementById('agenceEmailPro').value;
    const telephone = document.getElementById('agenceTel').value;

    if (!nom || !email || !telephone) {
        showToast('error', 'Erreur', 'Veuillez remplir tous les champs obligatoires');
        return;
    }

    showLoading('Demande envoyée...');

    setTimeout(() => {
        hideLoading();
        showToast('success', 'Demande envoyée !', 'Notre équipe vous contactera sous 24h');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }, 1500);
}

// ============================================
// SIMULATION LOGIN (OAuth)
// ============================================
function simulateLogin(type, nom, email) {
    const user = {
        id: 'USR_' + Date.now(),
        nom: nom,
        email: email,
        type: type
    };

    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userType', type);

    showToast('success', 'Connexion réussie', 'Bienvenue ' + nom + ' !');

    setTimeout(() => {
        window.location.href = type === 'candidat' ? 'candidat-dashboard.html' : 'agence-dashboard.html';
    }, 1000);
}

// ============================================
// VÉRIFICATION STATUT AUTH
// ============================================
function checkAuthStatus() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userType = localStorage.getItem('userType');
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

    // Si on est sur une page protégée
    const protectedPages = ['candidat-dashboard.html', 'candidat-profil.html', 'candidat-candidatures.html', 
                           'candidat-favoris.html', 'candidat-alertes.html', 'agence-dashboard.html', 
                           'agence-offres.html', 'agence-candidatures.html'];
    
    const currentPage = window.location.pathname.split('/').pop();

    if (protectedPages.includes(currentPage) && !isLoggedIn) {
        window.location.href = 'login.html?redirect=' + currentPage;
        return;
    }

    // Mettre à jour l'UI si connecté
    if (isLoggedIn && currentUser) {
        updateUIForLoggedUser(currentUser);
    }
}

// ============================================
// MISE À JOUR UI UTILISATEUR CONNECTÉ
// ============================================
function updateUIForLoggedUser(user) {
    // Mettre à jour les liens de connexion/inscription
    const headerActions = document.querySelector('.header-actions');
    if (headerActions) {
        const loginBtn = headerActions.querySelector('a[href="login.html"]');
        const registerBtn = headerActions.querySelector('a[href="register.html"]');
        
        if (loginBtn) {
            loginBtn.innerHTML = '<i class="fas fa-user"></i> ' + user.prenom;
            loginBtn.href = user.type === 'candidat' ? 'candidat-dashboard.html' : 'agence-dashboard.html';
        }
        if (registerBtn) {
            registerBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Déconnexion';
            registerBtn.onclick = function(e) {
                e.preventDefault();
                logout();
            };
        }
    }
}

// ============================================
// DÉCONNEXION
// ============================================
function logout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('userType');
        localStorage.removeItem('currentUser');
        
        showToast('success', 'Déconnexion', 'À bientôt sur EmploiGabon !');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// ============================================
// UTILITAIRES
// ============================================
function showLoading(message) {
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.id = 'loadingOverlay';
    overlay.innerHTML = `
        <div class="loading-spinner"></div>
        <p>${message}</p>
    `;
    document.body.appendChild(overlay);
}

function hideLoading() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) overlay.remove();
}

function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        warning: 'fa-exclamation-triangle',
        info: 'fa-info-circle'
    };

    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = `
        <i class="fas ${icons[type]}"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Exporter les fonctions
window.logout = logout;
window.showToast = showToast;