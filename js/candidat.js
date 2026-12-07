// ============================================
// EWILOGRH - ESPACE CANDIDAT
// Gestion complète du profil, candidatures, favoris, alertes
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    initCandidatDashboard();
    loadCandidatData();
    initProfileCompletion();
});

// ============================================
// INITIALISATION DASHBOARD CANDIDAT
// ============================================
function initCandidatDashboard() {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userType = localStorage.getItem('userType');
    if (!isLoggedIn || userType !== 'candidat') {
        const protectedPages = ['candidat-dashboard', 'candidat-profil', 'candidat-candidatures',
                                'candidat-favoris', 'candidat-alertes', 'candidat-messagerie',
                                'candidat-statistiques', 'candidat-parametres', 'candidat-cv'];
        const current = window.location.pathname.split('/').pop().replace('.html','');
        if (protectedPages.includes(current)) {
            window.location.href = 'login.html?redirect=' + window.location.pathname;
        }
        return;
    }
}

// ============================================
// CHARGEMENT DONNÉES CANDIDAT
// ============================================
function loadCandidatData() {
    const user = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (!user) return;
    
    document.querySelectorAll('.user-name, #userName, #sidebarUserName').forEach(el => {
        if (el) el.textContent = (user.prenom || '') + ' ' + (user.nom || '');
    });
    
    // Charger stats
    updateCandidatStats(user);
}

function updateCandidatStats(user) {
    const candidatures = JSON.parse(localStorage.getItem('candidatures') || '[]');
    const favoris = JSON.parse(localStorage.getItem('favorites') || '[]');
    const alertes = JSON.parse(localStorage.getItem('alertes') || '[]');
    
    const stats = {
        candidatures: candidatures.length,
        favoris: favoris.length,
        alertes: alertes.length,
        vuesProfil: user.stats?.vues_profil || 0
    };
    
    // Mettre à jour les compteurs dans le DOM
    Object.keys(stats).forEach(key => {
        const el = document.querySelector(`[data-stat="${key}"]`);
        if (el) el.textContent = stats[key];
    });
}

// ============================================
// GESTION PROFIL CANDIDAT
// ============================================
function saveProfile(data) {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const updated = { ...user, ...data, dateModification: new Date().toISOString() };
    localStorage.setItem('currentUser', JSON.stringify(updated));
    showToast('success', 'Profil mis à jour', 'Vos informations ont été enregistrées');
    return updated;
}

function updateProfileField(field, value) {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    user[field] = value;
    localStorage.setItem('currentUser', JSON.stringify(user));
}

