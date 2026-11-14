$flutterDir = "C:\Users\91940\.gemini\antigravity\scratch\machina_flutter_app"
$zipOut = "C:\Users\91940\.gemini\antigravity\scratch\machina-flutter-project.zip"

if (Test-Path $zipOut) { Remove-Item $zipOut -Force }

Write-Host "Compressing Flutter Project to ZIP..."
Compress-Archive -Path "$flutterDir\*" -DestinationPath $zipOut -Force
Write-Host "ZIP created: $((Get-Item $zipOut).Length) bytes"

# Copy ZIP to Desktop and Downloads
$dstZip1 = "C:\Users\91940\Desktop\DT PROJECT FILES\machina-flutter-project.zip"
$dstZip2 = "C:\Users\91940\Downloads\machina-flutter-project.zip"
Copy-Item $zipOut $dstZip1 -Force
Copy-Item $zipOut $dstZip2 -Force

# Also copy uncompressed folder to Desktop
$dstFolder = "C:\Users\91940\Desktop\DT PROJECT FILES\machina_flutter_app"
if (-not (Test-Path $dstFolder)) { New-Item -ItemType Directory -Path $dstFolder -Force | Out-Null }
Copy-Item "$flutterDir\*" $dstFolder -Recurse -Force

Write-Host "Copied to Desktop ZIP: $dstZip1 ($((Get-Item $dstZip1).Length) bytes)"
Write-Host "Copied to Downloads ZIP: $dstZip2 ($((Get-Item $dstZip2).Length) bytes)"
Write-Host "Copied uncompressed folder to Desktop: $dstFolder"
