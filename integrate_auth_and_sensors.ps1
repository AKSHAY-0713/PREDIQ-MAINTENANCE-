$indexPath = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html"
$authScriptPath = "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\auth_and_sensors.js"

$indexContent = [System.IO.File]::ReadAllText($indexPath, [System.Text.Encoding]::UTF8)
$authScript = [System.IO.File]::ReadAllText($authScriptPath, [System.Text.Encoding]::UTF8)

# 1. Update Topbar with Auth Role Pill and Avatar
$oldProfile = '<div class="profile" onclick="openProfileModal()"><div class="avatar">AS</div><div><b>Admin</b><small>Factory Manager</small></div>⌄</div>'
$newProfile = @"
<div id="authRolePill" class="badge blue" style="cursor:pointer;padding:6px 12px;font-size:10px;font-weight:700;display:flex;align-items:center;gap:4px" onclick="openLoginModal()" title="Click to Switch Role">
  <span id="authRoleLabel">🛡️ Manager (All Access)</span>
</div>
<div class="profile" onclick="openLoginModal()" title="Click to switch between Manager and Employee login">
  <div class="avatar" id="topAvatar">AS</div>
  <div><b id="topUserName">Alex Sterling</b><small id="topUserRole">Factory Manager</small></div>⌄
</div>
"@

if ($indexContent.Contains($oldProfile)) {
    $indexContent = $indexContent.Replace($oldProfile, $newProfile)
    Write-Output "Topbar profile updated with Auth Role Pill."
} else {
    Write-Output "Warning: Topbar profile marker not found!"
}

# 2. Add Connect Sensor button to Machinery Fleet toolbar on #page-machines
$oldFleetToolbar = '<button class="btn" style="font-size:11px;padding:6px 12px" onclick="openAddMachineModal()">+ Add New Machine</button>'
$newFleetToolbar = @"
<button class="btn" style="font-size:11px;padding:6px 12px" onclick="openAddMachineModal()">+ Add New Machine</button>
<button class="btn secondary" style="font-size:11px;padding:6px 12px" onclick="openConnectSensorModal()">📡 Connect Sensor to Machine</button>
"@

if ($indexContent.Contains($oldFleetToolbar)) {
    $indexContent = $indexContent.Replace($oldFleetToolbar, $newFleetToolbar)
    Write-Output "Machinery Fleet toolbar updated with Connect Sensor button."
} else {
    Write-Output "Warning: Fleet toolbar marker not found."
}

# 3. Add Connected Sensors table on #page-sensorconfig
$sensorConfigEnd = @"
    <div style="display:flex;justify-content:flex-end;margin-top:16px">
      <button class="btn" onclick="saveSensorThresholds()">Save Machine Thresholds</button>
    </div>
  </div>
</div>
"@

$newSensorConfigSection = @"
    <div style="display:flex;justify-content:flex-end;margin-top:16px">
      <button class="btn" onclick="saveSensorThresholds()">Save Machine Thresholds</button>
    </div>
  </div>

  <!-- Connected Hardware Sensors & Machine Pairing -->
  <div class="panel" style="margin-top:16px">
    <div class="panel-head">
      <div>
        <div class="panel-title"><i style="color:#20baff">📡</i>Connected Hardware Sensors &amp; Machine Pairing</div>
        <p style="font-size:11px;color:#8fa9c6;margin:4px 0 0">Pair and monitor industrial IoT sensors (Temperature, Vibration, Pressure, RPM) connected to machines.</p>
      </div>
      <button class="btn" onclick="openConnectSensorModal()">+ Connect Sensor to Machine</button>
    </div>
    <div style="overflow-x:auto">
      <table class="crud-table" id="connectedSensorsTable">
        <thead>
          <tr>
            <th>Sensor ID</th>
            <th>Sensor Name &amp; Model</th>
            <th>Sensor Type</th>
            <th>Paired Machine</th>
            <th>Protocol</th>
            <th>Sampling</th>
            <th>Signal</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>
    </div>
  </div>
</div>
"@

if ($indexContent.Contains($sensorConfigEnd)) {
    $indexContent = $indexContent.Replace($sensorConfigEnd, $newSensorConfigSection)
    Write-Output "Connected Sensors table inserted into Sensor Configuration page."
} else {
    Write-Output "Warning: sensorConfigEnd marker not found."
}

# 4. Add Role Guard in navigateTo function
$oldNavigateStart = "function navigateTo(pageId, e) {"
$newNavigateStart = @"
function navigateTo(pageId, e) {
  if (e) e.preventDefault();
  
  // Role-Based Access Control Guard
  const curUser = (window.MachinaBackend && window.MachinaBackend.getCurrentUser) ? window.MachinaBackend.getCurrentUser() : { role: 'manager' };
  if (curUser.role === 'employee' && ['admins', 'workers', 'departments', 'settings'].includes(pageId)) {
    showToast('🔒 Access Restricted: Plant Manager authorization required for this section.');
    openLoginModal();
    return;
  }
"@

if ($indexContent.Contains($oldNavigateStart)) {
    $indexContent = $indexContent.Replace($oldNavigateStart, $newNavigateStart)
    Write-Output "navigateTo Role Guard added."
} else {
    Write-Output "Warning: navigateTo start marker not found."
}

# Also ensure renderConnectedSensorsTable is called when navigating to sensorconfig or machines
$oldSensorNavHook = "if (pageId === 'sensorconfig' && typeof loadMachineThresholdsToForm === 'function') loadMachineThresholdsToForm();"
$newSensorNavHook = @"
if (pageId === 'sensorconfig') {
  if (typeof loadMachineThresholdsToForm === 'function') loadMachineThresholdsToForm();
  if (typeof renderConnectedSensorsTable === 'function') renderConnectedSensorsTable();
}
"@

if ($indexContent.Contains($oldSensorNavHook)) {
    $indexContent = $indexContent.Replace($oldSensorNavHook, $newSensorNavHook)
    Write-Output "Sensor config navigate hook extended with renderConnectedSensorsTable."
}

# 5. Append auth_and_sensors.js script before </body>
$newScriptTag = @"
<!-- ═══ MACHINA AI - AUTHENTICATION & CONNECT SENSOR TO MACHINE ══════════ -->
<script>
$authScript
</script>
</body>
"@

$indexContent = $indexContent.Replace("</body>", $newScriptTag)

[System.IO.File]::WriteAllText($indexPath, $indexContent, [System.Text.Encoding]::UTF8)
Write-Output "Updated index.html successfully! New length: $($indexContent.Length)"
