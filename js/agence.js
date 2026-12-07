// ============================================
// EMPLOI GABON - ESPACE AGENCE
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initAgenceDashboard();
    loadAgenceData();
});

function initAgenceDashboard() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userType = localStorage.getItem('userType');
    
    if (!isLoggedIn || userType !== 'agence') {
        window.location.href = 'login.html?redirect=' + window.location.pathname;
        return;
    }
}

function loadAgenceData() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user) return;
    
    const userNameElements = document.querySelectorAll('.user-name');
    userNameElements.forEach(el => {
        if (el) el.textContent = user.nom || 'Agence';
    });
}

// ============================================
// GESTION OFFRES
// ============================================
function createOffre(data) {
    const offres = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
    
    const offre = {
        id: 'OFF_' + Date.now(),
        reference: 'REC-2026-' + String(offres.length + 1).padStart(3, '0'),
        ...data,
        dateCreation: new Date().toISOString(),
        datePublication: new Date().toISOString(),
        statut: 'active',
        candidatures: [],
        vues: 0
    };
    
    offres.push(offre);
    localStorage.setItem('agenceOffres', JSON.stringify(offres));
    
    showToast('success', 'Offre publiée', 'Votre offre est maintenant en ligne');
    return offre;
}

function updateOffre(id, data) {
    const offres = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
    const index = offres.findIndex(o => o.id === id);
    
    if (index !== -1) {
        Object.assign(offres[index], data, { dateModification: new Date().toISOString() });
        localStorage.setItem('agenceOffres', JSON.stringify(offres));
        showToast('success', 'Offre mise à jour', 'Les modifications ont été enregistrées');
    }
}

function changeOffreStatut(id, statut) {
    const offres = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
    const index = offres.findIndex(o => o.id === id);
    
    if (index !== -1) {
        offres[index].statut = statut;
        localStorage.setItem('agenceOffres', JSON.stringify(offres));
        showToast('success', 'Statut modifié', 'L\'offre est maintenant ' + statut);
    }
}

function deleteOffre(id) {
    if (!confirm('Supprimer cette offre ?')) return;
    
    let offres = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
    offres = offres.filter(o => o.id !== id);
    localStorage.setItem('agenceOffres', JSON.stringify(offres));
    showToast('success', 'Offre supprimée', 'L\'offre a été supprimée');
}

function getOffresByStatut(statut) {
    const offres = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
    if (!statut) return offres;
    return offres.filter(o => o.statut === statut);
}

// ============================================
// GESTION CANDIDATURES AGENCE
// ============================================
function addCandidatureAgence(data) {
    const candidatures = JSON.parse(localStorage.getItem('agenceCandidatures') || '[]');
    
    const candidature = {
        id: 'CAG_' + Date.now(),
        ...data,
        dateReception: new Date().toISOString(),
        statut: 'nouvelle',
        historique: [{ action: 'Candidature reçue', date: new Date().toISOString() }],
        notes: [],
        entretiens: []
    };
    
    candidatures.push(candidature);
    localStorage.setItem('agenceCandidatures', JSON.stringify(candidatures));
    
    showToast('success', 'Candidature ajoutée', 'La candidature a été enregistrée');
    return candidature;
}

function updateCandidatureAgenceStatut(id, nouveauStatut, commentaire) {
    const candidatures = JSON.parse(localStorage.getItem('agenceCandidatures') || '[]');
    const index = candidatures.findIndex(c => c.id === id);
    
    if (index !== -1) {
        const ancienStatut = candidatures[index].statut;
        candidatures[index].statut = nouveauStatut;
        candidatures[index].historique.push({
            action: 'Statut: ' + ancienStatut + ' → ' + nouveauStatut,
            date: new Date().toISOString(),
            commentaire: commentaire
        });
        localStorage.setItem('agenceCandidatures', JSON.stringify(candidatures));
        showToast('success', 'Statut mis à jour', 'La candidature a été déplacée');
    }
}

