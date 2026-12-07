#!/usr/bin/env node

/**
 * Script de validation de la configuration
 * Usage: node config-validator.js
 */

const fs = require('fs');
const path = require('path');

// Charger la configuration
let CONFIG;
try {
    const configModule = require('./config.js');
    CONFIG = configModule.CONFIG || configModule;
} catch (error) {
    console.error('❌ Erreur lors du chargement de config.js:', error.message);
    process.exit(1);
}

// Charger le fichier .env s'il existe
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    console.log('✅ Fichier .env trouvé');
} else {
    console.warn('⚠️  Fichier .env non trouvé (copiez .env.example en .env)');
}

// Liste des vérifications
const verifications = {
    critiques: [],
    importantes: [],
    recommandees: []
};

// ============================================
// VÉRIFICATIONS CRITIQUES
// ============================================

// Email principal
if (CONFIG.contacts.email.principal === "contact@emploigabon.ga") {
    verifications.critiques.push("Email principal non personnalisé");
}

// Numéro WhatsApp
if (CONFIG.contacts.whatsapp.numero === "241077000000") {
    verifications.critiques.push("Numéro WhatsApp non personnalisé");
}

// Secret JWT
if (!CONFIG.securite.jwt.secret || CONFIG.securite.jwt.secret.length < 32) {
    verifications.critiques.push("Secret JWT manquant ou trop court (min 32 caractères)");
}

// URL du site
if (CONFIG.site.url === "https://emploigabon.ga") {
    verifications.critiques.push("URL du site non personnalisée");
}

// ============================================
// VÉRIFICATIONS IMPORTANTES
// ============================================

// Réseaux sociaux
const reseauxVides = [];
if (CONFIG.contacts.reseauxSociaux.facebook.includes('EmploiGabon') && 
    !CONFIG.contacts.reseauxSociaux.facebook.includes('emploigabon')) {
    reseauxVides.push('Facebook');
}
if (reseauxVides.length > 0) {
    verifications.importantes.push(`Réseaux sociaux non configurés: ${reseauxVides.join(', ')}`);
}

// Paiements
if (!CONFIG.paiements.airtelMoney.merchantId) {
    verifications.importantes.push("Airtel Money: merchantId non configuré");
}
if (!CONFIG.paiements.moovMoney.merchantId) {
    verifications.importantes.push("Moov Money: merchantId non configuré");
}

// Email provider
if (!CONFIG.servicesExternes.email.apiKey) {
    verifications.importantes.push("Clé API email (SendGrid/Mailgun) non configurée");
}

// ============================================
// VÉRIFICATIONS RECOMMANDÉES
// ============================================

// Google Analytics
if (!CONFIG.site.seo.googleAnalyticsId) {
    verifications.recommandees.push("Google Analytics ID non configuré");
}

// Google Maps
if (!CONFIG.servicesExternes.googleMaps.apiKey) {
    verifications.recommandees.push("Google Maps API Key non configurée");
}

// CNPD
if (!CONFIG.securite.cnpd.declarationFaite) {
    verifications.recommandees.push("Déclaration CNPD non effectuée");
}

// Stockage
if (!CONFIG.servicesExternes.stockage.accessKey) {
    verifications.recommandees.push("Clés de stockage (AWS S3) non configurées");
}

// ============================================
// AFFICHAGE DES RÉSULTATS
// ============================================

console.log('\n========================================');
console.log('  VALIDATION DE LA CONFIGURATION');
console.log('========================================\n');

if (verifications.critiques.length > 0) {
    console.log('🔴 ERREURS CRITIQUES (bloquantes):');
    verifications.critiques.forEach((v, i) => {
        console.log(`  ${i + 1}. ${v}`);
    });
    console.log('');
}

if (verifications.importantes.length > 0) {
    console.log('🟠 PROBLÈMES IMPORTANTS:');
    verifications.importantes.forEach((v, i) => {
        console.log(`  ${i + 1}. ${v}`);
    });
    console.log('');
}

if (verifications.recommandees.length > 0) {
    console.log(' RECOMMANDATIONS:');
    verifications.recommandees.forEach((v, i) => {
        console.log(`  ${i + 1}. ${v}`);
    });
    console.log('');
}

// Résumé
const totalErreurs = verifications.critiques.length;
const totalWarnings = verifications.importantes.length + verifications.recommandees.length;

if (totalErreurs === 0) {
    console.log('✅ Configuration valide ! Prête pour le déploiement.');
    console.log(`   (${totalWarnings} recommandations à considérer)\n`);
    process.exit(0);
} else {
    console.log(` ${totalErreurs} erreur(s) critique(s) à corriger avant déploiement.`);
    console.log(`   ${totalWarnings} avertissement(s) à considérer.\n`);
    process.exit(1);
}