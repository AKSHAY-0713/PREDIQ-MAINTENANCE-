
# Read the existing file
$html = Get-Content "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index_backup.html" -Raw -Encoding UTF8

# ── 1. Add page container CSS after existing styles (before </style>) ──────────
$pageCSS = @'
/* ─── Multi-Page Routing ─── */
.page{display:none}.page.active{display:block}
.page-banner{background:linear-gradient(105deg,#0c2948,#0b2440 48%,#123c60);border:1px solid #245078;border-radius:16px;padding:22px 26px;margin-bottom:18px}
.page-banner .eyebrow{color:#61caff;text-transform:uppercase;letter-spacing:2px;font-size:10px;font-weight:700}
.page-banner h2{font-size:clamp(20px,2.5vw,28px);margin:7px 0 5px;letter-spacing:-0.5px}
.page-banner p{color:#b8cce1;margin:0;font-size:13px}
.kpi-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-bottom:18px}
.kpi-card{border:1px solid #234565;border-radius:14px;padding:18px 16px;background:linear-gradient(135deg,#102b4a,#0b1e35);text-align:center}
.kpi-card strong{font-size:28px;display:block;margin-bottom:4px}
.kpi-card span{font-size:11px;color:#a9bed5}
.kpi-card small{display:block;font-size:10px;color:var(--green);margin-top:4px}
.log-table{width:100%;border-collapse:collapse;font-size:11px;margin-top:10px}
.log-table th{text-align:left;color:#8fa8c3;font-weight:600;padding:8px 10px;border-bottom:1px solid #1d3854}
.log-table td{padding:10px 10px;border-bottom:1px solid #1a3450}
.log-table tr:last-child td{border:0}
.log-table tr:hover td{background:#17345244}
.help-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:14px;margin-top:14px}
@media(max-width:760px){.kpi-grid{grid-template-columns:repeat(2,1fr)}.help-grid{grid-template-columns:1fr}}
'@
$html = $html -replace '(</style>)', "$pageCSS`$1"

# ── 2. Update sidebar nav links ─────────────────────────────────────────────────
$html = $html -replace '<a class="active" href="#dashboard" onclick="navigateSidebar\(event, ''dashboard''\)">', '<a id="nav-dashboard" class="active" href="#dashboard" onclick="navigateTo(''dashboard'',event)">'
$html = $html -replace '<a href="#machines" onclick="navigateSidebar\(event, ''machines''\)">', '<a id="nav-machines" href="#machines" onclick="navigateTo(''machines'',event)">'
$html = $html -replace '<a href="#analytics" onclick="navigateSidebar\(event, ''analytics''\)">', '<a id="nav-analytics" href="#analytics" onclick="navigateTo(''analytics'',event)">'
$html = $html -replace '<a href="#alerts" onclick="openAlertsModal\(event\)">', '<a id="nav-alerts" href="#alerts" onclick="navigateTo(''alerts'',event)">'
$html = $html -replace '<a href="#reports" onclick="openReportsModal\(event\)">', '<a id="nav-reports" href="#reports" onclick="navigateTo(''reports'',event)">'
$html = $html -replace '<a href="#settings" onclick="openSettingsModal\(event\)">', '<a id="nav-settings" href="#settings" onclick="navigateTo(''settings'',event)">'
$html = $html -replace '<a href="#help" onclick="openHelpModal\(event\)">', '<a id="nav-help" href="#help" onclick="navigateTo(''help'',event)">'

# ── 3. Fix "View Analytics" button ───────────────────────────────────────────────
$html = $html -replace 'onclick="document\.querySelectornavigateSidebar\(event, ''analytics''\)"', 'onclick="navigateTo(''analytics'',event)"'

# ── 4. Change <main id="dashboard"> to remove the id (pages will manage content) ─
$html = $html -replace '<main class="main" id="dashboard">', '<main class="main" id="mainContent">'

# ── 5. Wrap all existing content (after topbar/header) in page-dashboard div ──────
# Insert opening page-dashboard div AFTER the closing </header> tag
$html = $html -replace '(</header>\s*\n)', "`$1`n<div id=`"page-dashboard`" class=`"page active`">`n"

# Insert closing of page-dashboard BEFORE the </main> tag
$html = $html -replace '(  <div class="footer">.*?</div>\s*\n</main>)', "`$1</div>`n</main>" 

# Wait - let me do this differently. Find the footer and wrap properly.
# Actually let's find the footer line and add closing div after it
$html = $html -replace '(<div class="footer">© 2026 Machine Predictive Maintenance · Factory operations dashboard</div>)', "`$1`n</div>`n<!-- END page-dashboard -->"

# ── 6. Remove old page-dashboard opening (we placed it twice above, fix that) ───
# (Already handled - only one insertion above)

# ── 7. Add new pages (Machines, Analytics, Alerts, Reports, Settings, Help) ─────
# Insert new pages AFTER the </main> closing tag and BEFORE the Modal block

$newPages = @'

<!-- ═══ PAGE: MACHINES ═══════════════════════════════════════════════════ -->
<div id="page-machines" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">Asset Management</div>
    <h2>🏭 Machinery Fleet</h2>
    <p>Full fleet overview, health trends, and repair recommendations for all assets.</p>
  </div>
  <div class="content-grid" style="grid-template-columns:1fr">
    <article class="panel">
      <div class="panel-head">
        <div class="panel-title"><i>▥</i>Machine Overview</div>
        <select class="select" id="overviewTimeframe2" onchange="filterTimeframe(this.value)">
          <option value="24">Last 24 Hours</option><option value="7">Last 7 Days</option><option value="30">Last 30 Days</option>
        </select>
      </div>
      <table class="machine-table" id="machineTable2">
        <thead><tr><th>Machine</th><th>Status</th><th>Health</th><th>Activity</th></tr></thead>
        <tbody>
          <tr onclick="selectMachineRow2('cnc')" data-id="cnc"><td class="machine-name">CNC Machine #M-001</td><td><span class="status ok">Healthy</span></td><td class="health">96%</td><td><div class="mini-bars"><b style="height:40%"></b><b style="height:60%"></b><b style="height:52%"></b><b style="height:82%"></b><b style="height:72%"></b></div></td></tr>
          <tr onclick="selectMachineRow2('conveyor')" data-id="conveyor"><td class="machine-name">Conveyor Belt #M-002</td><td><span class="status ok">Healthy</span></td><td class="health">93%</td><td><div class="mini-bars"><b style="height:35%"></b><b style="height:55%"></b><b style="height:48%"></b><b style="height:75%"></b><b style="height:85%"></b></div></td></tr>
          <tr onclick="selectMachineRow2('compressor')" data-id="compressor"><td class="machine-name">Air Compressor #M-003</td><td><span class="status warn">Check Soon</span></td><td class="health">78%</td><td><div class="mini-bars"><b style="height:48%;background:#ffad28"></b><b style="height:65%;background:#ffad28"></b><b style="height:57%;background:#ffad28"></b><b style="height:78%;background:#ffad28"></b><b style="height:62%;background:#ffad28"></b></div></td></tr>
          <tr onclick="selectMachineRow2('pump')" data-id="pump" class="selected"><td class="machine-name">Water Pump #M-004</td><td><span class="status critical">Critical</span></td><td class="health">65%</td><td><div class="mini-bars"><b style="height:60%;background:#ff4d5d"></b><b style="height:72%;background:#ff4d5d"></b><b style="height:67%;background:#ff4d5d"></b><b style="height:82%;background:#ff4d5d"></b><b style="height:75%;background:#ff4d5d"></b></div></td></tr>
        </tbody>
      </table>
    </article>
  </div>
  <section class="panel repair-panel" id="repair2" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--green)">🔧</i>Repair Recommendations</div><span style="font-size:10px;color:#9db4cc">Suggested next steps</span></div>
    <div class="repair-layout">
      <div class="repair-controls">
        <label for="repairMachine2">Select a machine to view repair guidance</label>
        <select id="repairMachine2" onchange="renderRepairGuide2()">
          <option value="pump" selected>Water Pump #M-004 · Critical</option>
          <option value="compressor">Air Compressor #M-003 · Check Soon</option>
          <option value="conveyor">Conveyor Belt #M-002 · Healthy</option>
          <option value="cnc">CNC Machine #M-001 · Healthy</option>
        </select>
        <div id="repairStatus2" class="repair-status">● Critical · Immediate inspection</div>
        <p id="repairSummary2" class="repair-summary">High temperature detected. Stop the pump safely and arrange an inspection before restarting.</p>
        <div class="repair-actions"><button class="btn" onclick="window.print()">Print repair guide ↗</button><button class="btn secondary" onclick="downloadRepairGuide()">Download guide ↓</button></div>
      </div>
      <div>
        <div class="repair-cards">
          <div class="repair-card"><h4>1. Possible cause</h4><p id="repairCause2">Cooling or water-flow restriction, worn bearing, seal friction, or motor misalignment.</p></div>
          <div class="repair-card"><h4>2. Recommended checks</h4><ul id="repairChecks2"><li>Check inlet filter and discharge valve for blockage.</li><li>Inspect bearing noise, leakage and coupling alignment.</li><li>Verify motor current and temperature against its manual.</li></ul></div>
          <div class="repair-card"><h4>3. Repair action</h4><p id="repairAction2">Clean the filter and restore flow if blocked; replace damaged seals or bearings only after technician confirmation.</p></div>
          <div class="repair-card"><h4>4. Parts / tools to prepare</h4><p id="repairParts2">Correct pump seal and bearing kit, filter element, alignment tool, thermometer and vibration meter.</p></div>
        </div>
        <div class="repair-note" id="repairSafety2"><b>Safety first:</b> Isolate electrical power, apply lockout/tagout, release pressure and verify zero energy before inspection. Work must be performed by an authorised technician.</div>
      </div>
    </div>
  </section>
  <article class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i>▣</i>Machine Health Trend</div><select class="select" id="period2" onchange="updateHealthBars2(this.value)"><option value="24">24 Hours</option><option value="12">12 Hours</option><option value="6">6 Hours</option></select></div>
    <div class="health-bars" id="healthBars2">
      <div class="health-row"><span>CNC Machine</span><div class="track"><div class="fill blue" style="width:96%"></div></div><b>96%</b></div>
      <div class="health-row"><span>Conveyor Belt</span><div class="track"><div class="fill green" style="width:93%"></div></div><b>93%</b></div>
      <div class="health-row"><span>Air Compressor</span><div class="track"><div class="fill orange" style="width:78%"></div></div><b>78%</b></div>
      <div class="health-row"><span>Water Pump</span><div class="track"><div class="fill purple" style="width:65%"></div></div><b>65%</b></div>
    </div>
  </article>
</div>

<!-- ═══ PAGE: ANALYTICS ══════════════════════════════════════════════════ -->
<div id="page-analytics" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">Telemetry Intelligence</div>
    <h2>⌁ Real-Time Analytics</h2>
    <p>Live sensor readings, telemetry visualizations, and edge diagnostics across the factory fleet.</p>
  </div>
  <section class="content-grid" style="grid-template-columns:1fr">
    <article class="panel" id="analytics2">
      <div class="panel-head">
        <div class="panel-title"><i>⌁</i>Real-Time Monitor</div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="speed-pill" onclick="toggleTelemetrySpeed()" id="speedToggle2" title="Click to change rate">⚡ 1s Fast</span>
          <span id="telemetrySource2" style="font-size:10px;color:var(--green);cursor:pointer" onclick="toggleTelemetrySimulation()" title="Click to pause/resume">● Live</span>
        </div>
      </div>
      <div class="monitor-grid">
        <div class="metric temp"><div class="symbol">♨</div><strong id="metricTemp2">72.0°C</strong><small>Temperature</small></div>
        <div class="metric vib"><div class="symbol">∿</div><strong id="metricVib2">2.1</strong><small>Vibration mm/s</small></div>
        <div class="metric press"><div class="symbol">✣</div><strong id="metricPress2">4.8</strong><small>Pressure bar</small></div>
        <div class="metric rpm"><div class="symbol">✧</div><strong id="metricRpm2">1450</strong><small>RPM</small></div>
      </div>
      <div class="chart-legend"><span><i class="legend-dot" style="background:var(--amber)"></i>Temperature</span><span><i class="legend-dot" style="background:var(--blue)"></i>Vibration</span></div>
      <div class="bar-chart" id="sensorBarChart2" aria-label="Temperature and vibration readings">
        <div class="bar-group"><div class="bar orange" style="height:56%"></div><div class="bar blue" style="height:38%"></div><span class="bar-label">9 AM</span></div>
        <div class="bar-group"><div class="bar orange" style="height:72%"></div><div class="bar blue" style="height:48%"></div><span class="bar-label">10 AM</span></div>
        <div class="bar-group"><div class="bar orange" style="height:62%"></div><div class="bar blue" style="height:51%"></div><span class="bar-label">11 AM</span></div>
        <div class="bar-group"><div class="bar orange" style="height:69%"></div><div class="bar blue" style="height:44%"></div><span class="bar-label">12 PM</span></div>
        <div class="bar-group"><div class="bar orange" style="height:58%"></div><div class="bar blue" style="height:40%"></div><span class="bar-label">1 PM</span></div>
        <div class="bar-group"><div class="bar orange" style="height:74%"></div><div class="bar blue" style="height:52%"></div><span class="bar-label">2 PM</span></div>
        <div class="bar-group"><div class="bar orange" style="height:65%"></div><div class="bar blue" style="height:46%"></div><span class="bar-label">Now</span></div>
      </div>
    </article>
  </section>
  <div class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--cyan)">⇌</i>Edge Diagnostics Bus</div><span style="font-size:10px;color:var(--green)">● Active</span></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:8px">
      <div class="modal-card"><h5>EDGE BROKER</h5><strong>Connected</strong><small style="color:var(--green)">Zero packet loss</small></div>
      <div class="modal-card"><h5>POLL INTERVAL</h5><strong id="pollIntervalDisplay">1000ms</strong><small style="color:#8fa9c6">Sensor refresh rate</small></div>
      <div class="modal-card"><h5>DATA POINTS</h5><strong>5 Channels</strong><small style="color:#8fa9c6">Temp · Vib · Press · RPM · Status</small></div>
    </div>
  </div>
</div>

<!-- ═══ PAGE: ALERTS ═════════════════════════════════════════════════════ -->
<div id="page-alerts" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">System Notifications</div>
    <h2>♧ Active Alerts</h2>
    <p>Real-time fault detection and anomaly notifications across all monitored machinery.</p>
  </div>
  <div style="display:flex;justify-content:flex-end;margin-bottom:14px">
    <button class="btn secondary" onclick="acknowledgeAllAlerts()" style="font-size:11px">✓ Acknowledge All Alerts</button>
  </div>
  <section class="panel">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--red)">♧</i>Active System Alerts</div><span style="font-size:11px;color:var(--red)">3 Unresolved</span></div>
    <div style="display:grid;gap:10px;margin-top:8px">
      <div style="background:#280f15;border:1px solid #731e2a;border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <span style="color:#ff5f6d;font-weight:700;font-size:12px">● CRITICAL — Water Pump #M-004</span>
          <div style="font-size:11px;color:#e8b0b8;margin-top:6px">Bearing temperature 86.4°C exceeds 85°C threshold. Risk of seal seizure and unplanned downtime. Immediate inspection required.</div>
        </div>
        <time style="font-size:10px;color:#c97f8c;white-space:nowrap;margin-left:14px">01:15 PM</time>
      </div>
      <div style="background:#261b0c;border:1px solid #734812;border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <span style="color:#ffc15b;font-weight:700;font-size:12px">⚠ WARNING — Conveyor Belt #M-002</span>
          <div style="font-size:11px;color:#e8d1aa;margin-top:6px">Vibration sensor detecting 2.8 mm/s radial oscillation on primary roller drive. Schedule inspection before next shift.</div>
        </div>
        <time style="font-size:10px;color:#c99d63;white-space:nowrap;margin-left:14px">12:40 PM</time>
      </div>
      <div style="background:#0b213b;border:1px solid #144f80;border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:flex-start">
        <div>
          <span style="color:#42baff;font-weight:700;font-size:12px">ⓘ INFORMATION — CNC Machine #M-001</span>
          <div style="font-size:11px;color:#b2d9f8;margin-top:6px">Routine lubrication and spindle calibration scheduled for shift changeover at 03:00 PM. No action required.</div>
        </div>
        <time style="font-size:10px;color:#78a6cb;white-space:nowrap;margin-left:14px">11:30 AM</time>
      </div>
    </div>
  </section>
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:#9db4cc">▤</i>Historical Anomaly Log</div></div>
    <table class="log-table">
      <thead><tr><th>Time</th><th>Machine</th><th>Event</th><th>Severity</th><th>Resolved</th></tr></thead>
      <tbody>
        <tr><td>Yesterday 11:42 PM</td><td>Water Pump #M-004</td><td>Overtemperature warning</td><td><span class="status critical">Critical</span></td><td style="color:var(--amber)">Pending</td></tr>
        <tr><td>Yesterday 09:15 PM</td><td>Air Compressor #M-003</td><td>Vibration harmonic detected</td><td><span class="status warn">Warning</span></td><td style="color:var(--green)">Resolved</td></tr>
        <tr><td>Nov 11, 2:30 PM</td><td>CNC Machine #M-001</td><td>Lubrication cycle completed</td><td><span class="status ok">Info</span></td><td style="color:var(--green)">Resolved</td></tr>
        <tr><td>Nov 10, 8:00 AM</td><td>Conveyor Belt #M-002</td><td>Belt tracking misalignment</td><td><span class="status warn">Warning</span></td><td style="color:var(--green)">Resolved</td></tr>
      </tbody>
    </table>
  </section>
</div>

<!-- ═══ PAGE: REPORTS ════════════════════════════════════════════════════ -->
<div id="page-reports" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">Operational Intelligence</div>
    <h2>▤ Operational Reports</h2>
    <p>Plant KPIs, maintenance logs, OEE analytics and CSV export for all production assets.</p>
  </div>
  <div class="kpi-grid">
    <div class="kpi-card"><strong>4,210 hrs</strong><span>MTBF (Mean Time Between Failures)</span><small>↑ Exceeding SLA baseline</small></div>
    <div class="kpi-card"><strong>99.4%</strong><span>Plant Availability</span><small>↑ Target: 98.5%</small></div>
    <div class="kpi-card"><strong>88.2%</strong><span>OEE Score</span><small style="color:#60c8ff">World-class threshold</small></div>
    <div class="kpi-card"><strong>18.5 hrs</strong><span>Downtime Prevented</span><small>≈ $24,500 saved</small></div>
  </div>
  <section class="panel">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--amber)">▤</i>Recent Maintenance Logs</div></div>
    <table class="log-table">
      <thead><tr><th>Date</th><th>Machine</th><th>Activity</th><th>Technician</th><th>Status</th></tr></thead>
      <tbody>
        <tr><td>2026-11-13</td><td>Water Pump #M-004</td><td>Overtemperature investigation</td><td>T. Ramesh</td><td><span class="status critical">In Progress</span></td></tr>
        <tr><td>2026-11-12</td><td>Conveyor Belt #M-002</td><td>Vibration harmonic diagnostic</td><td>K. Patel</td><td><span class="status warn">Scheduled</span></td></tr>
        <tr><td>2026-11-10</td><td>CNC Machine #M-001</td><td>Lubrication &amp; spindle calibration</td><td>S. Kumar</td><td><span class="status ok">Completed</span></td></tr>
        <tr><td>2026-11-08</td><td>Air Compressor #M-003</td><td>Belt tension &amp; bearing inspection</td><td>T. Ramesh</td><td><span class="status ok">Completed</span></td></tr>
        <tr><td>2026-11-05</td><td>Conveyor Belt #M-002</td><td>Belt tracking realignment</td><td>K. Patel</td><td><span class="status ok">Completed</span></td></tr>
      </tbody>
    </table>
  </section>
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--green)">⇩</i>Report Export</div></div>
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0">
      <div>
        <div style="font-size:13px;font-weight:600;margin-bottom:4px">Machine Predictive Maintenance Report</div>
        <div style="font-size:11px;color:#9db4cc">Full fleet data: status, health, temperature, vibration, last inspection dates.</div>
      </div>
      <button class="btn" onclick="downloadReport()">Download CSV Export ↓</button>
    </div>
  </section>
</div>

<!-- ═══ PAGE: SETTINGS ═══════════════════════════════════════════════════ -->
<div id="page-settings" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">System Configuration</div>
    <h2>☷ Production API &amp; Settings</h2>
    <p>Configure webhook endpoints, polling intervals, and backend synchronization preferences.</p>
  </div>
  <section class="panel">
    <div class="panel-head"><div class="panel-title"><i>☷</i>Webhook Configuration</div></div>
    <div style="display:grid;gap:14px;margin-top:8px">
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Production Webhook Endpoint</label>
        <input id="settingWebhookPage" type="text" value="https://api.agents.snsihub.ai/webhook/0210ba9a-3b98-49bf-9a32-6a0f13fd467b" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:11px;font-size:12px" />
        <small style="font-size:10px;color:#8fa9c6;display:block;margin-top:5px">Connected via HTTP POST to SNS Hub / MAINTAIN AI Multi-Agent Pipeline</small>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:end">
        <div>
          <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Background Polling Interval</label>
          <select id="settingPollIntervalPage" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
            <option value="15000">15 Seconds</option>
            <option value="30000" selected>30 Seconds (Recommended)</option>
            <option value="60000">60 Seconds</option>
          </select>
        </div>
        <div style="display:flex;align-items:center;gap:10px;padding-bottom:2px">
          <input type="checkbox" id="settingAutoSyncPage" style="accent-color:#20baff;width:17px;height:17px;cursor:pointer">
          <label for="settingAutoSyncPage" style="font-size:12px;color:#c0d3e8;cursor:pointer">Enable Periodic Polling</label>
        </div>
      </div>
      <div style="background:#0a1e34;border:1px solid #1c3c5e;border-radius:10px;padding:14px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <span style="font-size:12px">Backend Status: </span>
            <span id="settingsPageStatusText" style="font-weight:700;color:var(--green)">Connected</span>
          </div>
          <button class="btn secondary" style="font-size:11px;padding:8px 14px" onclick="testBackendFromSettingsPage()">Test Connection</button>
        </div>
        <div id="settingsPageTestResult" style="margin-top:8px;font-size:11px;color:#9ebcd8">Endpoint ready for requests.</div>
      </div>
      <div style="display:flex;gap:10px;justify-content:flex-end">
        <button class="btn" onclick="saveSettingsPage()">Save Configuration</button>
        <button class="btn secondary" onclick="syncWithSNSBackend()">Test Sync Now</button>
      </div>
    </div>
  </section>
</div>

<!-- ═══ PAGE: HELP ════════════════════════════════════════════════════════ -->
<div id="page-help" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">Documentation &amp; Support</div>
    <h2>ⓘ Help &amp; Documentation</h2>
    <p>Guides, safety protocols, and technician support resources for the MACHINA AI platform.</p>
  </div>
  <div class="help-grid">
    <div class="panel">
      <div class="panel-head"><div class="panel-title"><i>▥</i>Machine Fleet Guide</div></div>
      <p style="font-size:11px;color:#a9bed5;line-height:1.65;margin:10px 0">Click any row in the Machine Overview table to instantly load the asset's repair procedure, recommended checks, and parts requirements. Use the timeframe selector to view 24h, 7-day, or 30-day activity.</p>
    </div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title"><i>⌁</i>Dual Bar Chart Guide</div></div>
      <p style="font-size:11px;color:#a9bed5;line-height:1.65;margin:10px 0">The Analytics bar chart displays paired <b>Temperature (°C, orange)</b> and <b>Vibration velocity (mm/s, blue)</b> across hourly buckets. The last bar updates live from the telemetry simulator.</p>
    </div>
    <div class="panel">
      <div class="panel-head"><div class="panel-title"><i style="color:var(--amber)">⚡</i>Speed &amp; Telemetry Controls</div></div>
      <p style="font-size:11px;color:#a9bed5;line-height:1.65;margin:10px 0">Click the <b>⚡ Speed Pill</b> in the Analytics panel to cycle: <b>1s Fast → 0.5s Turbo → 2s Normal</b>. Click the <b>● Live</b> badge to pause/resume telemetry. Press <code style="background:#142d4a;padding:2px 6px;border-radius:4px">Esc</code> to close any modal.</p>
    </div>
    <div class="panel tip">
      <div class="panel-head"><div class="panel-title"><i style="color:var(--amber)">🛡</i>LOTO Safety Protocol</div></div>
      <p style="font-size:11px;color:#c2d2e2;line-height:1.65;margin:10px 0 14px">Before servicing any machine, complete the mandatory 6-step Lockout / Tagout checklist to verify zero energy state. All 6 items must be certified before authorizing work.</p>
      <button class="btn" onclick="openSafetyModal()" style="font-size:11px">Launch Safety Checklist →</button>
    </div>
  </div>
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--cyan)">◉</i>Technician Support Dispatch</div></div>
    <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0">
      <div>
        <div style="font-size:13px;font-weight:600;margin-bottom:4px">Emergency Maintenance Team</div>
        <div style="font-size:11px;color:#9db4cc">Dispatch a technician for immediate on-site inspection or schedule a preventive maintenance visit.</div>
      </div>
      <button class="btn" onclick="openSupportModal()" style="white-space:nowrap">Contact Support →</button>
    </div>
  </section>
</div>

'@

# Insert new pages before the Modal block
$html = $html -replace '(<!-- Modal Dialogs -->)', "$newPages`$1"

# ── 8. Replace the old scroll-based navigation JS with multi-page routing ─────────
$oldNavJS = @'
// Sidebar smooth navigation without hash jump or redirect
function navigateSidebar(e, sectionId) {
  if (e) e.preventDefault();
  
  // 1. Update active tab indicator in sidebar
  const navLinks = document.querySelectorAll('.nav a');
  navLinks.forEach(a => a.classList.remove('active'));
  const targetLink = e ? (e.currentTarget || e.target.closest('a')) : null;
  if (targetLink) {
    targetLink.classList.add('active');
  }

  // 2. Smooth scrolling without URL hash redirect
  if (sectionId === 'dashboard') {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Dashboard Overview');
  } else if (sectionId === 'machines') {
    const el = document.getElementById('machines');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.style.transition = 'box-shadow 0.4s ease, border-color 0.4s ease';
      el.style.boxShadow = '0 0 24px rgba(32, 186, 255, 0.5)';
      el.style.borderColor = 'var(--cyan)';
      setTimeout(() => {
        el.style.boxShadow = '';
        el.style.borderColor = '';
      }, 1600);
      showToast('Machine Overview');
    }
  } else if (sectionId === 'analytics') {
    const el = document.getElementById('analytics');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.style.transition = 'box-shadow 0.4s ease, border-color 0.4s ease';
      el.style.boxShadow = '0 0 24px rgba(32, 186, 255, 0.5)';
      el.style.borderColor = 'var(--cyan)';
      setTimeout(() => {
        el.style.boxShadow = '';
        el.style.borderColor = '';
      }, 1600);
      showToast('Real-Time Monitor & Analytics');
    }
  }
}

