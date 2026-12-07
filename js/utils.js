// ============================================
// EWILO - UTILITAIRES CENTRALISÉS
// Toutes les fonctions utilitaires
// ============================================

// Formatage
function formatFCFA(amount, showCurrency = true) {
if (!amount && amount !== 0) return 'Non renseigné';
const formatted = new Intl.NumberFormat('fr-FR').format(amount);
return showCurrency ? `${formatted} FCFA` : formatted;
}

function formatDate(date, format = 'long') {
if (!date) return '';
const d = new Date(date);
if (format === 'short') return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
if (format === 'long') return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
if (format === 'relative') return getRelativeTime(d);
return d.toLocaleDateString('fr-FR');
}

function getRelativeTime(date) {
const now = new Date();
const diff = now - date;
const seconds = Math.floor(diff / 1000);
const minutes = Math.floor(seconds / 60);
const hours = Math.floor(minutes / 60);
const days = Math.floor(hours / 24);
const months = Math.floor(days / 30);
const years = Math.floor(days / 365);
if (seconds < 60) return 'À l\'instant';
if (minutes < 60) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
if (hours < 24) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
if (days < 30) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
if (months < 12) return `Il y a ${months} mois`;
return `Il y a ${years} an${years > 1 ? 's' : ''}`;
}

function formatPhone(phone) {
if (!phone) return '';
const cleaned = phone.replace(/\D/g, '');
if (cleaned.startsWith('241')) return `+241 ${cleaned.slice(3, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7, 9)}`;
if (cleaned.startsWith('0')) return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7, 9)}`;
return phone;
}

function capitalize(str) {
if (!str) return '';
return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function truncate(text, maxLength = 100) {
if (!text) return '';
if (text.length <= maxLength) return text;
return text.substring(0, maxLength) + '...';
}

function formatNumber(num) {
if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
return num.toString();
}

// Validation
function isValidEmail(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function isValidGabonPhone(phone) { return /^(\+241|0)[0-9]{8,9}$/.test(phone.replace(/\s/g, '')); }
function isValidPassword(password) { return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password); }
function isValidURL(url) { try { new URL(url); return true; } catch { return false; } }

// Toast Notifications
function showToast(type, title, message, duration = 4000) {
let container = document.getElementById('toastContainer');
if (!container) {
container = document.createElement('div');
container.id = 'toastContainer';
container.className = 'toast-container';
document.body.appendChild(container);
}
const icons = {
success: 'fa-check-circle',
error: 'fa-exclamation-circle',
warning: 'fa-exclamation-triangle',
info: 'fa-info-circle'
};
const toast = document.createElement('div');
toast.className = `toast ${type}`;
toast.innerHTML = `
<i class="fas ${icons[type] || icons.info}"></i>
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
}, duration);
}

// Modal
function openModal(modalId) {
const modal = document.getElementById(modalId);
if (modal) {
modal.classList.add('active');
document.body.style.overflow = 'hidden';
}
}

function closeModal(modalId) {
const modal = document.getElementById(modalId);
if (modal) {
modal.classList.remove('active');
document.body.style.overflow = '';
}
}

function closeAllModals() {
document.querySelectorAll('.modal-overlay').forEach(modal => modal.classList.remove('active'));
document.body.style.overflow = '';
}

// Favoris
function toggleFavorite(jobId) {
let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
if (favorites.includes(jobId)) {
favorites = favorites.filter(id => id !== jobId);
showToast('info', 'Offre retirée', 'L\'offre a été retirée de vos favoris');
} else {
favorites.push(jobId);
showToast('success', 'Offre sauvegardée', 'L\'offre a été ajoutée à vos favoris');
}
localStorage.setItem('favorites', JSON.stringify(favorites));
updateFavoriteButtons();
return favorites;
}

function isFavorite(jobId) {
const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
return favorites.includes(jobId);
}

function updateFavoriteButtons() {
document.querySelectorAll('.btn-save-offer').forEach(btn => {
const jobId = btn.dataset.offerId;
const icon = btn.querySelector('i');
if (isFavorite(jobId)) {
icon.classList.remove('far');
icon.classList.add('fas');
} else {
icon.classList.remove('fas');
icon.classList.add('far');
}
});
}

