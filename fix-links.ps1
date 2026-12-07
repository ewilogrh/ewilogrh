# ============================================
# EMPLOI GABON - CORRECTEUR DE LIENS
# Script PowerShell natif (Windows)
# Usage: .\fix-links.ps1
# ============================================

# Configuration
$ProjectDir = $PSScriptRoot
$BackupDir = Join-Path $ProjectDir "backups\links-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
$LogFile = Join-Path $ProjectDir "fix-links-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"
$HtmlFiles = Get-ChildItem -Path $ProjectDir -Filter "*.html" -Recurse | 
             Where-Object { $_.FullName -notlike "*\node_modules\*" -and $_.FullName -notlike "*\backups\*" }

# ============================================
# FONCTIONS UTILITAIRES
# ============================================

function Write-Log {
    param([string]$Message, [string]$Color = "White")
    Write-Host $Message -ForegroundColor $Color
    Add-Content -Path $LogFile -Value $Message
}

function Write-Success {
    param([string]$Message)
    Write-Log "✅ $Message" "Green"
}

function Write-Warning {
    param([string]$Message)
    Write-Log "⚠️  $Message" "Yellow"
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Log "❌ $Message" "Red"
}

function Write-Info {
    param([string]$Message)
    Write-Log "ℹ️  $Message" "Cyan"
}

# ============================================
# CRÉATION DU BACKUP
# ============================================

function Create-Backup {
    Write-Info "Création du backup dans: $BackupDir"
    New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
    
    foreach ($file in $HtmlFiles) {
        $RelativePath = $file.FullName.Substring($ProjectDir.Length + 1)
        $BackupFile = Join-Path $BackupDir $RelativePath
        New-Item -ItemType Directory -Path (Split-Path $BackupFile -Parent) -Force | Out-Null
        Copy-Item -Path $file.FullName -Destination $BackupFile -Force
    }
    
    Write-Success "Backup créé avec succès"
}

# ============================================
# CORRECTION DES LIENS
# ============================================

function Fix-Links {
    $TotalReplacements = 0
    $FilesModified = 0
    
    foreach ($file in $HtmlFiles) {
        # Lire le contenu du fichier
        $Content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
        
        # Compter les href="#" avant modification
        $CountBefore = ([regex]::Matches($Content, 'href="#"')).Count
        
        if ($CountBefore -eq 0) {
            continue
        }
        
        # 1. Remplacer href="#" par href="javascript:void(0)"
        $Content = $Content -replace 'href="#"([^"]*)"', 'href="javascript:void(0)"'
        
        # 2. Remplacer les liens de navigation vers des pages qui existent
        $Content = $Content -replace 'href="javascript:void\(0\)" data-nav="offres"', 'href="offres.html"'
        $Content = $Content -replace 'href="javascript:void\(0\)" data-nav="barometre"', 'href="barometre.html"'
        $Content = $Content -replace 'href="javascript:void\(0\)" data-nav="blog"', 'href="blog.html"'
        $Content = $Content -replace 'href="javascript:void\(0\)" data-nav="guides"', 'href="guides.html"'
        $Content = $Content -replace 'href="javascript:void\(0\)" data-nav="pricing"', 'href="pricing.html"'
        $Content = $Content -replace 'href="javascript:void\(0\)" data-nav="about"', 'href="about.html"'
        $Content = $Content -replace 'href="javascript:void\(0\)" data-nav="contact"', 'href="contact.html"'
        
        # Liens footer vers pages légales
        $Content = $Content -replace 'href="javascript:void\(0\)" class="footer-link-mentions"', 'href="mentions.html"'
        $Content = $Content -replace 'href="javascript:void\(0\)" class="footer-link-cgu"', 'href="cgu.html"'
        $Content = $Content -replace 'href="javascript:void\(0\)" class="footer-link-confidentialite"', 'href="confidentialite.html"'
        
        # Liens réseaux sociaux
        $Content = $Content -replace 'href="javascript:void\(0\)" class="social-facebook"', 'href="https://facebook.com/EmploiGabon"'
        $Content = $Content -replace 'href="javascript:void\(0\)" class="social-linkedin"', 'href="https://linkedin.com/company/emploigabon"'
        $Content = $Content -replace 'href="javascript:void\(0\)" class="social-twitter"', 'href="https://twitter.com/EmploiGabon"'
        $Content = $Content -replace 'href="javascript:void\(0\)" class="social-instagram"', 'href="https://instagram.com/emploigabon"'
        
        # Compter les replacements après modification
        $CountAfter = ([regex]::Matches($Content, 'href="#"')).Count
        $FileReplacements = $CountBefore - $CountAfter
        
        # Si des modifications ont été faites, écrire le fichier
        if ($FileReplacements -gt 0) {
            Set-Content -Path $file.FullName -Value $Content -Encoding UTF8 -Force
            $FilesModified++
            $TotalReplacements += $FileReplacements
            Write-Info "  📄 $($file.Name): $FileReplacements lien(s) corrigé(s)"
        }
    }
    
    Write-Host ""
    Write-Success "Total: $TotalReplacements lien(s) corrigé(s) dans $FilesModified fichier(s)"
}

# ============================================
# RAPPORT FINAL
# ============================================

function Generate-Report {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  RAPPORT DE CORRECTION" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "📁 Backup: $BackupDir"
    Write-Host "📄 Log: $LogFile"
    Write-Host ""
    Write-Host "Pour restaurer les fichiers originaux:" -ForegroundColor Yellow
    Write-Host "  Copy-Item -Path '$BackupDir\*' -Destination '$ProjectDir\' -Recurse -Force"
    Write-Host ""
}

# ============================================
# PROGRAMME PRINCIPAL
# ============================================

function Main {
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  CORRECTEUR DE LIENS - EMPLOI GABON" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Info "Dossier du projet: $ProjectDir"
    Write-Info "Fichiers HTML trouvés: $($HtmlFiles.Count)"
    Write-Host ""
    
    # Vérifier qu'il y a des fichiers à traiter
    if ($HtmlFiles.Count -eq 0) {
        Write-Error-Custom "Aucun fichier HTML trouvé dans $ProjectDir"
        exit 1
    }
    
    # Créer le backup
    Create-Backup
    Write-Host ""
    
    # Corriger les liens
    Write-Info "Correction des liens en cours..."
    Write-Host ""
    Fix-Links
    Write-Host ""
    
    # Générer le rapport
    Generate-Report
    
    Write-Success "Script terminé avec succès !"
}

# Exécuter le programme principal
Main