// Automatically sync sidebar active tab on scroll
window.addEventListener('scroll', () => {
  const scrollPos = window.scrollY || window.pageYOffset;
  const machinesEl = document.getElementById('machines');
  const analyticsEl = document.getElementById('analytics');
  const navLinks = document.querySelectorAll('.nav a');
  
  if (!machinesEl || !analyticsEl || !navLinks.length) return;
  
  const mTop = machinesEl.offsetTop - 140;
  const aTop = analyticsEl.offsetTop - 140;
  
  navLinks.forEach(a => a.classList.remove('active'));
  if (scrollPos >= aTop) {
    if (navLinks[2]) navLinks[2].classList.add('active'); // Analytics
  } else if (scrollPos >= mTop) {
    if (navLinks[1]) navLinks[1].classList.add('active'); // Machines
  } else {
    if (navLinks[0]) navLinks[0].classList.add('active'); // Dashboard
  }
}, { passive: true });
'@

$newNavJS = @'
// ─── Multi-Page Router ─────────────────────────────────────────────────────────
const PAGES = ['dashboard','machines','analytics','alerts','reports','settings','help'];

function navigateTo(pageId, e) {
  if (e) e.preventDefault();
  if (!PAGES.includes(pageId)) pageId = 'dashboard';

  // Hide all pages
  PAGES.forEach(id => {
    const el = document.getElementById('page-' + id);
    if (el) el.style.display = 'none';
  });

  // Show target page
  const target = document.getElementById('page-' + pageId);
  if (target) { target.style.display = 'block'; window.scrollTo(0,0); }

  // Update sidebar active state
  document.querySelectorAll('.nav a').forEach(a => a.classList.remove('active'));
  const navLink = document.getElementById('nav-' + pageId);
  if (navLink) navLink.classList.add('active');

  // Update browser history
  history.pushState({ page: pageId }, '', '#' + pageId);

  // Sync Analytics page metric displays
  if (pageId === 'analytics') {
    const t2 = document.getElementById('metricTemp2');
    const v2 = document.getElementById('metricVib2');
    const p2 = document.getElementById('metricPress2');
    const r2 = document.getElementById('metricRpm2');
    const t1 = document.getElementById('metricTemp');
    const v1 = document.getElementById('metricVib');
    const p1 = document.getElementById('metricPress');
    const r1 = document.getElementById('metricRpm');
    if (t1&&t2) t2.textContent = t1.textContent;
    if (v1&&v2) v2.textContent = v1.textContent;
    if (p1&&p2) p2.textContent = p1.textContent;
    if (r1&&r2) r2.textContent = r1.textContent;
    const pi = document.getElementById('pollIntervalDisplay');
    if (pi) pi.textContent = telemetrySpeed + 'ms';
    const st2 = document.getElementById('speedToggle2');
    const st1 = document.getElementById('speedToggle');
    if (st1&&st2) st2.textContent = st1.textContent;
    const ts2 = document.getElementById('telemetrySource2');
    const ts1 = document.getElementById('telemetrySource');
    if (ts1&&ts2) { ts2.textContent = ts1.textContent; ts2.style.color = ts1.style.color; }
  }

  // Sync Settings page values
  if (pageId === 'settings') {
    const url = typeof ENV_CONFIG !== 'undefined' ? ENV_CONFIG.getWebhookUrl() : (localStorage.getItem('machina_webhook_url') || 'https://api.agents.snsihub.ai/webhook/0210ba9a-3b98-49bf-9a32-6a0f13fd467b');
    const poll = typeof ENV_CONFIG !== 'undefined' ? ENV_CONFIG.getPollInterval() : 30000;
    const auto = localStorage.getItem('machina_auto_sync_enabled') === 'true';
    const urlEl = document.getElementById('settingWebhookPage');
    const pollEl = document.getElementById('settingPollIntervalPage');
    const autoEl = document.getElementById('settingAutoSyncPage');
    const statusEl = document.getElementById('settingsPageStatusText');
    if (urlEl) urlEl.value = url;
    if (pollEl) pollEl.value = String(poll);
    if (autoEl) autoEl.checked = auto;
    if (statusEl && typeof MachinaApi !== 'undefined') statusEl.textContent = MachinaApi.status;
  }

  showToast(pageId.charAt(0).toUpperCase() + pageId.slice(1));
}

