$file = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html"
$enc = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText($file, $enc)

# 1. Update Title and App Title
$content = $content.Replace('<title>Machine Predictive Maintenance</title>', '<title>PREDIQ MACHINE — AI Predictive Maintenance</title>')
$content = $content.Replace('<meta name="apple-mobile-web-app-title" content="Machina AI">', '<meta name="apple-mobile-web-app-title" content="PREDIQ MACHINE">')

# 2. Update Login Splash
$oldLoginLogo = @"
    <div class="login-logo">
      <div class="brand-icon">⚙</div>
      <h2>MACHINA AI</h2>
      <small>Predictive Maintenance Platform</small>
    </div>
"@

$newLoginLogo = @"
    <div class="login-logo">
      <img src="prediq-logo.png" alt="PREDIQ MACHINE Logo" style="width:72px;height:72px;border-radius:18px;margin-bottom:8px;box-shadow:0 0 25px rgba(32,186,255,0.4);border:2px solid #20baff;object-fit:cover;display:inline-block">
      <h2 style="letter-spacing:0.5px">PREDIQ MACHINE</h2>
      <small style="color:#35dfa0;letter-spacing:0.4px">AI Predictive Maintenance &amp; Asset Intelligence</small>
    </div>
"@

if ($content.Contains($oldLoginLogo)) {
  $content = $content.Replace($oldLoginLogo, $newLoginLogo)
  Write-Host "Login Splash Logo updated"
} else {
  Write-Host "WARN: oldLoginLogo exact match not found" -ForegroundColor Yellow
}

$content = $content.Replace('🔑 Sign In to Machina AI →', '🔑 Sign In to PREDIQ MACHINE →')

# 3. Update Sidebar Brand
$oldSidebarBrand = '<div class="brand" onclick="location.hash=''#dashboard''"><div class="brand-mark">⚙</div><div><strong style="font-size:14px;line-height:1.2;display:block">Machine Predictive Maintenance</strong><small>PREDICT · PREVENT · PERFORM</small></div></div>'
$newSidebarBrand = @"
<div class="brand" onclick="location.hash='#dashboard'" style="display:flex;align-items:center;gap:11px;padding:0 10px 14px;cursor:pointer">
    <img src="prediq-logo.png" alt="PREDIQ Logo" style="width:40px;height:40px;border-radius:10px;object-fit:cover;box-shadow:0 0 16px rgba(32,186,255,0.4);border:1.5px solid #20baff">
    <div>
      <strong style="font-size:15px;line-height:1.2;display:block;letter-spacing:0.4px;color:#fff">PREDIQ MACHINE</strong>
      <small style="color:#35dfa0;font-weight:700;letter-spacing:0.3px;font-size:10px">AI PREDICTIVE SYSTEM</small>
    </div>
  </div>
"@

if ($content.Contains($oldSidebarBrand)) {
  $content = $content.Replace($oldSidebarBrand, $newSidebarBrand)
  Write-Host "Sidebar Brand Logo updated"
} else {
  Write-Host "WARN: oldSidebarBrand exact match not found" -ForegroundColor Yellow
}

# 4. Update Hero Banner
$content = $content.Replace('<div class="eyebrow">Factory intelligence platform</div>', '<div class="eyebrow" style="color:#35dfa0;font-weight:700">PREDIQ MACHINE PLATFORM</div>')

# 5. Update Plant and Company defaults in Settings
$content = $content.Replace('value="MACHINA Industrial Plant — Unit Alpha"', 'value="PREDIQ Industrial Plant — Unit Alpha"')
$content = $content.Replace('value="MACHINA Industries Pvt. Ltd."', 'value="PREDIQ MACHINE Industries Pvt. Ltd."')
$content = $content.Replace('value="MACHINA Industrial Plant - Unit Alpha"', 'value="PREDIQ Industrial Plant - Unit Alpha"')

# 6. Update APK Modal title
$content = $content.Replace('MACHINA AI for Android', 'PREDIQ MACHINE for Android')
$content = $content.Replace('Exit Machina AI?', 'Exit PREDIQ MACHINE?')

# Save updated file
[System.IO.File]::WriteAllText($file, $content, $enc)
Write-Host "Updated index.html: $((Get-Item $file).Length) bytes"

# Sync to Desktop and Downloads
$dst1 = 'C:\Users\91940\Desktop\DT PROJECT FILES\machina-dashboard-updated.html'
$dst2 = 'C:\Users\91940\Downloads\machina-dashboard-updated.html'
$dst3 = 'C:\Users\91940\Downloads\machina-dashboard-backend-connected.html'
Copy-Item $file $dst1 -Force
Copy-Item $file $dst2 -Force
Copy-Item $file $dst3 -Force

# Copy logo files to Desktop DT PROJECT FILES and Downloads
$dtFolder = "C:\Users\91940\Desktop\DT PROJECT FILES"
$dlFolder = "C:\Users\91940\Downloads"
$srcDir = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard"

Copy-Item "$srcDir\prediq-logo.png" "$dtFolder\prediq-logo.png" -Force
Copy-Item "$srcDir\prediq-logo.jpg" "$dtFolder\prediq-logo.jpg" -Force
Copy-Item "$srcDir\logo.png" "$dtFolder\logo.png" -Force
Copy-Item "$srcDir\icon-192.png" "$dtFolder\icon-192.png" -Force
Copy-Item "$srcDir\icon-512.png" "$dtFolder\icon-512.png" -Force

Copy-Item "$srcDir\prediq-logo.png" "$dlFolder\prediq-logo.png" -Force
Copy-Item "$srcDir\prediq-logo.jpg" "$dlFolder\prediq-logo.jpg" -Force

Write-Host "Synced all files and logo images OK"
