// ============================================
// EWILO GRH - INTÉGRATION WHATSAPP
// ============================================
const WHATSAPP_CONFIG = {
  businessNumber: '24174034270',
  defaultMessage: 'Bonjour, je vous contacte depuis EwiloGRH',
  apiEndpoint: 'https://wa.me/'
};

document.addEventListener('DOMContentLoaded', function() {
  initWhatsAppButtons();
  initWhatsAppShare();
  initWhatsAppAlerts();
});

function initWhatsAppButtons() {
  const whatsappFloat = document.querySelector('.whatsapp-float');
  if (whatsappFloat && !whatsappFloat.getAttribute('href')) {
    whatsappFloat.addEventListener('click', function(e) {
      e.preventDefault();
      openWhatsApp(WHATSAPP_CONFIG.businessNumber, WHATSAPP_CONFIG.defaultMessage);
    });
  }

  document.querySelectorAll('.btn-whatsapp').forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      const jobId = this.getAttribute('data-job-id');
      const jobTitle = this.getAttribute('data-job-title');
      const message = `Bonjour, je suis intéressé(e) par l'offre "${jobTitle}" (Réf: ${jobId}) publiée sur EwiloGRH.`;
      openWhatsApp(WHATSAPP_CONFIG.businessNumber, message);
    });
  });
}

function initWhatsAppShare() {
  document.querySelectorAll('.share-whatsapp').forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();
      const url = window.location.href;
      const title = document.title;
      const text = `Découvrez cette offre d'emploi sur EwiloGRH : ${title} - ${url}`;
      const whatsappUrl = `${WHATSAPP_CONFIG.apiEndpoint}?text=${encodeURIComponent(text)}`;
      window.open(whatsappUrl, '_blank');
    });
  });
}

function initWhatsAppAlerts() {
  const alertForm = document.getElementById('whatsappAlertForm');
  if (alertForm) {
    alertForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const phoneNumber = alertForm.querySelector('input[type="tel"]').value;
      const keywords = alertForm.querySelector('input[type="text"]').value;
      const frequency = alertForm.querySelector('select').value;

      if (!validateWhatsAppNumber(phoneNumber)) {
        if (typeof showToast === 'function') {
          showToast('error', 'Numéro invalide', 'Format: +241 XX XX XX XX');
        } else {
          alert('Veuillez entrer un numéro WhatsApp valide');
        }
        return;
      }

      saveWhatsAppAlert(phoneNumber, keywords, frequency);
      if (typeof showToast === 'function') {
        showToast('success', 'Alerte créée', `Vous recevrez les offres "${keywords}" ${frequency === 'immediate' ? 'immédiatement' : frequency === 'daily' ? 'quotidiennement' : 'hebdomadairement'}.`);
      }
      alertForm.reset();
    });
  }
}

function openWhatsApp(phoneNumber, message) {
  const num = phoneNumber || WHATSAPP_CONFIG.businessNumber;
  const url = `${WHATSAPP_CONFIG.apiEndpoint}${num}${message ? '?text=' + encodeURIComponent(message) : ''}`;
  window.open(url, '_blank');
}

function validateWhatsAppNumber(phoneNumber) {
  const regex = /^(\+241|0)[0-9]{8,9}$/;
  return regex.test(phoneNumber.replace(/\s/g, ''));
}

function saveWhatsAppAlert(phoneNumber, keywords, frequency) {
  const alerts = JSON.parse(localStorage.getItem('whatsappAlerts') || '[]');
  alerts.push({
    id: Date.now(),
    phoneNumber, keywords, frequency,
    createdAt: new Date().toISOString(),
    active: true
  });
  localStorage.setItem('whatsappAlerts', JSON.stringify(alerts));
}

function sendWhatsAppNotification(phoneNumber, message) {
  console.log('Envoi WhatsApp à:', phoneNumber, 'Message:', message);
  return { success: true, messageId: 'msg_' + Date.now(), timestamp: new Date().toISOString() };
}

function shareJobOnWhatsApp(jobId, jobTitle, jobUrl) {
  const text = `🔍 Nouvelle offre d'emploi sur EwiloGRH\n📌 ${jobTitle}\n🔗 ${jobUrl}\nPostulez maintenant !`;
  const url = `${WHATSAPP_CONFIG.apiEndpoint}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

function sendApplicationReminder(candidatePhone, jobTitle, companyName) {
  const message = `Bonjour,\n\nNous vous rappelons que vous avez postulé pour le poste de "${jobTitle}" chez ${companyName}.\n\nCordialement,\nL'équipe EwiloGRH`;
  sendWhatsAppNotification(candidatePhone, message);
}

function sendInterviewInvitation(candidatePhone, jobTitle, companyName, date, time, location) {
  const message = `Bonjour,\n\nVous êtes convoqué(e) pour un entretien pour le poste de "${jobTitle}" chez ${companyName}.\n📅 Date: ${date}\n🕐 Heure: ${time}\n📍 Lieu: ${location}\n\nMerci de confirmer votre présence.\n\nCordialement,\nL'équipe EwiloGRH`;
  sendWhatsAppNotification(candidatePhone, message);
}

window.openWhatsApp = openWhatsApp;
window.validateWhatsAppNumber = validateWhatsAppNumber;
window.shareJobOnWhatsApp = shareJobOnWhatsApp;
window.sendApplicationReminder = sendApplicationReminder;
window.sendInterviewInvitation = sendInterviewInvitation;
window.WHATSAPP_CONFIG = WHATSAPP_CONFIG;