// Handle browser Back/Forward buttons
window.addEventListener('popstate', function(e) {
  const pageId = (e.state && e.state.page) || window.location.hash.replace('#','') || 'dashboard';
  navigateTo(pageId, null);
  history.replaceState({ page: pageId }, '', '#' + pageId);
});

// On first load – navigate to hash or default dashboard
document.addEventListener('DOMContentLoaded', function() {
  const hash = window.location.hash.replace('#','') || 'dashboard';
  navigateTo(PAGES.includes(hash) ? hash : 'dashboard', null);
});

// Also run immediately (for non-deferred scripts)
(function() {
  const hash = window.location.hash.replace('#','') || 'dashboard';
  navigateTo(PAGES.includes(hash) ? hash : 'dashboard', null);
})();
'@

# Escape special chars for PowerShell replace
$escapedOld = [regex]::Escape($oldNavJS)
$html = $html.Replace($oldNavJS, $newNavJS)

# ── 9. Add Machines-page JS helpers ────────────────────────────────────────────
$machinesJS = @'

// ── Machines page helpers ──────────────────────────────────────────────────────
function selectMachineRow2(id) {
  document.querySelectorAll('#machineTable2 tbody tr').forEach(tr =>
    tr.classList.toggle('selected', tr.getAttribute('data-id') === id));
  const sel = document.getElementById('repairMachine2');
  if (sel) { sel.value = id; renderRepairGuide2(); }
}

