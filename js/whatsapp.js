// ============================================
// EWILO - INTÉGRATION WHATSAPP
// Numéro réel : +241 74 03 42 70
// ============================================
const WHATSAPP_CONFIG = {
businessNumber: '24174034270',
defaultMessage: 'Bonjour, je vous contacte depuis Ewilo',
apiEndpoint: 'https://api.whatsapp.com/send'
};

document.addEventListener('DOMContentLoaded', function() {
initWhatsAppButtons();
initWhatsAppShare();
initWhatsAppFloat();
});

function initWhatsAppButtons() {
const whatsappFloat = document.querySelector('.whatsapp-float');
if (whatsappFloat && !whatsappFloat.hasAttribute('href')) {
whatsappFloat.addEventListener('click', function(e) {
e.preventDefault();
openWhatsApp(WHATSAPP_CONFIG.businessNumber, WHATSAPP_CONFIG.defaultMessage);
});
}
const whatsappButtons = document.querySelectorAll('.btn-whatsapp');
whatsappButtons.forEach(button => {
button.addEventListener('click', function(e) {
e.preventDefault();
const jobId = this.getAttribute('data-job-id');
const jobTitle = this.getAttribute('data-job-title');
const message = `Bonjour, je suis intéressé(e) par l'offre "${jobTitle}" (Réf: ${jobId}) publiée sur Ewilo. Pouvez-vous me donner plus d'informations ?`;
openWhatsApp(WHATSAPP_CONFIG.businessNumber, message);
});
});
}

function initWhatsAppShare() {
const shareButtons = document.querySelectorAll('.share-whatsapp');
shareButtons.forEach(button => {
button.addEventListener('click', function(e) {
e.preventDefault();
const url = window.location.href;
const title = document.title;
const text = `Découvrez cette offre d'emploi sur Ewilo : ${title} - ${url}`;
const whatsappUrl = `${WHATSAPP_CONFIG.apiEndpoint}?phone=&text=${encodeURIComponent(text)}`;
window.open(whatsappUrl, '_blank');
});
});
}

function initWhatsAppFloat() {
const whatsappFloats = document.querySelectorAll('.whatsapp-float');
whatsappFloats.forEach(float => {
if (!float.getAttribute('href') || float.getAttribute('href').includes('241XXXXXXXX')) {
float.setAttribute('href', `https://wa.me/${WHATSAPP_CONFIG.businessNumber}?text=${encodeURIComponent(WHATSAPP_CONFIG.defaultMessage)}`);
float.setAttribute('target', '_blank');
float.setAttribute('rel', 'noopener');
}
});
}

function openWhatsApp(phoneNumber, message) {
const url = `${WHATSAPP_CONFIG.apiEndpoint}?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
window.open(url, '_blank');
}

function validateWhatsAppNumber(phoneNumber) {
const regex = /^(\+241|0)[0-9]{8,9}$/;
return regex.test(phoneNumber.replace(/\s/g, ''));
}

function saveWhatsAppAlert(phoneNumber, keywords, frequency) {
const alerts = JSON.parse(localStorage.getItem('whatsappAlerts') || '[]');
const alert = {
id: Date.now(),
phoneNumber: phoneNumber,
keywords: keywords,
frequency: frequency,
createdAt: new Date().toISOString(),
active: true
};
alerts.push(alert);
localStorage.setItem('whatsappAlerts', JSON.stringify(alerts));
console.log('Alerte WhatsApp sauvegardée:', alert);
}

function sendWhatsAppNotification(phoneNumber, message) {
console.log('Envoi WhatsApp à:', phoneNumber);
console.log('Message:', message);
return {
success: true,
messageId: 'msg_' + Date.now(),
timestamp: new Date().toISOString()
};
}

function shareJobOnWhatsApp(jobId, jobTitle, jobUrl) {
const text = `🔍 Nouvelle offre d'emploi sur Ewilo\n📌 ${jobTitle}\n🔗 ${jobUrl}\nPostulez maintenant !`;
const url = `${WHATSAPP_CONFIG.apiEndpoint}?phone=&text=${encodeURIComponent(text)}`;
window.open(url, '_blank');
}

function sendApplicationReminder(candidatePhone, jobTitle, companyName) {
const message = `Bonjour,\n\nNous vous rappelons que vous avez postulé pour le poste de "${jobTitle}" chez ${companyName}.\n\nN'oubliez pas de vérifier le statut de votre candidature sur votre espace candidat.\n\nCordialement,\nL'équipe Ewilo`;
sendWhatsAppNotification(candidatePhone, message);
}

function sendInterviewInvitation(candidatePhone, jobTitle, companyName, date, time, location) {
const message = `Bonjour,\n\nVous êtes convoqué(e) pour un entretien pour le poste de "${jobTitle}" chez ${companyName}.\n\n📅 Date: ${date}\n🕐 Heure: ${time}\n📍 Lieu: ${location}\n\nMerci de confirmer votre présence.\n\nCordialement,\nL'équipe Ewilo`;
sendWhatsAppNotification(candidatePhone, message);
}

window.openWhatsApp = openWhatsApp;
window.validateWhatsAppNumber = validateWhatsAppNumber;
window.shareJobOnWhatsApp = shareJobOnWhatsApp;
window.sendApplicationReminder = sendApplicationReminder;
window.sendInterviewInvitation = sendInterviewInvitation;
window.WHATSAPP_CONFIG = WHATSAPP_CONFIG;