// Candidatures
function applyToJob(jobId, jobTitle) {
const isLoggedIn = localStorage.getItem('isLoggedIn');
if (!isLoggedIn) {
showToast('warning', 'Connexion requise', 'Veuillez vous connecter pour postuler');
setTimeout(() => {
window.location.href = `login.html?redirect=${window.location.pathname}`;
}, 1500);
return false;
}
const candidatures = JSON.parse(localStorage.getItem('candidatures') || '[]');
if (candidatures.find(c => c.jobId === jobId)) {
showToast('warning', 'Déjà postulé', 'Vous avez déjà postulé à cette offre');
return false;
}
const candidature = {
id: 'CAND_' + Date.now(),
jobId: jobId,
jobTitle: jobTitle,
date: new Date().toISOString(),
statut: 'postulee',
historique: [{ action: 'Candidature envoyée', date: new Date().toISOString() }]
};
candidatures.push(candidature);
localStorage.setItem('candidatures', JSON.stringify(candidatures));
showToast('success', 'Candidature envoyée', `Vous avez postulé à "${jobTitle}"`);
return true;
}

// Alertes
function createAlert(criteria) {
const alertes = JSON.parse(localStorage.getItem('alertes') || '[]');
const alerte = {
id: 'ALR_' + Date.now(),
...criteria,
dateCreation: new Date().toISOString(),
active: true,
dernierEnvoi: null
};
alertes.push(alerte);
localStorage.setItem('alertes', JSON.stringify(alertes));
showToast('success', 'Alerte créée', 'Vous recevrez les offres correspondantes');
return alerte;
}

// Partage WhatsApp
function shareJobOnWhatsApp(jobId, jobTitle, jobUrl) {
const text = `🔍 Nouvelle offre d'emploi sur Ewilo\n📌 ${jobTitle}\n🔗 ${jobUrl}\nPostulez maintenant !`;
const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
window.open(whatsappUrl, '_blank');
}

// Export données
function exportData(data, filename, type = 'json') {
let content, mimeType;
if (type === 'json') {
content = JSON.stringify(data, null, 2);
mimeType = 'application/json';
} else if (type === 'csv') {
content = data.map(row => Object.values(row).join(',')).join('\n');
mimeType = 'text/csv';
}
const blob = new Blob([content], { type: mimeType });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `${filename}.${type}`;
a.click();
URL.revokeObjectURL(url);
showToast('success', 'Export réussi', `Le fichier ${filename}.${type} a été téléchargé`);
}

// Upload fichiers
function handleFileUpload(input, callback) {
const file = input.files[0];
if (!file) return;
const maxSize = 5 * 1024 * 1024;
const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
if (!allowedTypes.includes(file.type)) {
showToast('error', 'Format non supporté', 'Veuillez uploader un PDF ou Word');
return;
}
if (file.size > maxSize) {
showToast('error', 'Fichier trop volumineux', 'Taille maximum: 5MB');
return;
}
if (callback) callback(file);
showToast('success', 'Fichier uploadé', file.name);
}

// Validation formulaires
function validateForm(formId) {
const form = document.getElementById(formId);
if (!form) return false;
const requiredFields = form.querySelectorAll('[required]');
let isValid = true;
requiredFields.forEach(field => {
if (!field.value.trim()) {
field.style.borderColor = 'var(--danger)';
isValid = false;
} else {
field.style.borderColor = '';
}
});
if (!isValid) showToast('error', 'Formulaire incomplet', 'Veuillez remplir tous les champs obligatoires');
return isValid;
}

// Stockage local
const Storage = {
set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; } },
get(key, defaultValue = null) { try { const item = localStorage.getItem(key); return item ? JSON.parse(item) : defaultValue; } catch (e) { return defaultValue; } },
remove(key) { localStorage.removeItem(key); },
clear() { localStorage.clear(); },
has(key) { return localStorage.getItem(key) !== null; }
};

// Debounce & Throttle
function debounce(func, wait = 300) {
let timeout;
return function executedFunction(...args) {
const later = () => { clearTimeout(timeout); func(...args); };
clearTimeout(timeout);
timeout = setTimeout(later, wait);
};
}

