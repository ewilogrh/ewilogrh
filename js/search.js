// ============================================
// EMPLOI GABON - RECHERCHE & FILTRES
// ============================================

// Données d'exemple (à remplacer par API)
const sampleJobs = [
    {
        id: 1,
        title: 'Développeur Full Stack',
        company: 'TechGabon SARL',
        location: 'libreville',
        contract: 'cdi',
        sector: 'tech',
        salary: 1000000,
        salaryMax: 1500000,
        experience: 'confirme',
        remote: 'hybride',
        description: 'Nous recherchons un développeur full stack...',
        date: '2026-09-06',
        source: 'TechGabon',
        featured: true
    },
    {
        id: 2,
        title: 'Comptable Senior',
        company: 'BGFI Bank',
        location: 'libreville',
        contract: 'cdi',
        sector: 'services',
        salary: 1200000,
        salaryMax: 1800000,
        experience: 'senior',
        remote: 'non',
        description: 'Poste de comptable senior...',
        date: '2026-09-07',
        source: 'BGFI',
        featured: false
    },
    {
        id: 3,
        title: 'Ingénieur Pétrolier',
        company: 'Total Energies',
        location: 'port-gentil',
        contract: 'cdi',
        sector: 'petrole',
        salary: 2500000,
        salaryMax: 3500000,
        experience: 'expert',
        remote: 'non',
        description: 'Ingénieur pétrolier expérimenté...',
        date: '2026-09-05',
        source: 'Total',
        featured: true
    }
];

let currentJobs = [...sampleJobs];
let currentPage = 1;
const jobsPerPage = 10;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    initFilters();
    loadJobsFromURL();
    displayJobs();
});

// ============================================
// FILTRES
// ============================================
function initFilters() {
    const applyBtn = document.getElementById('applyFilters');
    const clearBtn = document.getElementById('clearFilters');
    const toggleBtn = document.getElementById('toggleAdvanced');
    const advancedContent = document.querySelector('.advanced-content');
    
    if (applyBtn) {
        applyBtn.addEventListener('click', applyFilters);
    }
    
    if (clearBtn) {
        clearBtn.addEventListener('click', clearFilters);
    }
    
    if (toggleBtn && advancedContent) {
        toggleBtn.addEventListener('click', function() {
            advancedContent.classList.toggle('hidden');
        });
    }
    
    // Filtres rapides (checkboxes)
    const filterCheckboxes = document.querySelectorAll('.filter-list input[type="checkbox"]');
    filterCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', applyFilters);
    });
    
    // Tri
    const sortBy = document.getElementById('sortBy');
    if (sortBy) {
        sortBy.addEventListener('change', sortJobs);
    }
}

// ============================================
// APPLIQUER LES FILTRES
// ============================================
function applyFilters() {
    const keyword = document.getElementById('filterKeyword')?.value.toLowerCase() || '';
    const location = document.getElementById('filterLocation')?.value || '';
    const contract = document.getElementById('filterContract')?.value || '';
    const sector = document.getElementById('filterSector')?.value || '';
    const salary = parseInt(document.getElementById('filterSalary')?.value) || 0;
    const experience = document.getElementById('filterExperience')?.value || '';
    const remote = document.getElementById('filterRemote')?.value || '';
    const date = document.getElementById('filterDate')?.value || '';
    
    // Filtres checkboxes
    const locationFilters = Array.from(document.querySelectorAll('.filter-list input[value="libreville"]:checked, .filter-list input[value="port-gentil"]:checked, .filter-list input[value="franceville"]:checked'))
        .map(cb => cb.value);
    
    const contractFilters = Array.from(document.querySelectorAll('.filter-list input[value="cdi"]:checked, .filter-list input[value="cdd"]:checked, .filter-list input[value="interim"]:checked'))
        .map(cb => cb.value);
    
    currentJobs = sampleJobs.filter(job => {
        // Filtre mot-clé
        if (keyword && !job.title.toLowerCase().includes(keyword) && !job.company.toLowerCase().includes(keyword)) {
            return false;
        }
        
        // Filtre localisation
        if (location && job.location !== location) return false;
        if (locationFilters.length > 0 && !locationFilters.includes(job.location)) return false;
        
        // Filtre contrat
        if (contract && job.contract !== contract) return false;
        if (contractFilters.length > 0 && !contractFilters.includes(job.contract)) return false;
        
        // Filtre secteur
        if (sector && job.sector !== sector) return false;
        
        // Filtre salaire
        if (salary && job.salary < salary) return false;
        
        // Filtre expérience
        if (experience && job.experience !== experience) return false;
        
        // Filtre télétravail
        if (remote && job.remote !== remote) return false;
        
        return true;
    });
    
    currentPage = 1;
    displayJobs();
    updateResultsCount();
}

// ============================================
// EFFACER LES FILTRES
// ============================================
function clearFilters() {
    document.querySelectorAll('input[type="text"], input[type="number"]').forEach(input => input.value = '');
    document.querySelectorAll('select').forEach(select => select.selectedIndex = 0);
    document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = false);
    
    currentJobs = [...sampleJobs];
    currentPage = 1;
    displayJobs();
    updateResultsCount();
}

