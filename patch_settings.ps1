# Step 1: Read the file
$file = 'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)
Write-Host "File loaded: $($content.Length) bytes"

# ===========================================================================
# PART A: Replace Settings Page (lines 739-819)
# ===========================================================================
$oldSettings = @'
<!-- --- PAGE: SETTINGS --------------------------------------------------- -->
<div id="page-settings" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">System Configuration</div>
    <h2>? Production API &amp; Settings</h2>
    <p>Configure webhook endpoints, polling intervals, and backend synchronization preferences.</p>
  </div>'@

$newSettings = @'
<!-- --- PAGE: SETTINGS --------------------------------------------------- -->
<div id="page-settings" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">Application Configuration</div>
    <h2>? Application Settings</h2>
    <p>Manage your MACHINA AI platform preferences, sensor defaults, alert thresholds, and display options.</p>
  </div>
  <!-- App Info -->
  <section class="panel">
    <div class="panel-head"><div class="panel-title"><i>??</i>Application Information</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px">
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Plant / Facility Name</label>
        <input id="settingPlantName" type="text" value="MACHINA Industrial Plant — Unit Alpha" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:11px;font-size:12px" />
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Company / Organization</label>
        <input id="settingCompanyName" type="text" value="MACHINA Industries Pvt. Ltd." style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:11px;font-size:12px" />
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Application Version</label>
        <input type="text" value="v2.0 Production — Build 2026.11" readonly style="width:100%;background:#07162a;border:1px solid #0f2e4a;color:#6a9ec4;border-radius:9px;padding:11px;font-size:12px;cursor:not-allowed" />
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Timezone</label>
        <select id="settingTimezone" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:11px;font-size:12px">
          <option value="IST" selected>IST — Asia/Kolkata (UTC+5:30)</option>
          <option value="UTC">UTC (Universal Coordinated Time)</option>
          <option value="EST">EST — America/New_York (UTC-5)</option>
          <option value="PST">PST — America/Los_Angeles (UTC-8)</option>
          <option value="CET">CET — Europe/Berlin (UTC+1)</option>
          <option value="SGT">SGT — Asia/Singapore (UTC+8)</option>
        </select>
      </div>
    </div>
    <div style="margin-top:12px;text-align:right">
      <button class="btn" style="font-size:11px" onclick="saveAppSettings()">?? Save Application Info</button>
    </div>
  </section>

  <!-- Sensor Connection Defaults -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i>??</i>Sensor Connection Settings</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px">
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Default Sampling Rate</label>
        <select id="settingDefaultSampling" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
          <option value="100ms">100ms (High-Speed Turbo)</option>
          <option value="500ms">500ms (Real-Time Dynamic)</option>
          <option value="1s" selected>1s (Standard Industrial)</option>
          <option value="5s">5s (Continuous Monitoring)</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Default Protocol</label>
        <select id="settingDefaultProtocol" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
          <option value="MQTT" selected>MQTT Industrial Broker (TLS)</option>
          <option value="Modbus TCP">Modbus TCP/IP</option>
          <option value="OPC-UA">OPC-UA Binary Node</option>
          <option value="HTTP Webhook">REST API / Webhook</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Gateway Broker / IP Address</label>
        <input id="settingGatewayIP" type="text" value="tcp://192.168.1.50:1883" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px" />
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Sensor Heartbeat Interval</label>
        <select id="settingHeartbeat" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
          <option value="10">Every 10 seconds</option>
          <option value="30" selected>Every 30 seconds</option>
          <option value="60">Every 60 seconds</option>
        </select>
      </div>
      <div style="display:flex;align-items:center;gap:10px;padding-top:8px">
        <input type="checkbox" id="settingAutoReconnect" checked style="accent-color:#20baff;width:17px;height:17px;cursor:pointer">
        <label for="settingAutoReconnect" style="font-size:12px;color:#c0d3e8;cursor:pointer">Auto-reconnect disconnected sensors</label>
      </div>
      <div style="display:flex;align-items:center;gap:10px;padding-top:8px">
        <input type="checkbox" id="settingSimulateOffline" style="accent-color:#20baff;width:17px;height:17px;cursor:pointer">
        <label for="settingSimulateOffline" style="font-size:12px;color:#c0d3e8;cursor:pointer">Simulate offline mode (disable live telemetry)</label>
      </div>
    </div>
    <div style="margin-top:12px;text-align:right">
      <button class="btn" style="font-size:11px" onclick="saveSensorSettings()">?? Save Sensor Settings</button>
    </div>
  </section>

  <!-- Alert Preferences -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--red)">??</i>Alert &amp; Notification Preferences</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px">
      <div style="display:flex;align-items:center;gap:10px">
        <input type="checkbox" id="settingCriticalAlerts" checked style="accent-color:#ff4d5d;width:17px;height:17px;cursor:pointer">
        <label for="settingCriticalAlerts" style="font-size:12px;color:#c0d3e8;cursor:pointer">Enable Critical Alerts (threshold exceeded)</label>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <input type="checkbox" id="settingWarningAlerts" checked style="accent-color:#ffad28;width:17px;height:17px;cursor:pointer">
        <label for="settingWarningAlerts" style="font-size:12px;color:#c0d3e8;cursor:pointer">Enable Warning Alerts (approaching threshold)</label>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <input type="checkbox" id="settingInfoAlerts" checked style="accent-color:#20baff;width:17px;height:17px;cursor:pointer">
        <label for="settingInfoAlerts" style="font-size:12px;color:#c0d3e8;cursor:pointer">Enable Informational Alerts</label>
      </div>
      <div style="display:flex;align-items:center;gap:10px">
        <input type="checkbox" id="settingAlertSound" style="accent-color:#20baff;width:17px;height:17px;cursor:pointer">
        <label for="settingAlertSound" style="font-size:12px;color:#c0d3e8;cursor:pointer">Play sound on Critical Alert</label>
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Alert Auto-Dismiss Timer</label>
        <select id="settingAlertDismiss" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
          <option value="0">Never auto-dismiss</option>
          <option value="10000">After 10 seconds</option>
          <option value="30000" selected>After 30 seconds</option>
          <option value="60000">After 60 seconds</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Email Notification Recipient</label>
        <input id="settingEmailAlert" type="email" placeholder="admin@plant.com" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px" />
      </div>
    </div>
    <div style="margin-top:12px;text-align:right">
      <button class="btn" style="font-size:11px" onclick="saveAlertSettings()">?? Save Alert Preferences</button>
    </div>
  </section>

  <!-- Display Preferences -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i>???</i>Display &amp; Units Preferences</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:8px">
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Temperature Unit</label>
        <select id="settingTempUnit" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
          <option value="C" selected>°Celsius</option>
          <option value="F">°Fahrenheit</option>
          <option value="K">Kelvin</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Pressure Unit</label>
        <select id="settingPressUnit" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
          <option value="bar" selected>Bar</option>
          <option value="psi">PSI</option>
          <option value="kPa">kPa</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Date &amp; Time Format</label>
        <select id="settingDateFmt" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
          <option value="DD/MM/YYYY HH:mm" selected>DD/MM/YYYY HH:mm (24h)</option>
          <option value="MM/DD/YYYY hh:mm a">MM/DD/YYYY hh:mm AM/PM</option>
          <option value="YYYY-MM-DD HH:mm">ISO 8601</option>
        </select>
      </div>
      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Telemetry Refresh Speed</label>
        <select id="settingTelemetrySpeed" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px" onchange="startTelemetryTimer(parseInt(this.value))">
          <option value="500">0.5s Turbo</option>
          <option value="1000" selected>1s Fast (Default)</option>
          <option value="2000">2s Normal</option>
          <option value="5000">5s Slow</option>
        </select>
      </div>
    </div>
    <div style="margin-top:12px;text-align:right">
      <button class="btn" style="font-size:11px" onclick="saveDisplaySettings()">?? Save Display Settings</button>
    </div>
  </section>

  <!-- Data & Export -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--green)">?</i>Data Management &amp; Export</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px">
      <button class="btn" style="font-size:11px" onclick="downloadReport()">? Export Machine CSV</button>
      <button class="btn secondary" style="font-size:11px" onclick="backupSettingsJSON()">? Backup Settings JSON</button>
      <button class="btn secondary" style="font-size:11px;color:var(--amber)" onclick="if(confirm('Clear all local cache data? This cannot be undone.')) { localStorage.clear(); showToast('? Local cache cleared.'); }">?? Clear Local Cache</button>
    </div>
    <div style="margin-top:10px;font-size:11px;color:#6a9ec4;text-align:center">Local app data is stored securely in your browser. No sensitive keys are transmitted to third parties.</div>
  </section>

  <!-- Advanced API Settings (collapsible) -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head" style="cursor:pointer" onclick="document.getElementById('advApiPanel').style.display = document.getElementById('advApiPanel').style.display==='none'?'block':'none'">
      <div class="panel-title"><i>??</i>Advanced Backend Connections</div>
      <span style="font-size:11px;color:#5a8db0">? Click to expand</span>
    </div>
    <div id="advApiPanel" style="display:none;padding-top:12px">
      <div style="display:grid;gap:12px">
        <div>
          <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">SNS Hub Webhook Endpoint</label>
          <input id="settingWebhookPage" type="text" value="https://api.agents.snsihub.ai/webhook/0210ba9a-3b98-49bf-9a32-6a0f13fd467b" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:11px" />
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div>
            <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Supabase Project URL</label>
            <input id="settingSupabaseUrl" type="text" placeholder="https://your-project.supabase.co" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:11px" />
          </div>
          <div>
            <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Supabase Anon Key</label>
            <input id="settingSupabaseKey" type="password" placeholder="eyJ..." style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:11px" />
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div>
            <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Groq API Key</label>
            <input id="settingGroqKey" type="password" value="YOUR_GROQ_API_KEY_HERE" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:11px" />
          </div>
          <div>
            <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:6px">Active AI Model</label>
            <select id="settingGroqModel" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:9px;font-size:11px">
              <option value="qwen/qwen3.8-27b" selected>Qwen 3.8 27B (Recommended)</option>
              <option value="openai/gpt-oss-120b">GPT OSS 120B (Deep Reasoning)</option>
              <option value="openai/gpt-oss-20b">GPT OSS 20B (Lightweight)</option>
            </select>
          </div>
        </div>
        <div style="display:flex;gap:10px;justify-content:flex-end">
          <button class="btn secondary" style="font-size:11px" onclick="testSupabaseConnection()">Test Supabase</button>
          <button class="btn secondary" style="font-size:11px" onclick="testGroqFromSettings()">Test Groq AI</button>
          <button class="btn" style="font-size:11px" onclick="saveSupabaseSettings(); saveGroqSettings();">Save API Settings</button>
        </div>
      </div>
    </div>
  </section>
</div>'@

if ($content.Contains($oldSettings)) {
    $content = $content.Replace($oldSettings, $newSettings)
    Write-Host "Settings page replaced OK"
} else {
    Write-Host "WARN: Settings page old marker not found — trying partial match"
    # Try alternate
    $altOld = '<div id="page-settings" class="page" style="display:none">' + "`r`n  <div class=`"page-banner`">"
    if ($content.Contains('<div id="page-settings"')) {
        Write-Host "Settings div found in file"
    }
}

[System.IO.File]::WriteAllText($file, $content, [System.Text.Encoding]::UTF8)
Write-Host "Written: $((Get-Item $file).Length) bytes"
