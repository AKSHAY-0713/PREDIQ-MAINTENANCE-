$file = 'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'
$enc = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText($file, $enc)
Write-Host "Loaded: $($content.Length) bytes"

# ===========================================================================
# A. REPLACE SETTINGS PAGE
# ===========================================================================
# Find block boundaries
$settStart = $content.IndexOf('<!-- ═══ PAGE: SETTINGS')
$settEnd = $content.IndexOf('<!-- ═══ PAGE:', $settStart + 20)
Write-Host "Settings: $settStart to $settEnd"

$newSettings = [System.IO.File]::ReadAllText('C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\new_settings.html', $enc)
$content = $content.Substring(0, $settStart) + $newSettings + "`n" + $content.Substring($settEnd)
Write-Host "After settings replace: $($content.Length) bytes"

# ===========================================================================
# B. REPLACE ALERTS PAGE
# ===========================================================================
$alertStart = $content.IndexOf('<!-- ═══ PAGE: ALERTS')
$alertEnd = $content.IndexOf('<!-- ═══ PAGE:', $alertStart + 20)
Write-Host "Alerts: $alertStart to $alertEnd"

$newAlerts = [System.IO.File]::ReadAllText('C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\new_alerts.html', $enc)
$content = $content.Substring(0, $alertStart) + $newAlerts + "`n" + $content.Substring($alertEnd)
Write-Host "After alerts replace: $($content.Length) bytes"

# ===========================================================================
# C. INJECT FLOATING PANEL before </body>
# ===========================================================================
$floatingHtml = [System.IO.File]::ReadAllText('C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\floating_panel.html', $enc)
$bodyClose = '</body>'
$bodyPos = $content.LastIndexOf($bodyClose)
$content = $content.Substring(0, $bodyPos) + $floatingHtml + $content.Substring($bodyPos)
Write-Host "After floating panel: $($content.Length) bytes"

# ===========================================================================
# D. INJECT JS before DOMContentLoaded
# ===========================================================================
$newJs = [System.IO.File]::ReadAllText('C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\new_js.js', $enc)
$domMarker = "document.addEventListener('DOMContentLoaded'"
$domPos = $content.LastIndexOf($domMarker)
Write-Host "DOMContentLoaded at pos: $domPos"
$content = $content.Substring(0, $domPos) + $newJs + "`n" + $content.Substring($domPos)
Write-Host "After JS inject: $($content.Length) bytes"

# ===========================================================================
# E. PATCH DOMContentLoaded
# ===========================================================================
$oldDom = "document.addEventListener('DOMContentLoaded', () => {`n  applyRolePermissions();`n  renderConnectedSensorsTable();`n});"
$newDom = @"
document.addEventListener('DOMContentLoaded', () => {
  applyRolePermissions();
  renderConnectedSensorsTable();
  if (typeof applySensorTelemetryOverrides === 'function') applySensorTelemetryOverrides();
  if (typeof updateNavAlertBadge === 'function') updateNavAlertBadge();
  if (typeof updateAlertPanel === 'function') updateAlertPanel();
  if (typeof renderAlertsPage === 'function') renderAlertsPage();
  // Seed initial demo alerts
  try {
    const ex = getMachinaAlerts();
    if (!ex.length) {
      pushAlert('M-004','Water Pump #M-004','Temperature','critical','Bearing temperature 86.4°C exceeds 85°C threshold. Risk of seal seizure. Immediate inspection required.');
      pushAlert('M-002','Conveyor Belt #M-002','Vibration-warn','warning','Vibration 2.8 mm/s detected on primary roller. Schedule inspection before next shift.');
      pushAlert('M-001','CNC Machine #M-001','Maintenance','info','Routine lubrication scheduled for 03:00 PM shift changeover. No action required.');
    }
  } catch(e) {}
});
"@

if ($content.Contains($oldDom)) {
    $content = $content.Replace($oldDom, $newDom)
    Write-Host "DOMContentLoaded patched OK"
} else {
    Write-Host "WARN: DOMContentLoaded pattern not found. Appending init code."
    $closeScript = '</script>'
    $scriptPos = $content.LastIndexOf($closeScript)
    $initCode = "`ntry { if(typeof applySensorTelemetryOverrides==='function') { applySensorTelemetryOverrides(); updateNavAlertBadge(); updateAlertPanel(); renderAlertsPage(); } } catch(e) {}`n"
    $content = $content.Substring(0, $scriptPos) + $initCode + $content.Substring($scriptPos)
}

# ===========================================================================
# F. WRITE FINAL FILE
# ===========================================================================
[System.IO.File]::WriteAllText($file, $content, $enc)
Write-Host "=== DONE === Written: $((Get-Item $file).Length) bytes"
