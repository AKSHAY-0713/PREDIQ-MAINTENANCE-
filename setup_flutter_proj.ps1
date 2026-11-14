$flutterRoot = "C:\Users\91940\.gemini\antigravity\scratch\machina_flutter_app"
$srcHtml = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html"

# Create directories
$dirs = @(
  "$flutterRoot\lib",
  "$flutterRoot\assets",
  "$flutterRoot\android\app\src\main"
)
foreach ($d in $dirs) {
  if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
}

# Copy index.html to assets
Copy-Item $srcHtml "$flutterRoot\assets\index.html" -Force
Write-Host "Created Flutter directories and copied index.html asset"
