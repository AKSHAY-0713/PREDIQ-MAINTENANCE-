$indexPath = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html"
$adminPagesPath = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\admin_pages.html"
$adminCodePath = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\admin_system_code.js"
$adminUiPath = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\admin_ui_controllers.js"

$indexContent = [System.IO.File]::ReadAllText($indexPath, [System.Text.Encoding]::UTF8)
$adminPages = [System.IO.File]::ReadAllText($adminPagesPath, [System.Text.Encoding]::UTF8)
$adminCode = [System.IO.File]::ReadAllText($adminCodePath, [System.Text.Encoding]::UTF8)
$adminUi = [System.IO.File]::ReadAllText($adminUiPath, [System.Text.Encoding]::UTF8)

# 1. Update stats on dashboard
$oldStats = @"
  <section class="stats">
    <div class="stat"><div class="stat-icon">▦</div><div><strong>12</strong><span>Total Machines</span></div><small>In service</small></div>
    <div class="stat"><div class="stat-icon">✓</div><div><strong>10</strong><span>Healthy Machines</span></div><small>83.3%</small></div>
    <div class="stat"><div class="stat-icon">⚠</div><div><strong>1</strong><span>Needs Attention</span></div><small>Review</small></div>
    <div class="stat"><div class="stat-icon">!</div><div><strong>1</strong><span>Critical Alerts</span></div><small>Urgent</small></div>
  </section>
"@

$newStats = @"
  <section class="stats">
    <div class="stat"><div class="stat-icon">▦</div><div><strong id="statTotalMachines">4</strong><span>Total Machines</span></div><small>In service</small></div>
    <div class="stat"><div class="stat-icon">✓</div><div><strong id="statHealthyMachines">2</strong><span>Healthy Machines</span></div><small id="statHealthyPct">50.0%</small></div>
    <div class="stat"><div class="stat-icon">⚠</div><div><strong id="statNeedsAttention">1</strong><span>Needs Attention</span></div><small>Review</small></div>
    <div class="stat"><div class="stat-icon">!</div><div><strong id="statCriticalAlerts">1</strong><span>Critical Alerts</span></div><small>Urgent</small></div>
  </section>
  <section class="stats" style="margin-top:10px">
    <div class="stat" onclick="navigateTo('workers',event)" style="cursor:pointer"><div class="stat-icon">👷</div><div><strong id="statTotalWorkers">4</strong><span>Total Workers</span></div><small style="color:var(--cyan)">Active workforce →</small></div>
    <div class="stat" onclick="navigateTo('admins',event)" style="cursor:pointer"><div class="stat-icon">🛡️</div><div><strong id="statTotalAdmins">3</strong><span>System Admins</span></div><small style="color:var(--cyan)">Security leads →</small></div>
    <div class="stat" onclick="navigateTo('missions',event)" style="cursor:pointer"><div class="stat-icon">📋</div><div><strong id="statActiveMissions">3</strong><span>Active Missions</span></div><small style="color:var(--cyan)">Maintenance tasks →</small></div>
    <div class="stat" onclick="navigateTo('departments',event)" style="cursor:pointer"><div class="stat-icon">🏢</div><div><strong id="statTotalDepts">5</strong><span>Departments</span></div><small style="color:var(--cyan)">Plant divisions →</small></div>
  </section>
"@

if ($indexContent.Contains($oldStats)) {
    $indexContent = $indexContent.Replace($oldStats, $newStats)
    Write-Output "Stats replaced successfully."
} else {
    Write-Output "Warning: Old stats block not found exactly as string, searching alternative..."
}

# 2. Insert Admin Pages before PAGE: HELP
$helpMarker = "<!-- ═══ PAGE: HELP ════════════════════════════════════════════════════════ -->"
if ($indexContent.Contains($helpMarker)) {
    $indexContent = $indexContent.Replace($helpMarker, "$adminPages`n`n$helpMarker")
    Write-Output "Admin pages inserted before HELP page."
} else {
    Write-Output "ERROR: Help marker not found!"
}

# 3. Update PAGES array
$oldPages = "const PAGES = ['dashboard','machines','analytics','alerts','reports','settings','help'];"
$newPages = "const PAGES = ['dashboard','machines','analytics','alerts','reports','admins','workers','missions','departments','sensorconfig','notifications','profile','settings','help'];"
if ($indexContent.Contains($oldPages)) {
    $indexContent = $indexContent.Replace($oldPages, $newPages)
    Write-Output "PAGES array updated."
} else {
    Write-Output "Warning: Old PAGES array not found."
}

# 4. Update navigateTo function to invoke renderers
$oldNavigateHook = "  // Update browser history`n  history.pushState({ page: pageId }, '', '#' + pageId);"
$newNavigateHook = @"
  // Update browser history
  history.pushState({ page: pageId }, '', '#' + pageId);

  // Trigger page-specific data renderers
  if (pageId === 'admins' && typeof renderAdminsTable === 'function') renderAdminsTable();
  if (pageId === 'workers' && typeof renderWorkersTable === 'function') renderWorkersTable();
  if (pageId === 'missions' && typeof renderMissionsTable === 'function') renderMissionsTable();
  if (pageId === 'departments' && typeof renderDepartmentsTable === 'function') renderDepartmentsTable();
  if (pageId === 'sensorconfig' && typeof loadMachineThresholdsToForm === 'function') loadMachineThresholdsToForm();
  if (pageId === 'notifications' && typeof renderNotificationsTable === 'function') renderNotificationsTable();
  if (pageId === 'profile' && typeof loadProfileForm === 'function') loadProfileForm();
  if (pageId === 'machines' && typeof renderMachinesTable === 'function') renderMachinesTable();
  if (pageId === 'dashboard') {
    if (typeof updateDashboardStats === 'function') updateDashboardStats();
    if (typeof renderMachinesTable === 'function') renderMachinesTable();
  }
"@

if ($indexContent.Contains($oldNavigateHook)) {
    $indexContent = $indexContent.Replace($oldNavigateHook, $newNavigateHook)
    Write-Output "navigateTo hooks updated."
} else {
    Write-Output "Warning: Old navigate hook not found."
}

# 5. Append JavaScript code before </body>
$combinedScripts = @"
<!-- ═══ MACHINA ADMIN SYSTEM & CONTROLLERS ════════════════════════════════ -->
<script>
$adminCode
</script>
<script>
$adminUi
</script>
</body>
"@

$indexContent = $indexContent.Replace("</body>", $combinedScripts)

[System.IO.File]::WriteAllText($indexPath, $indexContent, [System.Text.Encoding]::UTF8)
Write-Output "index.html updated successfully! Length: $($indexContent.Length)"