function renderRepairGuide2() {
  const id = (document.getElementById('repairMachine2') || {}).value || 'pump';
  const g = repairGuides[id];
  if (!g) return;
  const status = document.getElementById('repairStatus2');
  if (status) { status.textContent = g.status; status.className = 'repair-status ' + g.cls; }
  const summary = document.getElementById('repairSummary2');
  if (summary) summary.textContent = g.summary;
  const cause = document.getElementById('repairCause2');
  if (cause) cause.textContent = g.cause;
  const checks = document.getElementById('repairChecks2');
  if (checks) checks.innerHTML = g.checks.map(x => `<li>${x}</li>`).join('');
  const action = document.getElementById('repairAction2');
  if (action) action.textContent = g.action;
  const parts = document.getElementById('repairParts2');
  if (parts) parts.textContent = g.parts;
  const safety = document.getElementById('repairSafety2');
  if (safety) safety.innerHTML = '<b>Safety first:</b> ' + g.safety.replace(/^Safety first:\s*/, '');
}

function updateHealthBars2(v) {
  const rows = [['CNC Machine', 96,'blue'],['Conveyor Belt', 93,'green'],['Air Compressor', 78,'orange'],['Water Pump', 65,'purple']];
  const scale = v==='6'?[98,95,82,70]:v==='12'?[97,94,80,68]:[96,93,78,65];
  const hb = document.getElementById('healthBars2');
  if (hb) hb.innerHTML = rows.map((r,i)=>`<div class="health-row"><span>${r[0]}</span><div class="track"><div class="fill ${r[2]}" style="width:${scale[i]}%"></div></div><b>${scale[i]}%</b></div>`).join('');
}

