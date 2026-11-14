$git = "C:\Users\91940\AppData\Local\Programs\MinGit\cmd\git.exe"
$repoDir = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"
$remoteUrl = "https://github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-.git"

Set-Location $repoDir

if (-not (Test-Path "$repoDir\.git")) {
  Write-Host "Initializing git repository..."
  & $git init -b main
} else {
  Write-Host "Git repository already exists."
}

# Set user identity if not set
& $git config user.name "AKSHAY-0713"
& $git config user.email "akshay0713@users.noreply.github.com"

# Check remote
$existingRemote = & $git remote get-url origin 2>$null
if (-not $existingRemote) {
  Write-Host "Adding remote origin $remoteUrl"
  & $git remote add origin $remoteUrl
} else {
  Write-Host "Setting remote origin URL to $remoteUrl"
  & $git remote set-url origin $remoteUrl
}

Write-Host "Staging files..."
& $git add index.html
& $git add prediq-logo.png prediq-logo.jpg logo.png icon-192.png icon-512.png
& $git add manifest.json sw.js
& $git add serve.ps1 README.md .gitignore
& $git add android-app/
& $git add flutter-app/

Write-Host "Checking git status..."
& $git status -s

Write-Host "Committing changes..."
& $git commit -m "feat: Initial release of PREDIQ MACHINE - AI Predictive Maintenance Platform (Web, Android & Flutter)"

Write-Host "Attempting git push to origin main..."
$pushResult = & $git push -u origin main 2>&1
Write-Host "Push output: $pushResult"
