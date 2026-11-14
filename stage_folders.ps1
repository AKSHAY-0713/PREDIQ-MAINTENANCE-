$base = "C:\Users\91940\.gemini\antigravity\scratch"
$dash = "$base\machina-dashboard"

# Copy android app folder
if (Test-Path "$base\machina-android-app") {
  Copy-Item "$base\machina-android-app" "$dash\android-app" -Recurse -Force
  Write-Host "Copied android-app"
}

# Copy flutter app folder
if (Test-Path "$base\machina_flutter_app") {
  Copy-Item "$base\machina_flutter_app" "$dash\flutter-app" -Recurse -Force
  Write-Host "Copied flutter-app"
}
