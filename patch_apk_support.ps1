$file = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html"
$enc = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText($file, $enc)

# 1. Add PWA manifest to <head>
$vpMarker = '<meta name="viewport" content="width=device-width, initial-scale=1.0" />'
$pwaMeta = @"
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#061326">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Machina AI">
<link rel="apple-touch-icon" href="icon-192.png">
"@

if ($content.Contains($vpMarker) -and -not $content.Contains('<link rel="manifest"')) {
  $content = $content.Replace($vpMarker, $pwaMeta)
  Write-Host "PWA Meta tags inserted into <head>"
}

# 2. Add Android APK link in Sidebar under System
$sysNavMarker = '<div class="nav-section-title">System</div>'
$apkNavLink = @"
<div class="nav-section-title">System</div>
    <a id="nav-apk" href="#apk" onclick="openApkModal(event)"><span class="ico">📱</span>Android APK App</a>
"@

if ($content.Contains($sysNavMarker) -and -not $content.Contains('openApkModal')) {
  $content = $content.Replace($sysNavMarker, $apkNavLink)
  Write-Host "Nav link for APK added"
}

# 3. Add openApkModal JS function and Service Worker registration before </script>
$apkModalJs = @"

// ═══════════════════════════════════════════════════════════════════════════
// ANDROID APK & PWA MODAL
// ═══════════════════════════════════════════════════════════════════════════
function openApkModal(e) {
  if (e) e.preventDefault();
  const bodyHtml = `
    <div style="display:grid;gap:14px">
      <div style="background:linear-gradient(135deg,#0a2544,#133b66);border:1px solid #20baff;border-radius:10px;padding:14px">
        <div style="display:flex;align-items:center;gap:10px">
          <span style="font-size:28px">📱</span>
          <div>
            <strong style="color:white;font-size:14px">MACHINA AI for Android</strong>
            <div style="font-size:11px;color:#a9bed5">Target SDK 34 (Android 14) · Full Offline &amp; Telemetry Storage Support</div>
          </div>
        </div>
      </div>

      <div style="background:#091b30;border:1px solid #1a3c61;border-radius:8px;padding:12px">
        <strong style="color:#20baff;font-size:12px;display:block;margin-bottom:6px">Method 1: Direct Android WebAPK (Instant Install on Phone)</strong>
        <p style="font-size:11px;color:#c0d3e8;margin:0 0 8px">
          Open this app in Google Chrome on your Android device. Tap the Chrome menu (<strong>⋮</strong>) and tap <strong>"Install App"</strong> or <strong>"Add to Home screen"</strong>. Android will automatically compile and install a full standalone WebAPK!
        </p>
        <span style="font-size:10px;color:#35dfa0;background:rgba(53,223,160,0.12);padding:3px 8px;border-radius:4px">✓ Zero build tools needed</span>
      </div>

      <div style="background:#091b30;border:1px solid #1a3c61;border-radius:8px;padding:12px">
        <strong style="color:#35dfa0;font-size:12px;display:block;margin-bottom:6px">Method 2: Full Native Android Studio Project (.ZIP)</strong>
        <p style="font-size:11px;color:#c0d3e8;margin:0 0 8px">
          A complete, production-ready Android Studio project has been generated with all Java sources, hardware-accelerated WebView, worker camera upload support, and embedded assets.
        </p>
        <div style="font-size:11px;color:#8fa9c6;margin-bottom:10px">
          Saved at: <code style="color:#20baff">C:\Users\91940\Desktop\DT PROJECT FILES\machina-android-app\</code><br>
          Package ZIP: <code style="color:#20baff">machina-android-project.zip</code> (in Desktop &amp; Downloads)
        </div>
        <button class="btn secondary" style="font-size:11px" onclick="showToast('Open Android Studio > File > Open > select machina-android-app folder > Build APK')">📋 View Build Instructions</button>
      </div>

      <div style="background:#091b30;border:1px solid #1a3c61;border-radius:8px;padding:12px">
        <strong style="color:#ffad28;font-size:12px;display:block;margin-bottom:6px">Method 3: 1-Click Cloud APK Generator (PWABuilder)</strong>
        <p style="font-size:11px;color:#c0d3e8;margin:0 0 8px">
          Use Microsoft's official free tool <a href="https://www.pwabuilder.com/" target="_blank" style="color:#20baff">PWABuilder.com</a>: enter your URL or upload this HTML, click <strong>"Package for Android"</strong>, and it will give you a signed APK ready to install.
        </p>
      </div>
    </div>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Close</button>
    <a href="https://www.pwabuilder.com/" target="_blank" class="btn" style="text-decoration:none">🌐 Open PWABuilder →</a>
  `;

  openModal('📱 Convert &amp; Install as Android APK', bodyHtml, footHtml);
}

// Service worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
"@

$scriptMarker = '</script>'
$pos = $content.LastIndexOf($scriptMarker)
if ($pos -ge 0 -and -not $content.Contains('openApkModal')) {
  $content = $content.Substring(0, $pos) + $apkModalJs + "`n" + $content.Substring($pos)
  Write-Host "openApkModal JS added"
}

# Save updated index.html
[System.IO.File]::WriteAllText($file, $content, $enc)
Write-Host "Updated index.html: $((Get-Item $file).Length) bytes"

# Sync to Desktop & Downloads
$dst1 = 'C:\Users\91940\Desktop\DT PROJECT FILES\machina-dashboard-updated.html'
$dst2 = 'C:\Users\91940\Downloads\machina-dashboard-updated.html'
$dst3 = 'C:\Users\91940\Downloads\machina-dashboard-backend-connected.html'
Copy-Item $file $dst1 -Force
Copy-Item $file $dst2 -Force
Copy-Item $file $dst3 -Force

# Also update the asset index.html inside the android project!
$assetHtml = "C:\Users\91940\.gemini\antigravity\scratch\machina-android-app\app\src\main\assets\index.html"
Copy-Item $file $assetHtml -Force
$desktopAssetHtml = "C:\Users\91940\Desktop\DT PROJECT FILES\machina-android-app\app\src\main\assets\index.html"
Copy-Item $file $desktopAssetHtml -Force

Write-Host "Synced to all destinations OK"
