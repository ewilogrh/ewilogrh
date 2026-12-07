// ============================================
// EMPLOI GABON - APPLICATION PRINCIPALE
// ============================================

// Attendre que le DOM soit chargé
document.addEventListener('DOMContentLoaded', function() {
    // Initialisation
    initMobileMenu();
    initSearch();
    initFeaturedJobs();
    initStatsCounter();
    initNewsletter();
    initSmoothScroll();
    initLazyLoading();
});

// ============================================
// MENU MOBILE
// ============================================
function initMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const menu = document.getElementById('mobileMenu');
    
    if (toggle && menu) {
        toggle.addEventListener('click', function() {
            menu.classList.toggle('active');
            
            // Changer l'icône
            const icon = toggle.querySelector('i');
            if (menu.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
        
        // Fermer le menu quand on clique sur un lien
        const links = menu.querySelectorAll('a');
        links.forEach(link => {
            link.addEventListener('click', function() {
                menu.classList.remove('active');
                toggle.querySelector('i').classList.remove('fa-times');
                toggle.querySelector('i').classList.add('fa-bars');
            });
        });
    }
}

// ============================================
// RECHERCHE
// ============================================
function initSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const searchKeyword = document.getElementById('searchKeyword');
    const searchLocation = document.getElementById('searchLocation');
    const searchContract = document.getElementById('searchContract');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            performSearch();
        });
    }
    
    // Recherche avec la touche Entrée
    if (searchKeyword) {
        searchKeyword.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    function performSearch() {
        const keyword = searchKeyword ? searchKeyword.value : '';
        const location = searchLocation ? searchLocation.value : '';
        const contract = searchContract ? searchContract.value : '';
        
        // Construire l'URL de recherche
        let url = 'offres.html?';
        const params = [];
        
        if (keyword) params.push(`q=${encodeURIComponent(keyword)}`);
        if (location) params.push(`location=${location}`);
        if (contract) params.push(`contract=${contract}`);
        
        url += params.join('&');
        
        // Rediriger vers la page de résultats
        window.location.href = url;
    }
}

