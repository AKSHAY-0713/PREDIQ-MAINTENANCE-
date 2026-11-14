$file = 'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

$checks = @(
  'dashboardDangerBanner',
  'dashDangerBadge',
  'dashDangerAlertsList',
  'nav-calendar',
  'page-calendar',
  'calCurrentMonthLabel',
  'calMonthGrid',
  'calSelectedDateBadge',
  'calTasksList',
  'renderDashboardAlerts',
  'renderCalendarPage',
  'renderCalendarMonth',
  'renderCalendarDayManifest',
  'openWorkerUploadModal',
  'submitWorkerUpload',
  'openAssignTaskModal',
  'saveAssignTaskForm',
  'openReviewUploadModal',
  'toggleCalendarPerspective',
  'calRoleToggleBtn',
  'wuk_safety_cert'
)

$allPassed = $true
foreach ($chk in $checks) {
  if ($content.Contains($chk)) {
    Write-Host "✓ PASS: $chk" -ForegroundColor Green
  } else {
    Write-Host "✗ FAIL: $chk" -ForegroundColor Red
    $allPassed = $false
  }
}

# Test local server
try {
  $res = Invoke-WebRequest -Uri 'http://localhost:8085/' -UseBasicParsing -TimeoutSec 5
  Write-Host "`nHTTP Server Status: $($res.StatusCode), Content-Length: $($res.Content.Length)" -ForegroundColor Cyan
} catch {
  Write-Host "Server Error: $_" -ForegroundColor Red
}
