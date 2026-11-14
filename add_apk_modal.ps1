$file = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html"
$content = Get-Content $file -Raw -Encoding UTF8

# 1. Add openApkModal function before the closing </script> before MACHINA ADMIN SYSTEM section
$apkModalFunc = @"

// ============================================================================
// APK / MOBILE BUILD MODAL
// ============================================================================
function openApkModal(e) {
  if (e) e.preventDefault();
  const bodyHtml = ``
    <div style="text-align:center;margin-bottom:18px">
      <div style="font-size:40px;margin-bottom:8px">📱</div>
      <h3 style="margin:0 0 6px;color:white;font-size:18px">PREDIQ MACHINE — Mobile App</h3>
      <p style="font-size:12px;color:#8fa9c6;margin:0">Download or build the mobile application for Android devices</p>
    </div>

    <div style="display:grid;gap:14px">
      <!-- PWA Install -->
      <div style="background:#091b30;border:1px solid #1a3c61;border-radius:12px;padding:16px">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
          <span style="font-size:24px">🌐</span>
          <div>
            <strong style="color:white;font-size:14px">PWA — Install from Browser</strong>
            <p style="font-size:11px;color:#8fa9c6;margin:2px 0 0">Works on Chrome, Edge, and Samsung Internet</p>
          </div>
        </div>
        <ol style="font-size:12px;color:#a9bed5;margin:0;padding-left:18px;line-height:1.8">
          <li>Open <code style="color:#20baff;background:#0a1e35;padding:2px 6px;border-radius:4px">http://localhost:8085/</code> in Chrome mobile</li>
          <li>Tap the <strong style="color:white">⋮ Menu</strong> → <strong style="color:#35dfa0">Install App</strong> or <strong style="color:#35dfa0">Add to Home Screen</strong></li>
          <li>The app icon will appear on your home screen — runs offline!</li>
        </ol>
      </div>

      <!-- Android Studio -->
      <div style="background:#091b30;border:1px solid #1a3c61;border-radius:12px;padding:16px">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
          <span style="font-size:24px">🤖</span>
          <div>
            <strong style="color:white;font-size:14px">Android Studio — Native APK</strong>
            <p style="font-size:11px;color:#8fa9c6;margin:2px 0 0">Full Android project with WebView + camera support</p>
          </div>
        </div>
        <ol style="font-size:12px;color:#a9bed5;margin:0;padding-left:18px;line-height:1.8">
          <li>Clone: <code style="color:#20baff;background:#0a1e35;padding:2px 6px;border-radius:4px">git clone https://github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-.git</code></li>
          <li>Open the <code style="color:#20baff;background:#0a1e35;padding:2px 6px;border-radius:4px">android-app/</code> folder in Android Studio</li>
          <li>Click <strong style="color:white">Build → Build APK(s)</strong></li>
          <li>Install the APK on your device via USB or file transfer</li>
        </ol>
      </div>

      <!-- Flutter -->
      <div style="background:#091b30;border:1px solid #1a3c61;border-radius:12px;padding:16px">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
          <span style="font-size:24px">💙</span>
          <div>
            <strong style="color:white;font-size:14px">Flutter — Cross-Platform Build</strong>
            <p style="font-size:11px;color:#8fa9c6;margin:2px 0 0">Build for Android, iOS, and Web from one codebase</p>
          </div>
        </div>
        <ol style="font-size:12px;color:#a9bed5;margin:0;padding-left:18px;line-height:1.8">
          <li>Clone: <code style="color:#20baff;background:#0a1e35;padding:2px 6px;border-radius:4px">git clone https://github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-.git</code></li>
          <li>Navigate: <code style="color:#20baff;background:#0a1e35;padding:2px 6px;border-radius:4px">cd PREDIQ-MAINTENANCE-/flutter-app</code></li>
          <li>Run: <code style="color:#20baff;background:#0a1e35;padding:2px 6px;border-radius:4px">flutter pub get && flutter build apk --release</code></li>
          <li>APK output: <code style="color:#35dfa0;background:#0a1e35;padding:2px 6px;border-radius:4px">build/app/outputs/flutter-apk/app-release.apk</code></li>
        </ol>
      </div>

      <!-- GitHub Repo Link -->
      <div style="text-align:center;padding:10px">
        <a href="https://github.com/AKSHAY-0713/PREDIQ-MAINTENANCE-" target="_blank" rel="noopener"
           style="color:#20baff;font-size:13px;text-decoration:none;border:1px solid #1a3c61;padding:10px 20px;border-radius:8px;display:inline-block;background:#0a1e35">
          ⭐ View Full Source on GitHub →
        </a>
      </div>
    </div>
  ``;

  openModal('📱 PREDIQ MACHINE — Mobile App Build Guide', bodyHtml, '<button class="btn secondary" onclick="closeModal()">Close</button>');
}

"@

# Insert before the </script> that precedes MACHINA ADMIN SYSTEM section
$marker = '<!-- --- MACHINA ADMIN SYSTEM & CONTROLLERS -------------------------------- -->'
$insertBefore = "</script>`r`n`r`n$marker"
$replacement = "$apkModalFunc</script>`r`n`r`n$marker"
$content = $content.Replace($insertBefore, $replacement)

Set-Content $file -Value $content -NoNewline -Encoding UTF8
Write-Host "openApkModal function added"