function addNoteCandidature(id, note) {
    const candidatures = JSON.parse(localStorage.getItem('agenceCandidatures') || '[]');
    const index = candidatures.findIndex(c => c.id === id);
    
    if (index !== -1) {
        candidatures[index].notes.push({
            auteur: JSON.parse(localStorage.getItem('currentUser') || {}).nom,
            contenu: note,
            date: new Date().toISOString()
        });
        localStorage.setItem('agenceCandidatures', JSON.stringify(candidatures));
        showToast('success', 'Note ajoutée', 'La note a été enregistrée');
    }
}

function planifierEntretien(id, data) {
    const candidatures = JSON.parse(localStorage.getItem('agenceCandidatures') || '[]');
    const index = candidatures.findIndex(c => c.id === id);
    
    if (index !== -1) {
        candidatures[index].entretiens.push({
            ...data,
            id: 'ENT_' + Date.now(),
            dateCreation: new Date().toISOString()
        });
        localStorage.setItem('agenceCandidatures', JSON.stringify(candidatures));
        showToast('success', 'Entretien planifié', 'La convocation a été envoyée');
    }
}

// ============================================
// GESTION CLIENTS
// ============================================
function createClient(data) {
    const clients = JSON.parse(localStorage.getItem('agenceClients') || '[]');
    
    const client = {
        id: 'CLI_' + Date.now(),
        ...data,
        dateCreation: new Date().toISOString(),
        statut: 'actif',
        historique: []
    };
    
    clients.push(client);
    localStorage.setItem('agenceClients', JSON.stringify(clients));
    showToast('success', 'Client ajouté', 'Le client a été enregistré');
    return client;
}

// ============================================
// STATISTIQUES AGENCE
// ============================================
function getAgenceStats() {
    const offres = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
    const candidatures = JSON.parse(localStorage.getItem('agenceCandidatures') || '[]');
    
    return {
        totalOffres: offres.length,
        offresActives: offres.filter(o => o.statut === 'active').length,
        totalCandidatures: candidatures.length,
        nouvellesCandidatures: candidatures.filter(c => c.statut === 'nouvelle').length,
        entretiensSemaine: candidatures.filter(c => c.statut === 'entretien').length,
        placementsMois: candidatures.filter(c => c.statut === 'place').length,
        tauxConversion: candidatures.length > 0 ? 
            Math.round((candidatures.filter(c => c.statut === 'place').length / candidatures.length) * 100) : 0
    };
}

// ============================================
// EXPORT / IMPORT
// ============================================
function exportOffresCSV() {
    const offres = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
    
    let csv = 'Référence,Titre,Entreprise,Statut,Candidatures,Date Création\n';
    offres.forEach(o => {
        csv += `${o.reference},"${o.titre}","${o.entreprise}",${o.statut},${o.candidatures?.length || 0},${o.dateCreation}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'offres_' + Date.now() + '.csv';
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('success', 'Export CSV', 'Vos offres ont été exportées');
}

function importOffresCSV(file) {
    // Simulation import
    showToast('success', 'Import réussi', file.name + ' a été importé');
}

// ============================================
// FACTURATION
// ============================================
function createFacture(data) {
    const factures = JSON.parse(localStorage.getItem('agenceFactures') || '[]');
    
    const facture = {
        id: 'FAC_' + Date.now(),
        numero: 'FAC-2026-' + String(factures.length + 1).padStart(4, '0'),
        ...data,
        dateCreation: new Date().toISOString(),
        statut: 'en_attente'
    };
    
    factures.push(facture);
    localStorage.setItem('agenceFactures', JSON.stringify(factures));
    showToast('success', 'Facture créée', facture.numero);
    return facture;
}

// Exporter fonctions globales
window.createOffre = createOffre;
window.updateOffre = updateOffre;
window.changeOffreStatut = changeOffreStatut;
window.deleteOffre = deleteOffre;
window.getOffresByStatut = getOffresByStatut;
window.addCandidatureAgence = addCandidatureAgence;
window.updateCandidatureAgenceStatut = updateCandidatureAgenceStatut;
window.addNoteCandidature = addNoteCandidature;
window.planifierEntretien = planifierEntretien;
window.createClient = createClient;
window.getAgenceStats = getAgenceStats;
window.exportOffresCSV = exportOffresCSV;
window.importOffresCSV = importOffresCSV;
window.createFacture = createFacture;