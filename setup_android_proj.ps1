$appRoot = "C:\Users\91940\.gemini\antigravity\scratch\machina-android-app"
$srcDir = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"

# Create directories
$dirs = @(
  "$appRoot\app\src\main\java\ai\machina\predictive",
  "$appRoot\app\src\main\assets",
  "$appRoot\app\src\main\res\values",
  "$appRoot\app\src\main\res\xml",
  "$appRoot\app\src\main\res\mipmap-hdpi",
  "$appRoot\app\src\main\res\mipmap-xhdpi",
  "$appRoot\app\src\main\res\mipmap-xxhdpi",
  "$appRoot\gradle\wrapper"
)

foreach ($d in $dirs) {
  if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d -Force | Out-Null }
}

Write-Host "Directory structure created at $appRoot"
