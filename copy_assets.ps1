$src = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"
$app = "C:\Users\91940\.gemini\antigravity\scratch\machina-android-app"

# Copy assets
Copy-Item "$src\index.html" "$app\app\src\main\assets\index.html" -Force
Copy-Item "$src\manifest.json" "$app\app\src\main\assets\manifest.json" -Force
Copy-Item "$src\sw.js" "$app\app\src\main\assets\sw.js" -Force
Copy-Item "$src\icon-192.png" "$app\app\src\main\assets\icon-192.png" -Force
Copy-Item "$src\icon-512.png" "$app\app\src\main\assets\icon-512.png" -Force

# Copy icons to res/mipmap
Copy-Item "$src\icon-192.png" "$app\app\src\main\res\mipmap-hdpi\ic_launcher.png" -Force
Copy-Item "$src\icon-192.png" "$app\app\src\main\res\mipmap-xhdpi\ic_launcher.png" -Force
Copy-Item "$src\icon-512.png" "$app\app\src\main\res\mipmap-xxhdpi\ic_launcher.png" -Force

Write-Host "Asset index.html size: $((Get-Item "$app\app\src\main\assets\index.html").Length) bytes"