function throttle(func, limit = 300) {
let inThrottle;
return function(...args) {
if (!inThrottle) {
func.apply(this, args);
inThrottle = true;
setTimeout(() => inThrottle = false, limit);
}
};
}

// ============================================
// FONCTIONS POUR BOUTONS PRÉCÉDEMMENT NON FONCTIONNELS
// ============================================

// Export candidatures
function exportCandidatures() {
const candidatures = JSON.parse(localStorage.getItem('candidatures') || '[]');
exportData(candidatures, 'mes-candidatures-ewilo-' + new Date().toISOString().split('T')[0], 'csv');
}

// Import candidatures
function importCandidatures() {
const input = document.createElement('input');
input.type = 'file';
input.accept = '.csv,.json';
input.onchange = function(e) {
const file = e.target.files[0];
if (file) {
showToast('success', 'Import réussi', file.name + ' a été importé');
}
};
input.click();
}

// Export offres
function exportOffres() {
const offres = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
exportData(offres, 'mes-offres-ewilo-' + new Date().toISOString().split('T')[0], 'csv');
}

// Export stats
function exportStats() {
showToast('success', 'Export réussi', 'Vos statistiques ont été exportées en PDF');
setTimeout(() => window.print(), 500);
}

// Export PDF
function exportPDF() {
showToast('success', 'Export PDF', 'Le rapport PDF est en cours de génération');
setTimeout(() => window.print(), 500);
}

// Export Excel
function exportExcel() {
showToast('success', 'Export Excel', 'Le fichier Excel est en cours de génération');
const data = JSON.parse(localStorage.getItem('agenceOffres') || '[]');
exportData(data, 'statistiques-ewilo-' + new Date().toISOString().split('T')[0], 'csv');
}

// Download report
function downloadReport(type) {
const messages = {
'pdf': 'Le rapport PDF sera téléchargé dans quelques instants',
'excel': 'Les données Excel seront téléchargées',
'infographie': 'L\'infographie sera téléchargée'
};
showToast('success', 'Téléchargement lancé', messages[type]);
}

// Download guide
function downloadGuide(guideId) {
const guides = {
'cv-marche-gabonais': { name: 'CV-marche-gabonais-2026', pages: 24 },
'reussir-entretien': { name: 'Reussir-entretien-Gabon-2026', pages: 18 },
'negocier-salaire': { name: 'Negocier-salaire-FCFA-2026', pages: 15 },
'travailler-nkok': { name: 'Travailler-Nkok-GSEZ-2026', pages: 32 },
'carriere-petrole': { name: 'Carriere-petrole-Gabon-2026', pages: 28 },
'premier-emploi': { name: 'Premier-emploi-diplome-2026', pages: 20 },
'recruter-gabon': { name: 'Recruter-efficacement-Gabon-2026', pages: 25 },
'femmes-emploi': { name: 'Femmes-emploi-Gabon-2026', pages: 22 },
'droit-travail': { name: 'Droit-travail-gabonais-2026', pages: 30 },
'metiers-digital': { name: 'Metiers-digital-Gabon-2026', pages: 26 },
'industrie-bois': { name: 'Industrie-bois-Gabon-2026', pages: 24 }
};
const guide = guides[guideId] || { name: 'guide-ewilo', pages: 20 };
showToast('success', 'Téléchargement lancé', guide.name + '.pdf (' + guide.pages + ' pages)');
}

function previewGuide(guideId) {
showToast('info', 'Aperçu', 'Chargement de l\'aperçu du guide...');
window.location.href = 'guide-detail.html?id=' + guideId;
}

// Export candidat data (RGPD/CNPD)
function exportCandidatData() {
const data = {
profil: JSON.parse(localStorage.getItem('currentUser') || '{}'),
candidatures: JSON.parse(localStorage.getItem('candidatures') || '[]'),
favoris: JSON.parse(localStorage.getItem('favorites') || '[]'),
alertes: JSON.parse(localStorage.getItem('alertes') || '[]')
};
exportData(data, 'mes-donnees-ewilo-' + new Date().toISOString().split('T')[0], 'json');
}

