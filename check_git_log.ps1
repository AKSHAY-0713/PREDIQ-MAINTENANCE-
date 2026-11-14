$git = "C:\Users\91940\AppData\Local\Programs\MinGit\cmd\git.exe"
$repoDir = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"
Set-Location $repoDir

& $git log -1 --stat
