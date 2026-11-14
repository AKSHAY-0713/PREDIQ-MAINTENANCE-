$file = 'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'
$enc = [System.Text.Encoding]::UTF8
$content = [System.IO.File]::ReadAllText($file, $enc)
Write-Host "Original index.html length: $($content.Length) bytes"

# 1. Insert CSS before </style>
$styleMarker = '</style>'
$cssContent = [System.IO.File]::ReadAllText('C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\calendar_styles.css', $enc)
if ($content.Contains($styleMarker)) {
  $pos = $content.IndexOf($styleMarker)
  $content = $content.Substring(0, $pos) + "`n" + $cssContent + "`n" + $content.Substring($pos)
  Write-Host "CSS inserted OK"
} else {
  Write-Host "ERROR: </style> not found" -ForegroundColor Red
}

# 2. Insert Nav Link for Calendar
$navMissionsMarker = '<a id="nav-missions" href="#missions" onclick="navigateTo(''missions'',event)"><span class="ico">📋</span>Missions</a>'
$navCalendar = '<a id="nav-calendar" href="#calendar" onclick="navigateTo(''calendar'',event)"><span class="ico">📅</span>Work Calendar</a>'
if ($content.Contains($navMissionsMarker)) {
  $content = $content.Replace($navMissionsMarker, $navMissionsMarker + "`n    " + $navCalendar)
  Write-Host "Nav link inserted OK"
} else {
  Write-Host "ERROR: nav-missions marker not found" -ForegroundColor Red
}

# 3. Insert Dashboard Danger Banner
$heroEndMarker = '<section class="hero"><div class="eyebrow">Factory intelligence platform</div><h1>AI-Powered<br><span>Predictive Maintenance</span></h1><p>Smarter insights. Higher uptime. Better performance.</p><div class="hero-actions"><button class="btn" onclick="navigateTo(''analytics'',event)">View Analytics →</button><button class="btn secondary" onclick="openStatusModal()">System Status</button></div><div class="health-pill"><div class="health-ring"></div><div><strong>98.7%</strong><small>Overall Health</small><em>↑ 1.2% this week</em></div></div></section>'
$dangerBanner = [System.IO.File]::ReadAllText('C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\dash_danger_banner.html', $enc)
if ($content.Contains($heroEndMarker)) {
  $content = $content.Replace($heroEndMarker, $heroEndMarker + "`n" + $dangerBanner)
  Write-Host "Dashboard Danger Banner inserted OK"
} else {
  Write-Host "WARN: heroEndMarker exact match not found. Searching for <section class=`"stats`"..."
  $statsMarker = '<section class="stats">'
  $pos = $content.IndexOf($statsMarker)
  if ($pos -ge 0) {
    $content = $content.Substring(0, $pos) + $dangerBanner + "`n  " + $content.Substring($pos)
    Write-Host "Dashboard Danger Banner inserted before stats OK"
  }
}

# 4. Insert Page Calendar HTML before <!-- ═══ PAGE: DEPARTMENTS
$deptMarker = '<!-- ═══ PAGE: DEPARTMENTS'
$calPageHtml = [System.IO.File]::ReadAllText('C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\page_calendar.html', $enc)
if ($content.Contains($deptMarker)) {
  $pos = $content.IndexOf($deptMarker)
  $content = $content.Substring(0, $pos) + $calPageHtml + "`n`n" + $content.Substring($pos)
  Write-Host "Calendar page HTML inserted OK"
} else {
  Write-Host "ERROR: deptMarker not found" -ForegroundColor Red
}

# 5. Update PAGES array to include 'calendar'
$oldPages = "const PAGES = ['dashboard','machines','analytics','alerts','reports','admins','workers','missions','departments','sensorconfig','notifications','profile','settings','help'];"
$newPages = "const PAGES = ['dashboard','machines','analytics','alerts','reports','calendar','admins','workers','missions','departments','sensorconfig','notifications','profile','settings','help'];"
if ($content.Contains($oldPages)) {
  $content = $content.Replace($oldPages, $newPages)
  Write-Host "PAGES array updated OK"
} else {
  Write-Host "WARN: PAGES array exact match not found" -ForegroundColor Yellow
}

# 6. Add page-specific renderer hook in navigateTo
$navHookTarget = "if (pageId === 'missions' && typeof renderMissionsTable === 'function') renderMissionsTable();"
$navHookNew = "if (pageId === 'missions' && typeof renderMissionsTable === 'function') renderMissionsTable();`n  if (pageId === 'calendar' && typeof renderCalendarPage === 'function') renderCalendarPage();`n  if (pageId === 'dashboard' && typeof renderDashboardAlerts === 'function') renderDashboardAlerts();"
if ($content.Contains($navHookTarget)) {
  $content = $content.Replace($navHookTarget, $navHookNew)
  Write-Host "navigateTo hooks added OK"
}

# 7. Insert calendar & dashboard alerts JS code
$jsContent = [System.IO.File]::ReadAllText('C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\calendar_and_dashboard_alerts.js', $enc)
$domMarker = "document.addEventListener('DOMContentLoaded'"
$pos = $content.LastIndexOf($domMarker)
if ($pos -ge 0) {
  $content = $content.Substring(0, $pos) + "`n" + $jsContent + "`n`n" + $content.Substring($pos)
  Write-Host "Calendar and alerts JS code inserted OK"
}

# 8. Hook renderDashboardAlerts into DOMContentLoaded
$domSnippet = "if (typeof renderAlertsPage === 'function') renderAlertsPage();"
$domSnippetNew = "if (typeof renderAlertsPage === 'function') renderAlertsPage();`n  if (typeof ensureCalendarMissionsSeeded === 'function') ensureCalendarMissionsSeeded();`n  if (typeof renderDashboardAlerts === 'function') renderDashboardAlerts();"
if ($content.Contains($domSnippet)) {
  $content = $content.Replace($domSnippet, $domSnippetNew)
  Write-Host "DOMContentLoaded hooks added OK"
}

# 9. Also hook renderDashboardAlerts into pushAlert, ackAlert, dismissAlert
$alertSaveHook = "saveMachinaAlerts(alerts);`n  updateNavAlertBadge();`n  updateAlertPanel();"
$alertSaveHookNew = "saveMachinaAlerts(alerts);`n  updateNavAlertBadge();`n  updateAlertPanel();`n  if (typeof renderDashboardAlerts === 'function') renderDashboardAlerts();"
if ($content.Contains($alertSaveHook)) {
  $content = $content.Replace($alertSaveHook, $alertSaveHookNew)
  Write-Host "pushAlert hook added OK"
}

# 10. Save index.html
[System.IO.File]::WriteAllText($file, $content, $enc)
Write-Host "New index.html length: $((Get-Item $file).Length) bytes"

# 11. Sync to Desktop & Downloads
$dst1 = 'C:\Users\91940\Desktop\DT PROJECT FILES\machina-dashboard-updated.html'
$dst2 = 'C:\Users\91940\Downloads\machina-dashboard-updated.html'
$dst3 = 'C:\Users\91940\Downloads\machina-dashboard-backend-connected.html'
Copy-Item $file $dst1 -Force
Copy-Item $file $dst2 -Force
Copy-Item $file $dst3 -Force
Write-Host "Synced to Desktop: $((Get-Item $dst1).Length) bytes"
Write-Host "Synced to Downloads: $((Get-Item $dst2).Length) bytes"