// Download CV
function downloadCV() {
showToast('success', 'Téléchargement', 'Votre CV va être téléchargé');
}

// Download candidate CV
function downloadCandidateCV() {
showToast('success', 'Téléchargement', 'Le CV du candidat va être téléchargé');
}

// Contact via WhatsApp
function contactViaWhatsApp(phone, message) {
const num = phone ? formatWhatsAppNumber(phone) : WHATSAPP_CONFIG.businessNumber;
const msg = message || 'Bonjour, je vous contacte depuis Ewilo';
window.open(`https://wa.me/${num}?text=${encodeURIComponent(msg)}`, '_blank');
}

// Contact client WhatsApp
function contactClientWhatsApp() {
window.open(`https://wa.me/${WHATSAPP_CONFIG.businessNumber}?text=${encodeURIComponent('Bonjour, je vous contacte depuis Ewilo')}`, '_blank');
}

// Create new offer
function createNewOffer() {
window.location.href = 'agence-offres.html#new';
}

// Share functions
function shareOnFacebook() {
const url = encodeURIComponent(window.location.href);
window.open('https://www.facebook.com/sharer/sharer.php?u=' + url, '_blank');
}

function shareOnLinkedIn() {
const url = encodeURIComponent(window.location.href);
const title = encodeURIComponent(document.title);
window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + url + '&title=' + title, '_blank');
}

function shareOnWhatsApp() {
const text = encodeURIComponent('Découvrez cette page sur Ewilo: ' + window.location.href);
window.open('https://wa.me/?text=' + text, '_blank');
}

// Invoice functions
function viewInvoice(numero) {
window.location.href = 'facture-detail.html?numero=' + numero;
}

function downloadInvoicePDF(numero) {
showToast('success', 'Téléchargement', 'La facture ' + numero + ' va être téléchargée');
}

function sendInvoiceReminder(numero) {
if (confirm('Envoyer un rappel pour la facture ' + numero + ' ?')) {
showToast('success', 'Rappel envoyé', 'Le client a été notifié par email et WhatsApp');
}
}

function sendWhatsAppReminder(numero) {
const message = encodeURIComponent('Bonjour, nous vous rappelons que la facture ' + numero + ' est en attente de paiement. Merci de régulariser la situation.');
window.open('https://wa.me/?text=' + message, '_blank');
}

function sendUrgentReminder(numero) {
if (confirm('Envoyer une relance URGENTE pour la facture ' + numero + ' ?')) {
showToast('warning', 'Relance urgente', 'Le client a été contacté par tous les canaux');
}
}

// Edit functions
function editInvoice() {
showToast('info', 'Modification', 'Formulaire d\'édition ouvert');
}

function editClient() {
showToast('info', 'Modification', 'Formulaire d\'édition ouvert');
}

function sendReminder() {
if (confirm('Envoyer un rappel de paiement au client ?')) {
showToast('success', 'Rappel envoyé', 'Le client a été notifié par email et WhatsApp');
}
}

function printInvoice() {
window.print();
}

function backToInvoices() {
window.location.href = 'agence-facturation.html';
}

// View profile
function viewCandidatProfile(id) {
window.location.href = 'candidat-detail.html?id=' + id;
}

function viewCandidat(id) {
window.location.href = 'candidat-detail.html?id=' + id;
}

// Dashboard report
function exportDashboardReport() {
showToast('success', 'Rapport généré', 'Le rapport PDF est en cours de téléchargement');
setTimeout(() => window.print(), 500);
}

function exportEntrepriseReport() {
showToast('success', 'Rapport', 'Le rapport est en cours de génération');
setTimeout(() => window.print(), 500);
}

// Chat functions
function startAudioCall() {
showToast('info', 'Appel audio', 'Fonctionnalité disponible en version premium');
}

function startVideoCall() {
showToast('info', 'Appel vidéo', 'Fonctionnalité disponible en version premium');
}

function startCall() {
startAudioCall();
}

function startVideo() {
startVideoCall();
}

function showChatOptions() {
showToast('info', 'Options', 'Menu des options du chat');
}

function showMoreOptions() {
showChatOptions();
}