// ============================================
// GESTION CV
// ============================================
function uploadCV(file) {
    return new Promise((resolve, reject) => {
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            showToast('error', 'Fichier trop volumineux', 'Maximum 5 Mo');
            return reject(new Error('File too large'));
        }
        
        const allowedTypes = ['application/pdf', 'application/msword',
                             'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedTypes.includes(file.type)) {
            showToast('error', 'Format non supporté', 'PDF ou Word uniquement');
            return reject(new Error('Invalid format'));
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const cvData = {
                id: 'CV_' + Date.now(),
                nom: file.name,
                taille: file.size,
                type: file.type,
                url: e.target.result,
                dateUpload: new Date().toISOString()
            };
            
            const cvs = JSON.parse(localStorage.getItem('candidatCVs') || '[]');
            cvs.push(cvData);
            localStorage.setItem('candidatCVs', JSON.stringify(cvs));
            
            showToast('success', 'CV uploadé', file.name);
            resolve(cvData);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function getCVs() {
    return JSON.parse(localStorage.getItem('candidatCVs') || '[]');
}

function deleteCV(id) {
    let cvs = JSON.parse(localStorage.getItem('candidatCVs') || '[]');
    cvs = cvs.filter(cv => cv.id !== id);
    localStorage.setItem('candidatCVs', JSON.stringify(cvs));
    showToast('success', 'CV supprimé', 'Le CV a été retiré');
}

// ============================================
// GESTION EXPERIENCES & FORMATIONS
// ============================================
function addExperience(data) {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    user.experiences = user.experiences || [];
    const exp = { id: 'EXP_' + Date.now(), ...data };
    user.experiences.push(exp);
    localStorage.setItem('currentUser', JSON.stringify(user));
    showToast('success', 'Expérience ajoutée', 'Nouvelle expérience enregistrée');
    return exp;
}

function addFormation(data) {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    user.formations = user.formations || [];
    const form = { id: 'FOR_' + Date.now(), ...data };
    user.formations.push(form);
    localStorage.setItem('currentUser', JSON.stringify(user));
    showToast('success', 'Formation ajoutée', 'Nouvelle formation enregistrée');
    return form;
}

function addCompetence(competence) {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    user.competences = user.competences || [];
    if (!user.competences.includes(competence)) {
        user.competences.push(competence);
        localStorage.setItem('currentUser', JSON.stringify(user));
    }
}

function removeCompetence(competence) {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    user.competences = (user.competences || []).filter(c => c !== competence);
    localStorage.setItem('currentUser', JSON.stringify(user));
}

// ============================================
// GESTION CANDIDATURES
// ============================================
function getCandidatures() {
    return JSON.parse(localStorage.getItem('candidatures') || '[]');
}

function addCandidature(data) {
    const candidatures = getCandidatures();
    const candidature = {
        id: 'CAND_' + Date.now(),
        ...data,
        dateCandidature: new Date().toISOString(),
        statut: 'postulee',
        historique: [{
            action: 'Candidature envoyée',
            date: new Date().toISOString(),
            statut: 'postulee'
        }]
    };
    candidatures.push(candidature);
    localStorage.setItem('candidatures', JSON.stringify(candidatures));
    showToast('success', 'Candidature envoyée', 'Bonne chance pour votre candidature !');
    return candidature;
}

function updateCandidatureStatut(id, nouveauStatut, commentaire = '') {
    const candidatures = getCandidatures();
    const index = candidatures.findIndex(c => c.id === id);
    if (index !== -1) {
        const ancienStatut = candidatures[index].statut;
        candidatures[index].statut = nouveauStatut;
        candidatures[index].historique.push({
            action: `Statut: ${ancienStatut} → ${nouveauStatut}`,
            date: new Date().toISOString(),
            commentaire: commentaire,
            statut: nouveauStatut
        });
        localStorage.setItem('candidatures', JSON.stringify(candidatures));
        showToast('success', 'Statut mis à jour', 'La candidature a été mise à jour');
    }
}

function deleteCandidature(id) {
    let candidatures = getCandidatures();
    candidatures = candidatures.filter(c => c.id !== id);
    localStorage.setItem('candidatures', JSON.stringify(candidatures));
    showToast('success', 'Candidature supprimée');
}

function getCandidaturesByStatut(statut) {
    return getCandidatures().filter(c => c.statut === statut);
}

// ============================================
// GESTION FAVORIS (DOSSIERS)
// ============================================
function getFolders() {
    return JSON.parse(localStorage.getItem('candidatFolders') || '[]');
}

function createFolder(name) {
    const folders = getFolders();
    const folder = {
        id: 'FOL_' + Date.now(),
        nom: name,
        dateCreation: new Date().toISOString(),
        offres: []
    };
    folders.push(folder);
    localStorage.setItem('candidatFolders', JSON.stringify(folders));
    showToast('success', 'Dossier créé', `Le dossier "${name}" a été créé`);
    return folder;
}

function deleteFolder(id) {
    let folders = getFolders();
    folders = folders.filter(f => f.id !== id);
    localStorage.setItem('candidatFolders', JSON.stringify(folders));
}

function moveOfferToFolder(offerId, folderId) {
    const folders = getFolders();
    // Retirer de tous les dossiers
    folders.forEach(f => {
        f.offres = f.offres.filter(id => id !== offerId);
    });
    // Ajouter au dossier cible
    if (folderId) {
        const folder = folders.find(f => f.id === folderId);
        if (folder && !folder.offres.includes(offerId)) {
            folder.offres.push(offerId);
        }
    }
    localStorage.setItem('candidatFolders', JSON.stringify(folders));
}

function addNoteToFavoris(offerId, note) {
    const notes = JSON.parse(localStorage.getItem('favorisNotes') || '{}');
    notes[offerId] = { texte: note, date: new Date().toISOString() };
    localStorage.setItem('favorisNotes', JSON.stringify(notes));
}

// ============================================
// GESTION ALERTES EMPLOI
// ============================================
function getAlertes() {
    return JSON.parse(localStorage.getItem('alertes') || '[]');
}

function createAlerte(data) {
    const alertes = getAlertes();
    const alerte = {
        id: 'ALR_' + Date.now(),
        ...data,
        dateCreation: new Date().toISOString(),
        active: true,
        dernierEnvoi: null,
        nbOffresRecues: 0
    };
    alertes.push(alerte);
    localStorage.setItem('alertes', JSON.stringify(alertes));
    showToast('success', 'Alerte créée', 'Vous recevrez les offres correspondantes');
    return alerte;
}

function toggleAlerte(id) {
    const alertes = getAlertes();
    const index = alertes.findIndex(a => a.id === id);
    if (index !== -1) {
        alertes[index].active = !alertes[index].active;
        localStorage.setItem('alertes', JSON.stringify(alertes));
    }
}

function deleteAlerte(id) {
    let alertes = getAlertes();
    alertes = alertes.filter(a => a.id !== id);
    localStorage.setItem('alertes', JSON.stringify(alertes));
    showToast('success', 'Alerte supprimée');
}

// ============================================
// STATISTIQUES CANDIDAT
// ============================================
function getCandidatStats() {
    const candidatures = getCandidatures();
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    
    return {
        totalCandidatures: candidatures.length,
        parStatut: {
            postulee: candidatures.filter(c => c.statut === 'postulee').length,
            etude: candidatures.filter(c => c.statut === 'etude').length,
            entretien: candidatures.filter(c => c.statut === 'entretien').length,
            accepte: candidatures.filter(c => c.statut === 'acceptee').length,
            refuse: candidatures.filter(c => c.statut === 'refusee').length
        },
        tauxReponse: candidatures.length > 0 ? 
            Math.round((candidatures.filter(c => c.statut !== 'postulee').length / candidatures.length) * 100) : 0,
        totalFavoris: JSON.parse(localStorage.getItem('favorites') || '[]').length,
        totalAlertes: getAlertes().length,
        vuesProfil: user.stats?.vues_profil || 0
    };
}

// ============================================
// COMPLETION PROFIL
// ============================================
function initProfileCompletion() {
    const bar = document.getElementById('completionBar');
    const percent = document.getElementById('completionPercent');
    if (!bar || !percent) return;
    
    const completion = calculateProfileCompletion();
    bar.style.width = completion + '%';
    percent.textContent = completion + '%';
}

function calculateProfileCompletion() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    let score = 0;
    const total = 100;
    
    const checks = [
        { field: 'prenom', weight: 10 },
        { field: 'nom', weight: 10 },
        { field: 'email', weight: 10 },
        { field: 'telephone', weight: 10 },
        { field: 'ville', weight: 10 },
        { field: 'photo', weight: 10 },
        { field: 'experiences', weight: 15, isArray: true },
        { field: 'formations', weight: 10, isArray: true },
        { field: 'competences', weight: 10, isArray: true },
        { field: 'cv', weight: 5, isObject: true }
    ];
    
    checks.forEach(check => {
        const value = user[check.field];
        if (check.isArray && Array.isArray(value) && value.length > 0) score += check.weight;
        else if (check.isObject && value && typeof value === 'object') score += check.weight;
        else if (!check.isArray && !check.isObject && value) score += check.weight;
    });
    
    return Math.min(score, total);
}

// ============================================
// EXPORT / IMPORT DONNÉES (CNPD)
// ============================================
function exportCandidatData() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const candidatures = getCandidatures();
    const favoris = JSON.parse(localStorage.getItem('favorites') || '[]');
    const alertes = getAlertes();
    const cvs = getCVs();
    
    const data = {
        exportDate: new Date().toISOString(),
        plateforme: 'EwiloGRH',
        profil: user,
        candidatures: candidatures,
        favoris: favoris,
        alertes: alertes,
        cvs: cvs
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ewilogrh_mes_donnees_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('success', 'Export réussi', 'Vos données ont été téléchargées');
}

function deleteAccount() {
    if (!confirm('⚠️ Êtes-vous sûr de vouloir supprimer définitivement votre compte ?\n\nCette action est IRRÉVERSIBLE et supprimera toutes vos données (conformément à la CNPD).')) {
        return;
    }
    if (!confirm('Dernière confirmation : toutes vos données seront perdues. Continuer ?')) {
        return;
    }
    
    // Supprimer toutes les données locales
    const keys = ['currentUser', 'isLoggedIn', 'userType', 'candidatures', 
                  'favorites', 'alertes', 'candidatCVs', 'candidatFolders', 'favorisNotes'];
    keys.forEach(key => localStorage.removeItem(key));
    
    showToast('success', 'Compte supprimé', 'Vos données ont été effacées');
    setTimeout(() => { window.location.href = 'index.html'; }, 2000);
}

// ============================================
// MESSAGERIE CANDIDAT
// ============================================
function getMessages() {
    return JSON.parse(localStorage.getItem('candidatMessages') || '[]');
}

function sendMessage(recipientId, content, type = 'text') {
    const messages = getMessages();
    const message = {
        id: 'MSG_' + Date.now(),
        from: JSON.parse(localStorage.getItem('currentUser') || '{}').id,
        to: recipientId,
        content: content,
        type: type,
        date: new Date().toISOString(),
        read: false
    };
    messages.push(message);
    localStorage.setItem('candidatMessages', JSON.stringify(messages));
    return message;
}

function markAsRead(messageId) {
    const messages = getMessages();
    const msg = messages.find(m => m.id === messageId);
    if (msg) {
        msg.read = true;
        localStorage.setItem('candidatMessages', JSON.stringify(messages));
    }
}

function getUnreadCount() {
    return getMessages().filter(m => !m.read && m.to === (JSON.parse(localStorage.getItem('currentUser') || '{}').id)).length;
}

// ============================================
// PRÉFÉRENCES EMPLOI
// ============================================
function savePreferences(preferences) {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    user.preferences = { ...user.preferences, ...preferences };
    localStorage.setItem('currentUser', JSON.stringify(user));
    showToast('success', 'Préférences enregistrées', 'Vos préférences ont été mises à jour');
}

function getPreferences() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    return user.preferences || {};
}

// ============================================
// NOTIFICATIONS
// ============================================
function getCandidatNotifications() {
    return JSON.parse(localStorage.getItem('candidatNotifications') || '[]');
}

function addNotification(data) {
    const notifs = getCandidatNotifications();
    const notif = {
        id: 'NOT_' + Date.now(),
        ...data,
        date: new Date().toISOString(),
        read: false
    };
    notifs.unshift(notif);
    localStorage.setItem('candidatNotifications', JSON.stringify(notifs.slice(0, 50))); // Max 50
    return notif;
}

function markNotificationRead(id) {
    const notifs = getCandidatNotifications();
    const n = notifs.find(x => x.id === id);
    if (n) {
        n.read = true;
        localStorage.setItem('candidatNotifications', JSON.stringify(notifs));
    }
}

// ============================================
// EXPORTS GLOBAUX
// ============================================
window.saveProfile = saveProfile;
window.updateProfileField = updateProfileField;
window.uploadCV = uploadCV;
window.getCVs = getCVs;
window.deleteCV = deleteCV;
window.addExperience = addExperience;
window.addFormation = addFormation;
window.addCompetence = addCompetence;
window.removeCompetence = removeCompetence;
window.getCandidatures = getCandidatures;
window.addCandidature = addCandidature;
window.updateCandidatureStatut = updateCandidatureStatut;
window.deleteCandidature = deleteCandidature;
window.getCandidaturesByStatut = getCandidaturesByStatut;
window.getFolders = getFolders;
window.createFolder = createFolder;
window.deleteFolder = deleteFolder;
window.moveOfferToFolder = moveOfferToFolder;
window.addNoteToFavoris = addNoteToFavoris;
window.getAlertes = getAlertes;
window.createAlerte = createAlerte;
window.toggleAlerte = toggleAlerte;
window.deleteAlerte = deleteAlerte;
window.getCandidatStats = getCandidatStats;
window.calculateProfileCompletion = calculateProfileCompletion;
window.exportCandidatData = exportCandidatData;
window.deleteAccount = deleteAccount;
window.getMessages = getMessages;
window.sendMessage = sendMessage;
window.markAsRead = markAsRead;
window.getUnreadCount = getUnreadCount;
window.savePreferences = savePreferences;
window.getPreferences = getPreferences;
window.getCandidatNotifications = getCandidatNotifications;
window.addNotification = addNotification;
window.markNotificationRead = markNotificationRead;

console.log('✅ Candidat.js chargé - Espace candidat EwiloGRH');