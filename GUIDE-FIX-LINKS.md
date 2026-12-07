#  Guide d'Utilisation - Correcteur de Liens

Ce guide explique comment utiliser les scripts de correction automatique des liens `href="#"`.

---

## 🎯 Objectif

Remplacer automatiquement tous les `href="#"` par des liens fonctionnels dans tous les fichiers HTML du projet EmploiGabon.

---

## 📋 Scripts Disponibles

| Script | Plateforme | Dépendances | Usage |
|--------|-----------|-------------|-------|
| `fix-links.sh` | Linux/Mac | Bash (natif) | `./fix-links.sh` |
| `fix-links.ps1` | Windows | PowerShell (natif) | `.\fix-links.ps1` |
| `fix-links.bat` | Windows | CMD (natif) | `fix-links.bat` |
| `fix-links.py` | Multi | Python 3 (optionnel) | `python3 fix-links.py` |

---

## 🚀 Utilisation Rapide

### Sur Linux/Mac

```bash
# 1. Rendre le script exécutable
chmod +x fix-links.sh

# 2. Exécuter le script
./fix-links.sh