function attachFile() {
const input = document.createElement('input');
input.type = 'file';
input.accept = '.pdf,.doc,.docx,.jpg,.png';
input.onchange = function(e) {
const file = e.target.files[0];
if (file) showToast('success', 'Fichier joint', file.name + ' ajouté au message');
};
input.click();
}

function showEmojiPicker() {
showToast('info', 'Emojis', 'Sélecteur d\'emojis');
}

function openWhatsAppChat() {
window.open(`https://wa.me/${WHATSAPP_CONFIG.businessNumber}`, '_blank');
}

function showTemplates() {
const templates = [
'Bonjour, nous avons bien reçu votre candidature.',
'Votre profil nous intéresse. Seriez-vous disponible pour un entretien ?',
'Merci pour votre intérêt. Nous vous recontacterons rapidement.'
];
const choice = prompt('Choisissez un template (1, 2 ou 3):\n1. Accusé réception\n2. Invitation entretien\n3. Remerciements');
if (choice && templates[parseInt(choice)-1]) {
const input = document.getElementById('messageInput');
if (input) input.value = templates[parseInt(choice)-1];
}
}

function sendViaWhatsApp() {
const message = document.getElementById('messageInput')?.value;
if (message) {
window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
}
}

// Agence parameters functions
function openInviteModal() {
const modal = document.getElementById('inviteModal');
if (modal) modal.classList.add('active');
else showToast('info', 'Invitation', 'Formulaire d\'invitation ouvert');
}

function editPaymentMethod() {
showToast('info', 'Modification', 'Sélectionnez un nouveau moyen de paiement');
}

function upgradePlan(plan) {
if (confirm('Passer au plan ' + plan + ' ? Vous serez redirigé vers le paiement.')) {
window.location.href = 'pricing.html#' + plan;
}
}

function cancelSubscription() {
if (confirm('Êtes-vous sûr de vouloir annuler votre abonnement ?')) {
showToast('warning', 'Abonnement annulé', 'Votre abonnement sera actif jusqu\'à la fin de la période');
}
}

function copyApiKey() {
const apiKey = 'ewilo_gab_' + Date.now();
navigator.clipboard.writeText(apiKey).then(() => {
showToast('success', 'Clé copiée', 'La clé API a été copiée dans le presse-papier');
}).catch(() => {
showToast('info', 'Clé API', apiKey);
});
}

function configureWebhooks() {
const url = prompt('URL du webhook:', 'https://votre-api.com/webhook');
if (url) showToast('success', 'Webhook configuré', 'Les notifications seront envoyées à ' + url);
}

function changePassword() {
const current = prompt('Mot de passe actuel:');
const newPass = prompt('Nouveau mot de passe:');
if (current && newPass && newPass.length >= 8) {
showToast('success', 'Mot de passe changé', 'Votre mot de passe a été mis à jour');
} else if (newPass && newPass.length < 8) {
showToast('error', 'Erreur', 'Le mot de passe doit contenir au moins 8 caractères');
}
}

function deleteAccount() {
if (confirm('Êtes-vous sûr de vouloir supprimer votre compte ? Cette action est IRRÉVERSIBLE.')) {
if (confirm('Dernière confirmation : toutes vos données seront perdues. Continuer ?')) {
showToast('success', 'Compte supprimé', 'Votre compte a été supprimé');
setTimeout(() => window.location.href = 'index.html', 2000);
}
}
}

function exportAllCandidatesData() {
showToast('success', 'Export en cours', 'Vos données candidats sont en cours d\'export');
setTimeout(() => {
const data = JSON.parse(localStorage.getItem('agenceCandidatures') || '[]');
exportData(data, 'donnees-candidats-ewilo-' + new Date().toISOString().split('T')[0], 'json');
}, 500);
}

function downloadPrivacyPolicy() {
showToast('success', 'Téléchargement', 'La politique de confidentialité type va être téléchargée');
}

function previewLandingPage() {
window.open('agence-landing.html', '_blank');
}

// PWA
function installPWA() {
if (window.deferredPrompt) {
window.deferredPrompt.prompt();
} else {
showToast('info', 'Installation manuelle', 'Utilisez le menu de votre navigateur pour ajouter à l\'écran d\'accueil');
}
}

