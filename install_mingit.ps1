$url = "https://github.com/git-for-windows/git/releases/download/v2.44.0.windows.1/MinGit-2.44.0-64-bit.zip"
$zipPath = "$env:TEMP\MinGit.zip"
$gitDir = "C:\Users\91940\AppData\Local\Programs\MinGit"

Write-Host "Downloading MinGit..."
try {
  Invoke-WebRequest -Uri $url -OutFile $zipPath -UseBasicParsing -TimeoutSec 60
  Write-Host "Downloaded MinGit ($((Get-Item $zipPath).Length) bytes)"

  if (-not (Test-Path $gitDir)) { New-Item -ItemType Directory -Path $gitDir -Force | Out-Null }

  Write-Host "Extracting MinGit to $gitDir..."
  & tar -xf $zipPath -C $gitDir

  $gitExe = "$gitDir\cmd\git.exe"
  if (Test-Path $gitExe) {
    Write-Host "MinGit successfully extracted! Testing..."
    & $gitExe --version
    
    # Add to User PATH
    $userPath = [Environment]::GetEnvironmentVariable("Path", "User")
    if (-not $userPath.Contains("$gitDir\cmd")) {
      [Environment]::SetEnvironmentVariable("Path", "$userPath;$gitDir\cmd", "User")
      Write-Host "Added $gitDir\cmd to User PATH"
    }
  } else {
    Write-Host "ERROR: git.exe not found at $gitExe"
  }
} catch {
  Write-Host "Error downloading MinGit: $_"
}