// ── Settings page helpers ─────────────────────────────────────────────────────
async function testBackendFromSettingsPage() {
  const resultEl = document.getElementById('settingsPageTestResult');
  if (!resultEl) return;
  resultEl.textContent = 'Testing production endpoint…';
  const urlEl = document.getElementById('settingWebhookPage');
  if (urlEl && typeof ENV_CONFIG !== 'undefined') ENV_CONFIG.setWebhookUrl(urlEl.value.trim());
  const res = await MachinaApi.sync();
  if (res.success) {
    resultEl.innerHTML = '<span style="color:var(--green)">✓ Connected. Real backend data received.</span>';
  } else {
    resultEl.innerHTML = `<span style="color:var(--red)">✗ Error: ${res.error}</span>`;
  }
}

function saveSettingsPage() {
  const urlEl = document.getElementById('settingWebhookPage');
  const pollEl = document.getElementById('settingPollIntervalPage');
  const autoEl = document.getElementById('settingAutoSyncPage');
  if (!urlEl || !pollEl || !autoEl) return;
  const url = urlEl.value.trim();
  const pollVal = parseInt(pollEl.value, 10);
  const autoSync = autoEl.checked;
  if (typeof ENV_CONFIG !== 'undefined') {
    if (url) ENV_CONFIG.setWebhookUrl(url);
    ENV_CONFIG.setPollInterval(pollVal);
  }
  localStorage.setItem('machina_auto_sync_enabled', autoSync ? 'true' : 'false');
  if (autoSync) { MachinaApi.startPolling(null, pollVal); } else { MachinaApi.stopPolling(); }
  showToast('Settings saved successfully');
}

