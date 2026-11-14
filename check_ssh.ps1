$sshDir = "$env:USERPROFILE\.ssh"
if (Test-Path $sshDir) {
  Get-ChildItem $sshDir | Select-Object Name, Length
} else {
  Write-Host "No .ssh directory found."
}
