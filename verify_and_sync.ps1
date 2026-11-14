$file = 'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

$checks = @(
  'settingPlantName',
  'settingCompanyName',
  'settingTimezone',
  'settingDefaultSampling',
  'settingGatewayIP',
  'settingCriticalAlerts',
  'settingTempUnit',
  'saveAppSettings',
  'saveSensorSettings',
  'saveAlertSettings',
  'saveDisplaySettings',
  'backupSettingsJSON',
  'advApiPanel',
  'Application Settings',
  'Sensor Connection Settings',
  'Display & Units Preferences',
  'filterAlerts',
  'renderAlertsPage',
  'acknowledgeAllAlerts',
  'clearAllAlerts',
  'criticalAlertsBody',
  'activeAlertsBody',
  'dangerZonePanel',
  'alertFilterAll',
  'alertFilterCritical',
  'alertNotifPanel',
  'alertNotifBody',
  'getMachinaAlerts',
  'saveMachinaAlerts',
  'pushAlert',
  'updateNavAlertBadge',
  'updateAlertPanel',
  'ackAlert',
  'dismissAlert',
  'toggleAlertPanel',
  'applySensorTelemetryOverrides',
  'sensorTelemetryIntervals',
  'runTelemetryTick',
  'DOMContentLoaded'
)

$pass = 0
$fail = 0
foreach ($chk in $checks) {
  if ($content.Contains($chk)) {
    $pass++
  } else {
    Write-Host "MISSING: $chk" -ForegroundColor Red
    $fail++
  }
}
Write-Host "PASS: $pass / $($checks.Count)" -ForegroundColor Green
if ($fail -gt 0) { Write-Host "FAIL: $fail" -ForegroundColor Red }

# Sync files
$dst1 = 'C:\Users\91940\Desktop\DT PROJECT FILES\machina-dashboard-updated.html'
$dst2 = 'C:\Users\91940\Downloads\machina-dashboard-updated.html'
$dst3 = 'C:\Users\91940\Downloads\machina-dashboard-backend-connected.html'
Copy-Item $file $dst1 -Force
Copy-Item $file $dst2 -Force
Copy-Item $file $dst3 -Force
Write-Host "Synced to Desktop: $((Get-Item $dst1).Length) bytes"
Write-Host "Synced to Downloads: $((Get-Item $dst2).Length) bytes"
