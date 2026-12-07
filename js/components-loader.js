/**
 * EWILO GRH - CHARGEUR DE COMPOSANTS
 * Charge header, footer, cookie-banner depuis /components/
 * Usage : ajouter <div data-component="header"></div> dans chaque page
 */
const ComponentLoader = {
  baseUrl: 'components/',

  async load(name) {
    const placeholders = document.querySelectorAll(`[data-component="${name}"]`);
    if (!placeholders.length) return;

    try {
      const response = await fetch(`${this.baseUrl}${name}.html`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const html = await response.text();
      placeholders.forEach(el => {
        el.outerHTML = html;
      });
      console.log(`✅ Composant "${name}" chargé (${placeholders.length} instance(s))`);
    } catch (err) {
      console.error(`[ComponentLoader] Erreur chargement ${name}:`, err);
    }
  },

  async loadAll() {
    const components = ['header', 'footer', 'cookie-banner'];
    await Promise.all(components.map(c => this.load(c)));

    // Ré-initialiser les scripts après injection
    if (typeof initWhatsAppButtons === 'function') {
      try { initWhatsAppButtons(); } catch (e) {}
    }

    // Activer le bouton retour en haut si présent
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
      window.addEventListener('scroll', () => {
        backToTop.style.display = window.scrollY > 300 ? 'block' : 'none';
      });
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }
};

// Auto-init
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => ComponentLoader.loadAll());
} else {
  ComponentLoader.loadAll();
}

window.ComponentLoader = ComponentLoader;