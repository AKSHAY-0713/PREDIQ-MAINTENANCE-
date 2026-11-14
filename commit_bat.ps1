$git = "C:\Users\91940\AppData\Local\Programs\MinGit\cmd\git.exe"
$repoDir = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"
Set-Location $repoDir

& $git add PUSH_TO_GITHUB.bat
& $git commit -m "chore: Add 1-click PUSH_TO_GITHUB.bat script"
Write-Host "Committed PUSH_TO_GITHUB.bat"
