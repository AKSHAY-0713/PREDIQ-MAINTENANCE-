@echo off
title PREDIQ MACHINE - Push to GitHub
echo =====================================================================
echo   PREDIQ MACHINE - PUSH TO GITHUB REPOSITORY
echo   Repository: https://github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-
echo =====================================================================
echo.
cd /d "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"

echo [1/2] Checking repository and staged commits...
"C:\Users\91940\AppData\Local\Programs\MinGit\cmd\git.exe" status -s

echo.
echo [2/2] Pushing to origin main...
echo (If prompted, click "Sign in with your browser" in the GitHub window)
echo.

"C:\Users\91940\AppData\Local\Programs\MinGit\cmd\git.exe" push -u origin main

echo.
if %ERRORLEVEL% EQU 0 (
    echo =====================================================================
    echo   [SUCCESS] PREDIQ MACHINE successfully pushed to GitHub!
    echo   View online: https://github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-
    echo =====================================================================
) else (
    echo =====================================================================
    echo   [INFO] If you have a GitHub Personal Access Token (PAT):
    echo   Run: git push https://YOUR_TOKEN@github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-.git main
    echo =====================================================================
)
echo.
pause
