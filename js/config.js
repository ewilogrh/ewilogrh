// ============================================
// EWILO - FICHIER DE CONFIGURATION
// 18/11/2026
// ============================================
const CONFIG = {
  entreprise: {
    nom: "Ewilo",
    nomCourt: "Ewilo",
    slogan: "Toutes les offres d'emploi du Gabon en un seul endroit",
    description: "La première plateforme d'emploi au Gabon qui agrège toutes les offres et outille candidats et recruteurs.",
    adresse: {
      rue: "Boulevard Triomphal",
      quartier: "Quartier Louis",
      ville: "Libreville",
      province: "Estuaire",
      pays: "Gabon",
      codePostal: "",
      coordonnees: { latitude: 0.3904, longitude: 9.4536 }
    },
    legal: {
      formeJuridique: "SUARL",
      capitalSocial: "1 000 000 FCFA",
      rccm: "",                    // ✅ Vide tant que non immatriculé
      nif: "",                     // ✅ Vide tant que non immatriculé
      numeroPatente: "",
      dateCreation: "2003-10-04"   // ✅ Fondé le 04 octobre 2003
    },
    horaires: {
      semaine: "Lundi - Vendredi: 8h - 17h",
      samedi: "Samedi: 9h - 13h",
      dimanche: "Dimanche: Fermé",
      fuseau: "Africa/Libreville"
    }
  },
  contacts: {
    email: {
      principal: "dengewilo@gmail.com",
      support: "dengewilo@gmail.com",
      commercial: "dengewilo@gmail.com",
      dpo: "dengewilo@gmail.com",
      noReply: "noreply@ewilogrh.rf.gd",
      facturation: "dengewilo@gmail.com"
    },
    telephone: {
      fixe: "+241 74 03 42 70",
      mobile: "+241 74 03 42 70",
      whatsapp: "+241 74 03 42 70",
      hotline: "+241 74 03 42 70",
      fax: ""
    },
    whatsapp: {
      numero: "24174034270",
      messageAccueil: "Bonjour ! Bienvenue sur Ewilo. Comment pouvons-nous vous aider ?",
      apiToken: "",
      businessId: ""
    },
    reseauxSociaux: {
      facebook: "https://facebook.com/ewilo_grh",
      linkedin: "https://linkedin.com/company/ewilo_grh",
      twitter: "https://x.com/ewilo_grh",
      instagram: "https://instagram.com/ewilo_grh",
      youtube: "https://youtube.com/@ewilo_grh",
      tiktok: "https://tiktok.com/@ewilo_grh",
      pinterest: "https://pinterest.com/ewilo_grh",
      github: "https://github.com/ewilogrh"   // ✅ corrigé
    }
  },
  site: {
    nom: "Ewilo",
    url: "https://ewilogrh.rf.gd",
    urlApi: "https://ewilogrh.rf.gd/api",
    urlAdmin: "https://ewilogrh.rf.gd/admin",
    urlCdn: "https://ewilogrh.rf.gd/cdn",
    version: "1.0.0",
    environnement: "production",
    seo: {
      titre: "Ewilo - Toutes les offres d'emploi du Gabon",
      description: "Trouvez votre emploi idéal au Gabon. Agrégateur national d'offres d'emploi avec outils pour candidats et recruteurs.",
      motsCles: "emploi Gabon, recrutement Libreville, offres emploi, CV, carrière, Gabon, Ewilo",
      auteur: "Ewilo",
      googleAnalyticsId: "",
      googleTagManagerId: "",
      facebookPixelId: ""
    }
  },
  paiements: {
    airtelMoney: { actif: true, merchantId: "", apiKey: "", apiSecret: "", webhookUrl: "", couleur: "#E60000" },
    moovMoney: { actif: true, merchantId: "", apiKey: "", apiSecret: "", webhookUrl: "", couleur: "#0066B3" },
    virement: {
      actif: true,
      banque: "BGFI Bank Gabon",
      titulaire: "Ewilo",
      iban: "", rib: "", swift: ""
    },
    agregateur: { actif: false, provider: "CinetPay", apiKey: "", siteId: "" }
  },
  tarifs: {
    candidat: {
      gratuit: { prix: 0, favoris: 50, candidatures: 20, alertes: 3 },
      premium: { prixMensuel: 9900, prixAnnuel: 99000, reductionAnnuelle: 17, favoris: -1, candidatures: -1, alertes: -1 }
    },
    agence: {
      basic: { prixMensuel: 99000, prixAnnuel: 990000, offres: 10, candidatures: 50, consultants: 3 },
      pro: { prixMensuel: 299000, prixAnnuel: 2990000, offres: -1, candidatures: -1, consultants: 10 },
      enterprise: { prix: "Sur devis", offres: -1, candidatures: -1, consultants: -1 }
    },
    services: {
      miseEnAvant: 50000, diffusionJobboards: 20000, parsingCV: 500,
      testEvaluation: 5000, cvBoost: 500, alerteSMS: 200, coaching: 15000
    }
  },
  securite: {
    jwt: { secret: "", expiration: "7d", refreshExpiration: "30d" },
    cors: { origins: ["https://ewilogrh.rf.gd", "https://www.ewilogrh.rf.gd", "http://localhost:8000"] },
    rateLimit: { windowMs: 15 * 60 * 1000, max: 100 },
    cnpd: {
      declarationFaite: false,
      numeroDeclaration: "",
      dpoNom: "",
      dpoEmail: "dengewilo@gmail.com"
    }
  },
  app: {
    langue: "fr",
    languesDisponibles: ["fr", "en"],
    devise: "FCFA",
    codeDevise: "XAF",
    pagination: { defaut: 20, max: 100 },
    upload: {
      tailleMaxCV: 5 * 1024 * 1024,
      tailleMaxPhoto: 2 * 1024 * 1024,
      tailleMaxLogo: 2 * 1024 * 1024,
      formatsAutorises: ["pdf", "doc", "docx", "jpg", "jpeg", "png"]
    },
    cache: { duree: 3600, offres: 1800, statistiques: 86400 }
  }
};

