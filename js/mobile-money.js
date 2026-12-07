// ============================================
// EWILOGRH - INTÉGRATION MOBILE MONEY
// Airtel Money & Moov Money (Gabon)
// ============================================

const MOBILE_MONEY_CONFIG = {
    airtel: {
        nom: 'Airtel Money',
        couleur: '#E60000',
        prefixes: ['077', '078', '079'],
        icone: 'fa-mobile-alt',
        code: 'AIRTEL'
    },
    moov: {
        nom: 'Moov Money',
        couleur: '#0066B3',
        prefixes: ['066', '067', '068', '069'],
        icone: 'fa-mobile-alt',
        code: 'MOOV'
    }
};

// ============================================
// DÉTECTION OPÉRATEUR
// ============================================
function detectOperateur(phoneNumber) {
    const cleaned = phoneNumber.replace(/\s|\+|-/g, '');
    let number = cleaned;
    if (number.startsWith('241')) number = number.substring(3);
    if (number.startsWith('0')) number = number.substring(1);
    
    const prefix = number.substring(0, 3);
    
    if (MOBILE_MONEY_CONFIG.airtel.prefixes.includes(prefix)) {
        return 'airtel';
    }
    if (MOBILE_MONEY_CONFIG.moov.prefixes.includes(prefix)) {
        return 'moov';
    }
    return null;
}

function getOperateurInfo(phoneNumber) {
    const operateur = detectOperateur(phoneNumber);
    return operateur ? MOBILE_MONEY_CONFIG[operateur] : null;
}

// ============================================
// VALIDATION NUMÉRO
// ============================================
function validateMobileMoneyNumber(phoneNumber) {
    const cleaned = phoneNumber.replace(/\s|\+|-/g, '');
    
    // Format gabonais : +241 XX XX XX XX ou 0X XX XX XX
    if (!/^(\+?241|0)[0-9]{8}$/.test(cleaned)) {
        return { valid: false, error: 'Format invalide. Ex: +241 74 03 42 70' };
    }
    
    const operateur = detectOperateur(phoneNumber);
    if (!operateur) {
        return { valid: false, error: 'Opérateur non reconnu (Airtel ou Moov uniquement)' };
    }
    
    return { valid: true, operateur: operateur };
}

function formatMobileMoneyNumber(phoneNumber) {
    const cleaned = phoneNumber.replace(/\s|\+|-/g, '');
    let number = cleaned;
    if (number.startsWith('241')) number = number.substring(3);
    if (!number.startsWith('0')) number = '0' + number;
    
    return `+241 ${number.substring(1,3)} ${number.substring(3,5)} ${number.substring(5,7)} ${number.substring(7,9)}`;
}

// ============================================
// INITIALISATION PAIEMENT
// ============================================
function initMobileMoneyPayment() {
    const form = document.getElementById('mobileMoneyForm');
    if (!form) return;
    
    const phoneInput = form.querySelector('input[name="phone"]');
    if (phoneInput) {
        phoneInput.addEventListener('input', function() {
            const result = validateMobileMoneyNumber(this.value);
            const feedback = form.querySelector('.operateur-feedback');
            
            if (feedback) {
                if (this.value.length >= 8 && result.valid) {
                    const info = getOperateurInfo(this.value);
                    feedback.innerHTML = `<i class="fas ${info.icone}" style="color:${info.couleur}"></i> ${info.nom}`;
                    feedback.style.color = info.couleur;
                } else if (this.value.length >= 8) {
                    feedback.innerHTML = '<i class="fas fa-exclamation-circle"></i> Opérateur non reconnu';
                    feedback.style.color = 'var(--danger)';
                } else {
                    feedback.innerHTML = '';
                }
            }
        });
    }
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        processMobileMoneyPayment(form);
    });
}

// ============================================
// TRAITEMENT PAIEMENT
// ============================================
async function processMobileMoneyPayment(form) {
    const phone = form.querySelector('input[name="phone"]').value;
    const amount = parseFloat(form.querySelector('input[name="amount"]').value);
    const reference = form.querySelector('input[name="reference"]')?.value || 'TXN_' + Date.now();
    const description = form.querySelector('input[name="description"]')?.value || 'Paiement EwiloGRH';
    
    // Validation
    const validation = validateMobileMoneyNumber(phone);
    if (!validation.valid) {
        showToast('error', 'Numéro invalide', validation.error);
        return;
    }
    
    if (amount < 500) {
        showToast('error', 'Montant minimum', 'Le montant minimum est de 500 FCFA');
        return;
    }
    
    if (amount > 2000000) {
        showToast('error', 'Montant maximum', 'Le montant maximum est de 2 000 000 FCFA');
        return;
    }
    
    const operateur = validation.operateur;
    
    // Afficher la modal de confirmation
    showPaymentConfirmation({
        operateur: operateur,
        phone: formatMobileMoneyNumber(phone),
        amount: amount,
        reference: reference,
        description: description
    });
}