// ============================================
// OFFRES POPULAIRES
// ============================================
function initFeaturedJobs() {
    const container = document.getElementById('featuredJobs');
    
    if (!container) return;
    
    // Données d'exemple (à remplacer par des données réelles)
    const featuredJobs = [
        {
            title: 'Développeur Full Stack',
            company: 'TechGabon SARL',
            location: 'Libreville',
            contract: 'CDI',
            salary: '800 000 - 1 200 000 FCFA',
            description: 'Nous recherchons un développeur full stack expérimenté pour rejoindre notre équipe technique...',
            date: 'Il y a 2 jours',
            badges: ['new', 'featured'],
            icon: 'fa-laptop-code'
        },
        {
            title: 'Comptable Senior',
            company: 'BGFI Bank',
            location: 'Libreville',
            contract: 'CDI',
            salary: '1 000 000 - 1 500 000 FCFA',
            description: 'Poste de comptable senior pour gérer la comptabilité générale et analytique...',
            date: 'Il y a 1 jour',
            badges: ['urgent'],
            icon: 'fa-calculator'
        },
        {
            title: 'Ingénieur Pétrolier',
            company: 'Total Energies Gabon',
            location: 'Port-Gentil',
            contract: 'CDI',
            salary: '2 000 000 - 3 000 000 FCFA',
            description: 'Ingénieur pétrolier pour superviser les opérations d\'extraction...',
            date: 'Il y a 3 jours',
            badges: ['featured'],
            icon: 'fa-oil-can'
        },
        {
            title: 'Responsable RH',
            company: 'Olam Gabon',
            location: 'Libreville',
            contract: 'CDI',
            salary: '1 200 000 - 1 800 000 FCFA',
            description: 'Responsable des ressources humaines pour gérer le recrutement et la formation...',
            date: 'Il y a 5 jours',
            badges: ['new'],
            icon: 'fa-users'
        }
    ];
    
    // Afficher les offres
    container.innerHTML = featuredJobs.map(job => `
        <div class="job-card fade-in">
            <div class="job-card-header">
                <div>
                    <h3 class="job-title">${job.title}</h3>
                    <p class="job-company"><i class="fas fa-building"></i> ${job.company}</p>
                </div>
                <div class="job-badges">
                    ${job.badges.map(badge => `
                        <span class="badge badge-${badge}">
                            ${badge === 'new' ? 'Nouveau' : badge === 'urgent' ? 'Urgent' : 'À la une'}
                        </span>
                    `).join('')}
                </div>
            </div>
            
            <div class="job-details">
                <div class="job-detail">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${job.location}</span>
                </div>
                <div class="job-detail">
                    <i class="fas fa-briefcase"></i>
                    <span>${job.contract}</span>
                </div>
                <div class="job-detail">
                    <i class="fas fa-money-bill-wave"></i>
                    <span>${job.salary}</span>
                </div>
            </div>
            
            <p class="job-description">${job.description}</p>
            
            <div class="job-footer">
                <span class="job-salary">${job.salary}</span>
                <span class="job-date"><i class="far fa-clock"></i> ${job.date}</span>
            </div>
            
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                <a href="offre-detail.html?id=1" class="btn btn-primary" style="flex: 1;">
                    <i class="fas fa-eye"></i> Voir l'offre
                </a>
                <button class="btn btn-outline" onclick="saveJob(1)">
                    <i class="far fa-bookmark"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// ============================================
// COMPTEUR DE STATISTIQUES
// ============================================
function initStatsCounter() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    if (statNumbers.length === 0) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const count = parseInt(target.getAttribute('data-count'));
                animateCounter(target, count);
                observer.unobserve(target);
            }
        });
    }, { threshold: 0.5 });
    
    statNumbers.forEach(stat => observer.observe(stat));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 50;
    const duration = 2000;
    const stepTime = duration / 50;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current).toLocaleString() + '+';
    }, stepTime);
}

// ============================================
// NEWSLETTER
// ============================================
function initNewsletter() {
    const form = document.getElementById('newsletterForm');
    
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = form.querySelector('input[type="email"]').value;
        const phone = form.querySelector('input[type="tel"]').value;
        const options = Array.from(form.querySelectorAll('input[type="checkbox"]:checked'))
            .map(cb => cb.parentElement.textContent.trim());
        
        // Simulation d'envoi
        console.log('Newsletter inscription:', { email, phone, options });
        
        // Afficher un message de succès
        alert('Merci pour votre inscription ! Vous recevrez nos offres par ' + options.join(', '));
        
        // Réinitialiser le formulaire
        form.reset();
    });
}

// ============================================
// SAUVEGARDER UNE OFFRE
// ============================================
function saveJob(jobId) {
    // Vérifier si l'utilisateur est connecté
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    
    if (!isLoggedIn) {
        alert('Veuillez vous connecter pour sauvegarder des offres');
        window.location.href = 'login.html?redirect=offres.html';
        return;
    }
    
    // Récupérer les favoris existants
    let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    
    // Ajouter l'offre aux favoris
    if (!favorites.includes(jobId)) {
        favorites.push(jobId);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        alert('Offre sauvegardée avec succès !');
    } else {
        alert('Cette offre est déjà dans vos favoris');
    }
}

// ============================================
// SMOOTH SCROLL
// ============================================
function initSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            
            if (targetId === '#') return;
            
            const target = document.querySelector(targetId);
            
            if (target) {
                e.preventDefault();
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// ============================================
// LAZY LOADING
// ============================================
function initLazyLoading() {
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('img[data-src]');
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    }
}

// ============================================
// UTILITAIRES
// ============================================
function formatSalary(salary) {
    return salary.toLocaleString('fr-FR') + ' FCFA';
}

function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('fr-FR', options);
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
}

// Exporter les fonctions pour utilisation globale
window.saveJob = saveJob;
window.formatSalary = formatSalary;
window.formatDate = formatDate;