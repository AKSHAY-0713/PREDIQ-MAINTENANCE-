$appDir = "C:\Users\91940\.gemini\antigravity\scratch\machina-android-app"
$zipOut = "C:\Users\91940\.gemini\antigravity\scratch\machina-android-project.zip"

if (Test-Path $zipOut) { Remove-Item $zipOut -Force }

Write-Host "Compressing Android Project to ZIP..."
Compress-Archive -Path "$appDir\*" -DestinationPath $zipOut -Force
Write-Host "ZIP created: $((Get-Item $zipOut).Length) bytes"

# Copy ZIP to Desktop and Downloads
$dstZip1 = "C:\Users\91940\Desktop\DT PROJECT FILES\machina-android-project.zip"
$dstZip2 = "C:\Users\91940\Downloads\machina-android-project.zip"
Copy-Item $zipOut $dstZip1 -Force
Copy-Item $zipOut $dstZip2 -Force

# Also copy uncompressed project folder to Desktop for immediate Android Studio import
$dstFolder = "C:\Users\91940\Desktop\DT PROJECT FILES\machina-android-app"
if (-not (Test-Path $dstFolder)) { New-Item -ItemType Directory -Path $dstFolder -Force | Out-Null }
Copy-Item "$appDir\*" $dstFolder -Recurse -Force

Write-Host "Copied to Desktop: $dstZip1 ($((Get-Item $dstZip1).Length) bytes)"
Write-Host "Copied to Downloads: $dstZip2 ($((Get-Item $dstZip2).Length) bytes)"
Write-Host "Copied uncompressed folder to Desktop: $dstFolder"