// ============================================
// VALIDATION (simplifiée — plus de faux positifs)
// ============================================
function validerConfiguration() {
  const erreurs = [];
  if (!CONFIG.contacts.email.principal) erreurs.push("❌ Email principal manquant");
  if (!CONFIG.contacts.whatsapp.numero) erreurs.push("❌ Numéro WhatsApp manquant");
  if (!CONFIG.site.url) erreurs.push("❌ URL du site manquante");

  if (CONFIG.securite.jwt.secret === "") {
    console.warn("⚠️ Secret JWT non configuré (normal en front)");
  }

  if (erreurs.length > 0) {
    console.error("Erreurs de configuration :", erreurs);
    return false;
  }
  console.log("✅ Configuration validée");
  return true;
}

function getConfig(path, defaultValue = null) {
  const keys = path.split('.');
  let value = CONFIG;
  for (const key of keys) {
    if (value[key] === undefined) return defaultValue;
    value = value[key];
  }
  return value;
}

function formatWhatsAppNumber(numero) {
  return numero.replace(/[\s\+\-]/g, '');
}

function generateWhatsAppLink(numero, message = "") {
  const num = formatWhatsAppNumber(numero);
  const msg = encodeURIComponent(message);
  return `https://wa.me/${num}?text=${msg}`;
}

function generateEmailLink(email, sujet = "", corps = "") {
  return `mailto:${email}?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(corps)}`;
}

if (typeof window !== 'undefined') {
  window.CONFIG = CONFIG;
  window.validerConfiguration = validerConfiguration;
  window.getConfig = getConfig;
  window.formatWhatsAppNumber = formatWhatsAppNumber;
  window.generateWhatsAppLink = generateWhatsAppLink;
  window.generateEmailLink = generateEmailLink;
  document.addEventListener('DOMContentLoaded', () => validerConfiguration());
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CONFIG, validerConfiguration, getConfig };
}

console.log('✅ Configuration Ewilo chargée - Version', CONFIG.site.version);