// Keep analytics page metric elements in sync with live telemetry
const _origRunTick = runTelemetryTick;
function runTelemetryTick() {
  _origRunTick();
  const t2 = document.getElementById('metricTemp2');
  const v2 = document.getElementById('metricVib2');
  const p2 = document.getElementById('metricPress2');
  const r2 = document.getElementById('metricRpm2');
  if (metricTempEl && t2) t2.textContent = metricTempEl.textContent;
  if (metricVibEl && v2) v2.textContent = metricVibEl.textContent;
  if (metricPressEl && p2) p2.textContent = metricPressEl.textContent;
  if (metricRpmEl && r2) r2.textContent = metricRpmEl.textContent;
  // Also update bar chart on analytics page
  const bc2 = document.getElementById('sensorBarChart2');
  if (bc2) {
    const lastGroup = bc2.querySelectorAll('.bar-group:last-child .bar');
    if (lastGroup.length >= 2 && lastBarGroupBars.length >= 2) {
      lastGroup[0].style.height = lastBarGroupBars[0].style.height;
      lastGroup[1].style.height = lastBarGroupBars[1].style.height;
    }
  }
}
'@

# Insert before the closing </script> of the last script block
$html = $html -replace '(// Initialise API events after DOM \+ scripts are ready)', "$machinesJS`n`$1"

# Save the transformed file
$html | Out-File -FilePath "C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html" -Encoding UTF8
Write-Host "TRANSFORM COMPLETE"
