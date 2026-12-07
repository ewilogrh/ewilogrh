#!/usr/bin/env node
/**
 * Script de validation de la configuration EwiloGRH
 * Usage: node js/config-validator.js
 */
const fs = require('fs');
const path = require('path');

// Charger config.js
const configPath = path.join(__dirname, 'config.js');
const configContent = fs.readFileSync(configPath, 'utf8');
eval(configContent);
const CONFIG = global.CONFIG;

const verifications = { critiques: [], importantes: [], recommandees: [] };

// === CRITIQUES ===
if (CONFIG.contacts.email.principal !== "dengewilo@gmail.com") {
  verifications.critiques.push(`Email principal incorrect: ${CONFIG.contacts.email.principal}`);
}
if (CONFIG.contacts.whatsapp.numero !== "24174034270") {
  verifications.critiques.push(`WhatsApp incorrect: ${CONFIG.contacts.whatsapp.numero}`);
}
if (CONFIG.site.url !== "https://ewilogrh.rf.gd") {
  verifications.critiques.push(`URL site incorrecte: ${CONFIG.site.url}`);
}
if (CONFIG.entreprise.legal.dateCreation !== "2003-10-04") {
  verifications.critiques.push(`Date création incorrecte: ${CONFIG.entreprise.legal.dateCreation}`);
}

// === IMPORTANTES ===
if (CONFIG.contacts.reseauxSociaux.github !== "https://github.com/ewilogrh") {
  verifications.importantes.push(`GitHub incorrect: ${CONFIG.contacts.reseauxSociaux.github}`);
}
if (!CONFIG.paiements.airtelMoney.actif) {
  verifications.importantes.push("Airtel Money non activé");
}

// === RECOMMANDÉES ===
if (!CONFIG.site.seo.googleAnalyticsId) {
  verifications.recommandees.push("Google Analytics non configuré");
}
if (!CONFIG.securite.cnpd.declarationFaite) {
  verifications.recommandees.push("Déclaration CNPD à effectuer");
}
if (!CONFIG.entreprise.legal.rccm) {
  verifications.recommandees.push("RCCM non renseigné (à compléter après immatriculation)");
}

// === AFFICHAGE ===
console.log('\n========================================');
console.log('  VALIDATION CONFIGURATION EWILOGRH');
console.log('========================================\n');

const log = (emoji, arr, label) => {
  if (arr.length) {
    console.log(`${emoji} ${label}:`);
    arr.forEach((v, i) => console.log(`  ${i + 1}. ${v}`));
    console.log('');
  }
};
log('🔴', verifications.critiques, 'ERREURS CRITIQUES');
log('🟠', verifications.importantes, 'PROBLÈMES IMPORTANTS');
log('🟡', verifications.recommandees, 'RECOMMANDATIONS');

if (verifications.critiques.length === 0) {
  console.log('✅ Configuration valide !\n');
  process.exit(0);
} else {
  console.log(`❌ ${verifications.critiques.length} erreur(s) critique(s)\n`);
  process.exit(1);
}