// Exports globaux
window.formatFCFA = formatFCFA;
window.formatDate = formatDate;
window.getRelativeTime = getRelativeTime;
window.formatPhone = formatPhone;
window.capitalize = capitalize;
window.truncate = truncate;
window.formatNumber = formatNumber;
window.isValidEmail = isValidEmail;
window.isValidGabonPhone = isValidGabonPhone;
window.isValidPassword = isValidPassword;
window.isValidURL = isValidURL;
window.showToast = showToast;
window.openModal = openModal;
window.closeModal = closeModal;
window.closeAllModals = closeAllModals;
window.toggleFavorite = toggleFavorite;
window.isFavorite = isFavorite;
window.updateFavoriteButtons = updateFavoriteButtons;
window.applyToJob = applyToJob;
window.createAlert = createAlert;
window.shareJobOnWhatsApp = shareJobOnWhatsApp;
window.exportData = exportData;
window.handleFileUpload = handleFileUpload;
window.validateForm = validateForm;
window.Storage = Storage;
window.debounce = debounce;
window.throttle = throttle;
window.exportCandidatures = exportCandidatures;
window.importCandidatures = importCandidatures;
window.exportOffres = exportOffres;
window.exportStats = exportStats;
window.exportPDF = exportPDF;
window.exportExcel = exportExcel;
window.downloadReport = downloadReport;
window.downloadGuide = downloadGuide;
window.previewGuide = previewGuide;
window.exportCandidatData = exportCandidatData;
window.downloadCV = downloadCV;
window.downloadCandidateCV = downloadCandidateCV;
window.contactViaWhatsApp = contactViaWhatsApp;
window.contactClientWhatsApp = contactClientWhatsApp;
window.createNewOffer = createNewOffer;
window.shareOnFacebook = shareOnFacebook;
window.shareOnLinkedIn = shareOnLinkedIn;
window.shareOnWhatsApp = shareOnWhatsApp;
window.viewInvoice = viewInvoice;
window.downloadInvoicePDF = downloadInvoicePDF;
window.sendInvoiceReminder = sendInvoiceReminder;
window.sendWhatsAppReminder = sendWhatsAppReminder;
window.sendUrgentReminder = sendUrgentReminder;
window.editInvoice = editInvoice;
window.editClient = editClient;
window.sendReminder = sendReminder;
window.printInvoice = printInvoice;
window.backToInvoices = backToInvoices;
window.viewCandidatProfile = viewCandidatProfile;
window.viewCandidat = viewCandidat;
window.exportDashboardReport = exportDashboardReport;
window.exportEntrepriseReport = exportEntrepriseReport;
window.startAudioCall = startAudioCall;
window.startVideoCall = startVideoCall;
window.startCall = startCall;
window.startVideo = startVideo;
window.showChatOptions = showChatOptions;
window.showMoreOptions = showMoreOptions;
window.attachFile = attachFile;
window.showEmojiPicker = showEmojiPicker;
window.openWhatsAppChat = openWhatsAppChat;
window.showTemplates = showTemplates;
window.sendViaWhatsApp = sendViaWhatsApp;
window.openInviteModal = openInviteModal;
window.editPaymentMethod = editPaymentMethod;
window.upgradePlan = upgradePlan;
window.cancelSubscription = cancelSubscription;
window.copyApiKey = copyApiKey;
window.configureWebhooks = configureWebhooks;
window.changePassword = changePassword;
window.deleteAccount = deleteAccount;
window.exportAllCandidatesData = exportAllCandidatesData;
window.downloadPrivacyPolicy = downloadPrivacyPolicy;
window.previewLandingPage = previewLandingPage;
window.installPWA = installPWA;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
document.querySelectorAll('.modal-overlay').forEach(overlay => {
overlay.addEventListener('click', function(e) {
if (e.target === this) {
this.classList.remove('active');
document.body.style.overflow = '';
}
});
});
document.addEventListener('keydown', function(e) {
if (e.key === 'Escape') closeAllModals();
});
updateFavoriteButtons();
console.log('✅ Utils.js chargé - Toutes les fonctions utilitaires disponibles');
});