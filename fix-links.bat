@echo off
REM ============================================
REM EMPLOI GABON - CORRECTEUR DE LIENS
REM Script Batch natif (Windows CMD)
REM Usage: fix-links.bat
REM ============================================

setlocal enabledelayedexpansion

REM Configuration
set PROJECT_DIR=%~dp0
set BACKUP_DIR=%PROJECT_DIR%backups\links-%date:~-4,4%%date:~-7,2%%date:~-10,2%-%time:~0,2%%time:~3,2%%time:~6,2%
set BACKUP_DIR=%BACKUP_DIR: =0%
set LOG_FILE=%PROJECT_DIR%fix-links-%date:~-4,4%%date:~-7,2%%date:~-10,2%.log

echo ========================================
echo   CORRECTEUR DE LIENS - EMPLOI GABON
echo ========================================
echo.
echo Dossier du projet: %PROJECT_DIR%
echo.

REM Créer le backup
echo Creation du backup...
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

for /r "%PROJECT_DIR%" %%f in (*.html) do (
    set "FILE_PATH=%%f"
    set "REL_PATH=!FILE_PATH:%PROJECT_DIR%=!"
    set "BACKUP_FILE=%BACKUP_DIR%\!REL_PATH!"
    
    for %%i in ("!BACKUP_FILE!") do (
        if not exist "%%~dpi" mkdir "%%~dpi"
    )
    
    copy "%%f" "!BACKUP_FILE!" >nul
)

echo Backup cree avec succes.
echo.

REM Corriger les liens
echo Correction des liens en cours...
echo.

set TOTAL=0
set FILES_MODIFIED=0

for /r "%PROJECT_DIR%" %%f in (*.html) do (
    set "FILE=%%f"
    set "COUNT_BEFORE=0"
    
    REM Compter les href="#"
    for /f %%c in ('findstr /c:"href=""#" "%%f" ^| find /c /v ""') do set "COUNT_BEFORE=%%c"
    
    if !COUNT_BEFORE! GTR 0 (
        REM Créer un fichier temporaire
        set "TEMP_FILE=%TEMP%\fix_links_temp.html"
        copy "%%f" "!TEMP_FILE!" >nul
        
        REM Remplacer href="#" par href="javascript:void(0)"
        powershell -Command "(Get-Content '!TEMP_FILE!') -replace 'href=""#""', 'href=""javascript:void(0)""' | Set-Content '!TEMP_FILE!'"
        
        REM Remplacer les liens de navigation
        powershell -Command "(Get-Content '!TEMP_FILE!') -replace 'href=""javascript:void\(0\)"" data-nav=""offres""', 'href=""offres.html""' | Set-Content '!TEMP_FILE!'"
        powershell -Command "(Get-Content '!TEMP_FILE!') -replace 'href=""javascript:void\(0\)"" data-nav=""barometre""', 'href=""barometre.html""' | Set-Content '!TEMP_FILE!'"
        powershell -Command "(Get-Content '!TEMP_FILE!') -replace 'href=""javascript:void\(0\)"" data-nav=""blog""', 'href=""blog.html""' | Set-Content '!TEMP_FILE!'"
        powershell -Command "(Get-Content '!TEMP_FILE!') -replace 'href=""javascript:void\(0\)"" data-nav=""guides""', 'href=""guides.html""' | Set-Content '!TEMP_FILE!'"
        powershell -Command "(Get-Content '!TEMP_FILE!') -replace 'href=""javascript:void\(0\)"" data-nav=""pricing""', 'href=""pricing.html""' | Set-Content '!TEMP_FILE!'"
        powershell -Command "(Get-Content '!TEMP_FILE!') -replace 'href=""javascript:void\(0\)"" data-nav=""about""', 'href=""about.html""' | Set-Content '!TEMP_FILE!'"
        powershell -Command "(Get-Content '!TEMP_FILE!') -replace 'href=""javascript:void\(0\)"" data-nav=""contact""', 'href=""contact.html""' | Set-Content '!TEMP_FILE!'"
        
        REM Copier le fichier modifié
        copy "!TEMP_FILE!" "%%f" >nul
        del "!TEMP_FILE!"
        
        set /a FILES_MODIFIED+=1
        set /a TOTAL+=!COUNT_BEFORE!
        echo   - %%~nxf: !COUNT_BEFORE! lien(s) corrige(s)
    )
)

echo.
echo ========================================
echo   RAPPORT DE CORRECTION
echo ========================================
echo.
echo Total: %TOTAL% lien(s) corrige(s) dans %FILES_MODIFIED% fichier(s)
echo Backup: %BACKUP_DIR%
echo Log: %LOG_FILE%
echo.
echo Pour restaurer les fichiers originaux:
echo   xcopy "%BACKUP_DIR%\*" "%PROJECT_DIR%" /E /Y
echo.
echo Script termine avec succes !

endlocal
pause