// ============================================
// TRIER LES OFFRES
// ============================================
function sortJobs() {
    const sortBy = document.getElementById('sortBy')?.value || 'date';
    
    switch(sortBy) {
        case 'date':
            currentJobs.sort((a, b) => new Date(b.date) - new Date(a.date));
            break;
        case 'salary':
            currentJobs.sort((a, b) => b.salary - a.salary);
            break;
        case 'relevance':
            // Tri par pertinence (offres featured en premier)
            currentJobs.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
            break;
    }
    
    displayJobs();
}

// ============================================
// AFFICHER LES OFFRES
// ============================================
function displayJobs() {
    const container = document.getElementById('jobsList');
    if (!container) return;
    
    const startIndex = (currentPage - 1) * jobsPerPage;
    const endIndex = startIndex + jobsPerPage;
    const jobsToShow = currentJobs.slice(startIndex, endIndex);
    
    if (jobsToShow.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>Aucune offre ne correspond à vos critères</h3>
                <p>Essayez de modifier vos filtres</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = jobsToShow.map(job => `
        <div class="job-card">
            <div class="job-card-header">
                <div>
                    <h3 class="job-title">${job.title}</h3>
                    <p class="job-company"><i class="fas fa-building"></i> ${job.company}</p>
                </div>
                <div class="job-badges">
                    ${job.featured ? '<span class="badge badge-featured">À la une</span>' : ''}
                    ${isNewJob(job.date) ? '<span class="badge badge-new">Nouveau</span>' : ''}
                </div>
            </div>
            
            <div class="job-details">
                <div class="job-detail">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${capitalizeFirst(job.location)}</span>
                </div>
                <div class="job-detail">
                    <i class="fas fa-briefcase"></i>
                    <span>${job.contract.toUpperCase()}</span>
                </div>
                <div class="job-detail">
                    <i class="fas fa-money-bill-wave"></i>
                    <span>${formatSalary(job.salary)} - ${formatSalary(job.salaryMax)}</span>
                </div>
            </div>
            
            <p class="job-description">${job.description}</p>
            
            <div class="job-footer">
                <span class="job-salary">${formatSalary(job.salary)} FCFA</span>
                <span class="job-date"><i class="far fa-clock"></i> ${formatDate(job.date)}</span>
            </div>
            
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                <a href="offre-detail.html?id=${job.id}" class="btn btn-primary" style="flex: 1;">
                    <i class="fas fa-eye"></i> Voir l'offre
                </a>
                <button class="btn btn-outline" onclick="saveJob(${job.id})">
                    <i class="far fa-bookmark"></i>
                </button>
                <button class="btn btn-success" onclick="shareJobOnWhatsApp(${job.id}, '${job.title}', window.location.href)">
                    <i class="fab fa-whatsapp"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    displayPagination();
}

// ============================================
// PAGINATION
// ============================================
function displayPagination() {
    const container = document.getElementById('pagination');
    if (!container) return;
    
    const totalPages = Math.ceil(currentJobs.length / jobsPerPage);
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '<div class="pagination-controls">';
    
    // Bouton précédent
    if (currentPage > 1) {
        html += `<button class="btn btn-outline" onclick="goToPage(${currentPage - 1})">
            <i class="fas fa-chevron-left"></i> Précédent
        </button>`;
    }
    
    // Pages
    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage) {
            html += `<button class="btn btn-primary" disabled>${i}</button>`;
        } else {
            html += `<button class="btn btn-outline" onclick="goToPage(${i})">${i}</button>`;
        }
    }
    
    // Bouton suivant
    if (currentPage < totalPages) {
        html += `<button class="btn btn-outline" onclick="goToPage(${currentPage + 1})">
            Suivant <i class="fas fa-chevron-right"></i>
        </button>`;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    displayJobs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================
// CHARGER DEPUIS L'URL
// ============================================
function loadJobsFromURL() {
    const params = new URLSearchParams(window.location.search);
    
    if (params.get('q')) {
        document.getElementById('filterKeyword').value = params.get('q');
    }
    if (params.get('location')) {
        document.getElementById('filterLocation').value = params.get('location');
    }
    if (params.get('contract')) {
        document.getElementById('filterContract').value = params.get('contract');
    }
    if (params.get('secteur')) {
        document.getElementById('filterSector').value = params.get('secteur');
    }
    
    applyFilters();
}

// ============================================
// UTILITAIRES
// ============================================
function updateResultsCount() {
    const countElement = document.getElementById('resultsCount');
    if (countElement) {
        countElement.textContent = currentJobs.length;
    }
}

function isNewJob(date) {
    const jobDate = new Date(date);
    const now = new Date();
    const diffTime = Math.abs(now - jobDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 3;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

function formatSalary(salary) {
    return salary.toLocaleString('fr-FR');
}

function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('fr-FR', options);
}