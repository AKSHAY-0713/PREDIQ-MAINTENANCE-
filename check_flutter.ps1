$flutter = (Get-Command flutter -ErrorAction SilentlyContinue)
$dart = (Get-Command dart -ErrorAction SilentlyContinue)

Write-Host "Flutter: $(if($flutter){$flutter.Source}else{'Not found in PATH'})"
Write-Host "Dart: $(if($dart){$dart.Source}else{'Not found in PATH'})"

# Also check common Flutter installation directories
$commonFlutterPaths = @(
  "C:\src\flutter",
  "C:\flutter",
  "$env:LOCALAPPDATA\flutter",
  "C:\Program Files\flutter"
)
foreach ($p in $commonFlutterPaths) {
  if (Test-Path $p) { Write-Host "Found directory: $p" }
}
