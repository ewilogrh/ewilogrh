#!/usr/bin/env node
/**
 * Script de migration automatique des headers/footers
 * Usage: node migrate-components.js
 *
 * Remplace le header et le footer en dur par des placeholders
 * et ajoute le script components-loader.js.
 */
const fs = require('fs');
const path = require('path');

const HTML_DIR = '.';
const files = fs.readdirSync(HTML_DIR).filter(f => f.endsWith('.html') && !f.startsWith('components'));

let totalModified = 0;
const modifiedFiles = [];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let modified = false;
  const originalContent = content;

  // 1. Remplacer le header
  const headerRegex = /<header class="header">[\s\S]*?<\/header>/;
  if (headerRegex.test(content) && !content.includes('data-component="header"')) {
    content = content.replace(headerRegex, '<div data-component="header"></div>');
    modified = true;
  }

  // 2. Remplacer le footer harmonisé
  const footerRegex = /<!-- Footer harmonisé EwiloGRH[\s\S]*?<\/footer>/;
  if (footerRegex.test(content) && !content.includes('data-component="footer"')) {
    content = content.replace(footerRegex, '<div data-component="footer"></div>');
    modified = true;
  }

  // 3. Ajouter le loader avant </body>
  if (modified && !content.includes('components-loader.js')) {
    content = content.replace(
      '</body>',
      '<script src="js/components-loader.js"></script>\n</body>'
    );
  }

  if (content !== originalContent) {
    fs.writeFileSync(file, content);
    console.log(`✅ ${file}`);
    totalModified++;
    modifiedFiles.push(file);
  }
});

console.log(`\n========================================`);
console.log(`  MIGRATION TERMINÉE`);
console.log(`========================================`);
console.log(`📁 ${totalModified} fichier(s) modifié(s)`);
console.log(`\n💡 N'oublie pas de vérifier visuellement quelques pages !`);