function showPaymentConfirmation(data) {
    const info = MOBILE_MONEY_CONFIG[data.operateur];
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay active';
    modal.id = 'paymentConfirmModal';
    modal.innerHTML = `
        <div class="modal" style="max-width: 500px;">
            <div class="modal-header">
                <h2><i class="fas fa-mobile-alt" style="color:${info.couleur}"></i> Confirmation de paiement</h2>
                <button class="modal-close" onclick="closePaymentModal()"><i class="fas fa-times"></i></button>
            </div>
            <div style="padding: 20px 0;">
                <div style="background: var(--light); padding: 20px; border-radius: var(--radius); margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span>Opérateur :</span>
                        <strong style="color:${info.couleur}">${info.nom}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span>Numéro :</span>
                        <strong>${data.phone}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span>Montant :</span>
                        <strong style="font-size: 1.3rem; color: var(--primary);">${data.amount.toLocaleString('fr-FR')} FCFA</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>Référence :</span>
                        <code style="font-size: 0.85rem;">${data.reference}</code>
                    </div>
                </div>
                
                <div style="background: #fff3cd; padding: 15px; border-radius: var(--radius); border-left: 4px solid #ffc107; margin-bottom: 20px;">
                    <strong><i class="fas fa-info-circle"></i> Instructions :</strong>
                    <ol style="margin: 10px 0 0 20px; font-size: 0.9rem;">
                        <li>Un message de confirmation va s'afficher sur votre téléphone</li>
                        <li>Saisissez votre code secret ${info.nom}</li>
                        <li>Confirmez le paiement</li>
                        <li>Vous recevrez un SMS de confirmation</li>
                    </ol>
                </div>
                
                <div style="display: flex; gap: 10px;">
                    <button class="btn btn-outline" style="flex: 1;" onclick="closePaymentModal()">Annuler</button>
                    <button class="btn btn-primary" style="flex: 2; background: ${info.couleur};" onclick="confirmPayment('${data.operateur}', '${data.phone}', ${data.amount}, '${data.reference}')">
                        <i class="fas fa-check"></i> Confirmer le paiement
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

function closePaymentModal() {
    const modal = document.getElementById('paymentConfirmModal');
    if (modal) modal.remove();
}

// ============================================
// CONFIRMATION PAIEMENT (simulation API)
// ============================================
async function confirmPayment(operateur, phone, amount, reference) {
    closePaymentModal();
    
    // Afficher loading
    showPaymentLoading('Traitement en cours...');
    
    // Simuler appel API (en production : appel à l'API Airtel/Moov)
    try {
        const result = await simulatePaymentAPI(operateur, phone, amount, reference);
        
        hidePaymentLoading();
        
        if (result.success) {
            showPaymentSuccess(result);
            saveTransaction(result);
        } else {
            showPaymentError(result.error);
        }
    } catch (error) {
        hidePaymentLoading();
        showPaymentError('Erreur de communication avec l\'opérateur');
    }
}

async function simulatePaymentAPI(operateur, phone, amount, reference) {
    // Simulation d'un appel API
    return new Promise((resolve) => {
        setTimeout(() => {
            // 90% de succès en simulation
            const success = Math.random() > 0.1;
            
            if (success) {
                resolve({
                    success: true,
                    transactionId: 'TXN_' + Date.now(),
                    reference: reference,
                    amount: amount,
                    operateur: operateur,
                    phone: phone,
                    date: new Date().toISOString(),
                    statut: 'completed',
                    messageId: 'MSG_' + Math.random().toString(36).substring(7)
                });
            } else {
                resolve({
                    success: false,
                    error: 'Paiement refusé par l\'opérateur. Vérifiez votre solde.',
                    code: 'INSUFFICIENT_FUNDS'
                });
            }
        }, 2500);
    });
}

// ============================================
// UI PAIEMENT
// ============================================
function showPaymentLoading(message) {
    const overlay = document.createElement('div');
    overlay.className = 'loading-overlay';
    overlay.id = 'paymentLoading';
    overlay.innerHTML = `
        <div class="loading-spinner"></div>
        <p>${message}</p>
        <p style="font-size: 0.85rem; color: var(--gray); margin-top: 10px;">
            <i class="fas fa-mobile-alt"></i> Consultez votre téléphone pour confirmer
        </p>
    `;
    document.body.appendChild(overlay);
}

function hidePaymentLoading() {
    const overlay = document.getElementById('paymentLoading');
    if (overlay) overlay.remove();
}

function showPaymentSuccess(transaction) {
    const info = MOBILE_MONEY_CONFIG[transaction.operateur];
    const modal = document.createElement('div');
    modal.className = 'modal-overlay active';
    modal.innerHTML = `
        <div class="modal" style="max-width: 500px; text-align: center;">
            <div style="padding: 30px 20px;">
                <div style="width: 80px; height: 80px; background: var(--secondary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto 20px;">
                    <i class="fas fa-check"></i>
                </div>
                <h2 style="color: var(--secondary); margin-bottom: 10px;">Paiement réussi !</h2>
                <p style="color: var(--gray); margin-bottom: 20px;">Votre transaction a été effectuée avec succès</p>
                
                <div style="background: var(--light); padding: 20px; border-radius: var(--radius); text-align: left; margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span>Montant :</span>
                        <strong>${transaction.amount.toLocaleString('fr-FR')} FCFA</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span>Opérateur :</span>
                        <strong style="color:${info.couleur}">${info.nom}</strong>
                    </div>
                    <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                        <span>Référence :</span>
                        <code>${transaction.reference}</code>
                    </div>
                    <div style="display: flex; justify-content: space-between;">
                        <span>ID transaction :</span>
                        <code>${transaction.transactionId}</code>
                    </div>
                </div>
                
                <p style="font-size: 0.85rem; color: var(--gray); margin-bottom: 20px;">
                    <i class="fas fa-sms"></i> Un SMS de confirmation a été envoyé à votre numéro
                </p>
                
                <button class="btn btn-primary" style="width: 100%;" onclick="closePaymentModal(); window.location.reload();">
                    <i class="fas fa-check"></i> Terminer
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

function showPaymentError(message) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay active';
    modal.innerHTML = `
        <div class="modal" style="max-width: 500px; text-align: center;">
            <div style="padding: 30px 20px;">
                <div style="width: 80px; height: 80px; background: var(--danger); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto 20px;">
                    <i class="fas fa-times"></i>
                </div>
                <h2 style="color: var(--danger); margin-bottom: 10px;">Paiement échoué</h2>
                <p style="color: var(--gray); margin-bottom: 20px;">${message}</p>
                <button class="btn btn-primary" style="width: 100%;" onclick="closePaymentModal()">
                    Réessayer
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
}

// ============================================
// SAUVEGARDE TRANSACTIONS
// ============================================
function saveTransaction(transaction) {
    const transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function getTransactions() {
    return JSON.parse(localStorage.getItem('transactions') || '[]');
}

function getTransactionsByStatut(statut) {
    return getTransactions().filter(t => t.statut === statut);
}

// ============================================
// FORMULAIRES DE PAIEMENT RAPIDE
// ============================================
function renderMobileMoneyForm(containerId, options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const { amount, reference, description } = options;
    
    container.innerHTML = `
        <form id="mobileMoneyForm" class="form-section">
            <h3 style="color: var(--primary); margin-bottom: 20px;">
                <i class="fas fa-mobile-alt"></i> Paiement Mobile Money
            </h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                <div style="padding: 15px; background: #fff5f5; border: 2px solid #E60000; border-radius: var(--radius); text-align: center; cursor: pointer;" onclick="selectOperateur('airtel')">
                    <i class="fas fa-mobile-alt" style="font-size: 2rem; color: #E60000;"></i>
                    <div style="font-weight: 600; margin-top: 5px;">Airtel Money</div>
                </div>
                <div style="padding: 15px; background: #f0f7ff; border: 2px solid #0066B3; border-radius: var(--radius); text-align: center; cursor: pointer;" onclick="selectOperateur('moov')">
                    <i class="fas fa-mobile-alt" style="font-size: 2rem; color: #0066B3;"></i>
                    <div style="font-weight: 600; margin-top: 5px;">Moov Money</div>
                </div>
            </div>
            
            <div class="form-group">
                <label>Numéro de téléphone <span class="required">*</span></label>
                <input type="tel" name="phone" class="form-control" placeholder="+241 74 03 42 70" required>
                <div class="operateur-feedback" style="margin-top: 5px; font-size: 0.85rem;"></div>
            </div>
            
            ${amount ? `<input type="hidden" name="amount" value="${amount}">` : `
            <div class="form-group">
                <label>Montant (FCFA) <span class="required">*</span></label>
                <input type="number" name="amount" class="form-control" placeholder="9900" min="500" max="2000000" required>
            </div>`}
            
            ${reference ? `<input type="hidden" name="reference" value="${reference}">` : ''}
            ${description ? `<input type="hidden" name="description" value="${description}">` : ''}
            
            <div style="background: #e3f2fd; padding: 15px; border-radius: var(--radius); margin-bottom: 20px; font-size: 0.9rem;">
                <i class="fas fa-shield-alt" style="color: var(--primary);"></i>
                <strong>Paiement sécurisé</strong> - Vos données sont protégées et cryptées
            </div>
            
            <button type="submit" class="btn btn-primary" style="width: 100%; padding: 15px;">
                <i class="fas fa-lock"></i> Payer maintenant
            </button>
        </form>
    `;
    
    initMobileMoneyPayment();
}

function selectOperateur(operateur) {
    const info = MOBILE_MONEY_CONFIG[operateur];
    const phoneInput = document.querySelector('#mobileMoneyForm input[name="phone"]');
    if (phoneInput) {
        phoneInput.placeholder = `Numéro ${info.nom} (ex: +241 ${info.prefixes[0]} XX XX XX)`;
        phoneInput.focus();
    }
}

// ============================================
// HISTORIQUE & REÇUS
// ============================================
function renderTransactionHistory(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    const transactions = getTransactions().sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (transactions.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--gray); padding: 30px;">Aucune transaction pour le moment</p>';
        return;
    }
    
    container.innerHTML = transactions.map(t => {
        const info = MOBILE_MONEY_CONFIG[t.operateur];
        const date = new Date(t.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        
        return `
            <div class="alert-card" style="border-left: 4px solid ${info.couleur};">
                <div class="alert-info">
                    <div class="alert-title">
                        <i class="fas ${info.icone}" style="color:${info.couleur}"></i>
                        ${info.nom} - ${t.amount.toLocaleString('fr-FR')} FCFA
                    </div>
                    <div class="alert-meta">
                        ${date} • Réf: ${t.reference}
                    </div>
                </div>
                <div class="alert-actions">
                    <span class="status-badge status-active">✓ Payé</span>
                    <button class="btn btn-icon btn-outline" onclick="downloadReceipt('${t.transactionId}')" title="Télécharger reçu">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function downloadReceipt(transactionId) {
    const transaction = getTransactions().find(t => t.transactionId === transactionId);
    if (!transaction) return;
    
    const info = MOBILE_MONEY_CONFIG[transaction.operateur];
    const date = new Date(transaction.date).toLocaleDateString('fr-FR');
    
    const receipt = `
========================================
      REÇU DE PAIEMENT EWILOGRH
========================================

Date : ${date}
Référence : ${transaction.reference}
ID Transaction : ${transaction.transactionId}

----------------------------------------
OPÉRATEUR : ${info.nom}
NUMÉRO : ${transaction.phone}
MONTANT : ${transaction.amount.toLocaleString('fr-FR')} FCFA
STATUT : ✓ PAYÉ
----------------------------------------

EwiloGRH SARL
Site : https://ewilogrh.rf.gd
Email : dengewilo@gmail.com
Tél : +241 74 03 42 70

Merci pour votre confiance !
========================================
    `;
    
    const blob = new Blob([receipt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `recu_ewilogrh_${transaction.reference}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    showToast('success', 'Reçu téléchargé', 'Votre reçu a été téléchargé');
}

// ============================================
// INITIALISATION AU CHARGEMENT
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Auto-init si formulaire présent
    if (document.getElementById('mobileMoneyForm')) {
        initMobileMoneyPayment();
    }
});

// ============================================
// EXPORTS GLOBAUX
// ============================================
window.detectOperateur = detectOperateur;
window.getOperateurInfo = getOperateurInfo;
window.validateMobileMoneyNumber = validateMobileMoneyNumber;
window.formatMobileMoneyNumber = formatMobileMoneyNumber;
window.initMobileMoneyPayment = initMobileMoneyPayment;
window.processMobileMoneyPayment = processMobileMoneyPayment;
window.showPaymentConfirmation = showPaymentConfirmation;
window.closePaymentModal = closePaymentModal;
window.confirmPayment = confirmPayment;
window.saveTransaction = saveTransaction;
window.getTransactions = getTransactions;
window.getTransactionsByStatut = getTransactionsByStatut;
window.renderMobileMoneyForm = renderMobileMoneyForm;
window.selectOperateur = selectOperateur;
window.renderTransactionHistory = renderTransactionHistory;
window.downloadReceipt = downloadReceipt;
window.MOBILE_MONEY_CONFIG = MOBILE_MONEY_CONFIG;

console.log('✅ Mobile Money.js chargé - Airtel Money & Moov Money (Gabon)');