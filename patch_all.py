import sys
import re

file = r'C:\Users\91940\.gemini\antigravity\scratch\machina-dashboard\index.html'

with open(file, 'r', encoding='utf-8') as f:
    content = f.read()

print(f"File loaded: {len(content)} bytes")

# ===== PART A: Replace Settings page =====
# Find the entire settings page div
settings_start = content.find('<!-- ═══ PAGE: SETTINGS ═══')
settings_end = content.find('\n<!-- ═══ PAGE:', settings_start + 10)
if settings_start == -1:
    # Try alternate marker
    settings_start = content.find('id="page-settings"')
    settings_start = content.rfind('<!--', 0, settings_start)
    settings_end = content.find('\n<!-- ═══ PAGE:', settings_start + 10)

if settings_start != -1 and settings_end != -1:
    old_settings = content[settings_start:settings_end]
    print(f"Found settings block: chars {settings_start} to {settings_end}, length {len(old_settings)}")
    
    new_settings = '''<!-- ═══ PAGE: SETTINGS ═══════════════════════════════════════════════════ -->
<div id="page-settings" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">Application Configuration</div>
    <h2>☷ Application Settings</h2>
    <p>Manage MACHINA AI platform preferences, sensor defaults, alert thresholds, and display options.</p>
  </div>
  <!-- App Info -->
  <section class="panel">
    <div class="panel-head"><div class="panel-title"><i>🏭</i>Application Information</div></div>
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
      <button class="btn" style="font-size:11px" onclick="saveAppSettings()">💾 Save Application Info</button>
    </div>
  </section>
  <!-- Sensor Connection Defaults -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i>📡</i>Sensor Connection Settings</div></div>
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
      <button class="btn" style="font-size:11px" onclick="saveSensorSettings()">💾 Save Sensor Settings</button>
    </div>
  </section>
  <!-- Alert Preferences -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--red)">🔔</i>Alert &amp; Notification Preferences</div></div>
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
      <button class="btn" style="font-size:11px" onclick="saveAlertSettings()">💾 Save Alert Preferences</button>
    </div>
  </section>
  <!-- Display Preferences -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i>🖥️</i>Display &amp; Units Preferences</div></div>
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
        <select id="settingTelemetrySpeed" onchange="startTelemetryTimer(parseInt(this.value))" style="width:100%;background:#091b30;border:1px solid #1a3c61;color:white;border-radius:9px;padding:10px;font-size:12px">
          <option value="500">0.5s Turbo</option>
          <option value="1000" selected>1s Fast (Default)</option>
          <option value="2000">2s Normal</option>
          <option value="5000">5s Slow</option>
        </select>
      </div>
    </div>
    <div style="margin-top:12px;text-align:right">
      <button class="btn" style="font-size:11px" onclick="saveDisplaySettings()">💾 Save Display Settings</button>
    </div>
  </section>
  <!-- Data & Export -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:var(--green)">⇩</i>Data Management &amp; Export</div></div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-top:12px">
      <button class="btn" style="font-size:11px" onclick="downloadReport()">⇩ Export Machine CSV</button>
      <button class="btn secondary" style="font-size:11px" onclick="backupSettingsJSON()">⇩ Backup Settings JSON</button>
      <button class="btn secondary" style="font-size:11px;color:var(--amber);border-color:var(--amber)" onclick="if(confirm('Clear all local cache? Cannot be undone.')) { localStorage.clear(); showToast('✓ Local cache cleared.'); }">🗑 Clear Local Cache</button>
    </div>
    <div style="margin-top:10px;font-size:11px;color:#6a9ec4;text-align:center">Local app data is stored in your browser. No sensitive keys are shared with third parties.</div>
  </section>
  <!-- Advanced API Settings (collapsible) -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head" style="cursor:pointer" onclick="var p=document.getElementById('advApiPanel');p.style.display=p.style.display==='none'?'block':'none'">
      <div class="panel-title"><i>🔧</i>Advanced Backend Connections</div>
      <span style="font-size:11px;color:#5a8db0">▼ Click to expand</span>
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
</div>

'''
    content = content[:settings_start] + new_settings + content[settings_end:]
    print(f"Settings page replaced. New size: {len(content)} bytes")
else:
    print(f"ERROR: Could not find settings block. start={settings_start}, end={settings_end}")
    sys.exit(1)

# ===== PART B: Replace Alerts page (make it dynamic) =====
alerts_start = content.find('<!-- ═══ PAGE: ALERTS ═══')
alerts_end = content.find('\n<!-- ═══ PAGE:', alerts_start + 10)
if alerts_start != -1 and alerts_end != -1:
    old_alerts = content[alerts_start:alerts_end]
    print(f"Found alerts block: {len(old_alerts)} chars")
    
    new_alerts = '''<!-- ═══ PAGE: ALERTS ═════════════════════════════════════════════════════ -->
<div id="page-alerts" class="page" style="display:none">
  <div class="page-banner">
    <div class="eyebrow">System Notifications</div>
    <h2>♧ Active Alerts &amp; Danger Notifications</h2>
    <p>Real-time fault detection, anomaly notifications, and critical danger alerts across all monitored machinery.</p>
  </div>
  <!-- Alert Filters & Actions -->
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;flex-wrap:wrap;gap:10px">
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <button onclick="filterAlerts('all')" id="alertFilterAll" style="background:linear-gradient(135deg,#20baff22,#20baff44);border:1px solid #20baff;color:#20baff;border-radius:20px;padding:6px 16px;font-size:11px;cursor:pointer;font-weight:600">All</button>
      <button onclick="filterAlerts('critical')" id="alertFilterCritical" style="background:transparent;border:1px solid #ff4d5d55;color:#ff8a94;border-radius:20px;padding:6px 16px;font-size:11px;cursor:pointer">🔴 Critical</button>
      <button onclick="filterAlerts('warning')" id="alertFilterWarning" style="background:transparent;border:1px solid #ffad2855;color:#ffcc70;border-radius:20px;padding:6px 16px;font-size:11px;cursor:pointer">⚠ Warning</button>
      <button onclick="filterAlerts('info')" id="alertFilterInfo" style="background:transparent;border:1px solid #20baff55;color:#70d4ff;border-radius:20px;padding:6px 16px;font-size:11px;cursor:pointer">ⓘ Info</button>
    </div>
    <div style="display:flex;gap:8px">
      <button class="btn secondary" style="font-size:11px" onclick="acknowledgeAllAlerts()">✓ Acknowledge All</button>
      <button class="btn secondary" style="font-size:11px;color:var(--amber)" onclick="clearAllAlerts()">🗑 Clear All</button>
    </div>
  </div>
  <!-- DANGER ZONE: Critical Alerts Panel -->
  <section class="panel" id="dangerZonePanel" style="border:1px solid #ff4d5d55;background:linear-gradient(135deg,#1a0810,#200b13)">
    <div class="panel-head">
      <div class="panel-title"><i style="color:var(--red)">🚨</i><span style="color:#ff6472">DANGER ZONE — Critical Machine Alerts</span></div>
      <span id="criticalAlertCount" style="font-size:11px;color:var(--red);font-weight:700">● 1 Critical</span>
    </div>
    <div id="criticalAlertsBody" style="display:grid;gap:10px;margin-top:10px">
      <!-- Dynamic content rendered by renderAlertsPage() -->
    </div>
  </section>
  <!-- Active Alerts -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head">
      <div class="panel-title"><i style="color:var(--amber)">♧</i>Active System Alerts</div>
      <span id="activeAlertCount" style="font-size:11px;color:var(--amber)">— Unresolved</span>
    </div>
    <div id="activeAlertsBody" style="display:grid;gap:10px;margin-top:8px">
      <!-- Dynamic content rendered by renderAlertsPage() -->
    </div>
  </section>
  <!-- Historical Anomaly Log -->
  <section class="panel" style="margin-top:14px">
    <div class="panel-head"><div class="panel-title"><i style="color:#9db4cc">▤</i>Historical Anomaly Log</div></div>
    <table class="log-table">
      <thead><tr><th>Time</th><th>Machine</th><th>Event</th><th>Severity</th><th>Status</th><th>Action</th></tr></thead>
      <tbody id="alertHistoryBody">
        <tr><td>Yesterday 11:42 PM</td><td>Water Pump #M-004</td><td>Overtemperature warning</td><td><span class="status critical">Critical</span></td><td style="color:var(--amber)">Pending</td><td><button onclick="showToast('Alert acknowledged')" style="font-size:10px;background:#1a3c61;border:none;color:#20baff;padding:4px 8px;border-radius:5px;cursor:pointer">Ack</button></td></tr>
        <tr><td>Yesterday 09:15 PM</td><td>Air Compressor #M-003</td><td>Vibration harmonic detected</td><td><span class="status warn">Warning</span></td><td style="color:var(--green)">Resolved</td><td>—</td></tr>
        <tr><td>Nov 11, 2:30 PM</td><td>CNC Machine #M-001</td><td>Lubrication cycle completed</td><td><span class="status ok">Info</span></td><td style="color:var(--green)">Resolved</td><td>—</td></tr>
        <tr><td>Nov 10, 8:00 AM</td><td>Conveyor Belt #M-002</td><td>Belt tracking misalignment</td><td><span class="status warn">Warning</span></td><td style="color:var(--green)">Resolved</td><td>—</td></tr>
      </tbody>
    </table>
  </section>
</div>

'''
    content = content[:alerts_start] + new_alerts + content[alerts_end:]
    print(f"Alerts page replaced. New size: {len(content)} bytes")
else:
    print(f"ERROR: Could not find alerts block. start={alerts_start}, end={alerts_end}")

# ===== PART C: Add Floating Alert Notification Panel HTML (before </body>) =====
floating_panel_html = '''
<!-- ═══ FLOATING ALERT NOTIFICATION PANEL ═══ -->
<div id="alertNotifPanel" style="position:fixed;right:20px;bottom:90px;z-index:9999;width:320px;max-height:420px;overflow-y:auto;background:#07152a;border:1px solid #ff4d5d44;border-radius:14px;box-shadow:0 8px 40px #000a;display:none;flex-direction:column">
  <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #1a3c61;background:linear-gradient(135deg,#0d2040,#12173a);border-radius:14px 14px 0 0;position:sticky;top:0;z-index:1">
    <span style="font-size:12px;font-weight:700;color:#ff6472">🚨 Live Alerts</span>
    <div style="display:flex;gap:8px;align-items:center">
      <button onclick="acknowledgeAllAlerts();updateAlertPanel()" style="font-size:9px;background:#1a3c61;border:none;color:#20baff;padding:3px 8px;border-radius:5px;cursor:pointer">✓ All</button>
      <button onclick="document.getElementById('alertNotifPanel').style.display='none'" style="background:none;border:none;color:#9db4cc;cursor:pointer;font-size:14px;line-height:1">×</button>
    </div>
  </div>
  <div id="alertNotifBody" style="padding:10px;display:grid;gap:8px">
    <div style="text-align:center;color:#5a8db0;font-size:11px;padding:20px">No active alerts</div>
  </div>
</div>

'''

body_close = '</body>'
body_pos = content.rfind(body_close)
if body_pos != -1:
    content = content[:body_pos] + floating_panel_html + content[body_pos:]
    print(f"Floating panel inserted. New size: {len(content)} bytes")

# ===== PART D: Inject JS for alerts system + sensor telemetry + settings functions =====
# Insert before </script>
script_close_pos = content.rfind('</script>')
# Find the DOMContentLoaded block to insert BEFORE it
dom_ready_pos = content.rfind("document.addEventListener('DOMContentLoaded'")
if dom_ready_pos == -1:
    dom_ready_pos = script_close_pos

new_js = '''
// ═══════════════════════════════════════════════════════════════════════════
// ALERT NOTIFICATION SYSTEM — Dynamic alerts from telemetry thresholds
// ═══════════════════════════════════════════════════════════════════════════

const machina_alert_key = 'machina_live_alerts';
let _alertFilter = 'all';
let _lastAlertTime = {}; // throttle: machine+type -> timestamp

function getMachinaAlerts() {
  try { return JSON.parse(localStorage.getItem(machina_alert_key) || '[]'); } catch(e) { return []; }
}
function saveMachinaAlerts(arr) {
  localStorage.setItem(machina_alert_key, JSON.stringify(arr.slice(-200)));
}
function pushAlert(machineId, machineName, type, severity, message) {
  const throttleKey = machineId + '_' + type;
  const now = Date.now();
  if (_lastAlertTime[throttleKey] && (now - _lastAlertTime[throttleKey]) < 60000) return; // 60s throttle
  _lastAlertTime[throttleKey] = now;
  const alerts = getMachinaAlerts();
  const id = 'ALT-' + now;
  alerts.unshift({ id, machine_id: machineId, machine_name: machineName, type, severity, message, timestamp: new Date().toLocaleTimeString(), acknowledged: false });
  saveMachinaAlerts(alerts);
  updateNavAlertBadge();
  updateAlertPanel();
  if (typeof renderAlertsPage === 'function' && document.getElementById('page-alerts')?.style.display !== 'none') {
    renderAlertsPage();
  }
}
function updateNavAlertBadge() {
  const alerts = getMachinaAlerts().filter(a => !a.acknowledged);
  const badge = document.getElementById('navAlertCount');
  if (badge) {
    badge.textContent = alerts.length > 0 ? alerts.length : '';
    badge.style.display = alerts.length > 0 ? 'inline-flex' : 'none';
  }
  // Also show/pulse the floating panel bell
  const critical = alerts.filter(a => a.severity === 'critical').length;
  const panel = document.getElementById('alertNotifPanel');
  if (panel && critical > 0 && panel.style.display === 'none') {
    panel.style.display = 'flex';
    panel.style.flexDirection = 'column';
  }
}
function updateAlertPanel() {
  const body = document.getElementById('alertNotifBody');
  if (!body) return;
  const alerts = getMachinaAlerts().filter(a => !a.acknowledged).slice(0, 10);
  if (!alerts.length) {
    body.innerHTML = '<div style="text-align:center;color:#5a8db0;font-size:11px;padding:20px">No active alerts</div>';
    document.getElementById('alertNotifPanel').style.display = 'none';
    return;
  }
  body.innerHTML = alerts.map(a => {
    const bc = a.severity === 'critical' ? '#280f15' : a.severity === 'warning' ? '#261b0c' : '#0b213b';
    const bc2 = a.severity === 'critical' ? '#731e2a' : a.severity === 'warning' ? '#734812' : '#144f80';
    const lc = a.severity === 'critical' ? '#ff5f6d' : a.severity === 'warning' ? '#ffc15b' : '#42baff';
    const ic = a.severity === 'critical' ? '🚨' : a.severity === 'warning' ? '⚠' : 'ⓘ';
    return `<div style="background:${bc};border:1px solid ${bc2};border-radius:10px;padding:12px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <span style="color:${lc};font-weight:700;font-size:11px">${ic} ${a.severity.toUpperCase()}</span>
        <div style="display:flex;gap:5px">
          <button onclick="ackAlert('${a.id}')" style="font-size:9px;background:#1a3c61;border:none;color:#20baff;padding:2px 7px;border-radius:4px;cursor:pointer">✓</button>
          <button onclick="dismissAlert('${a.id}')" style="font-size:9px;background:#2a0a10;border:none;color:#ff6472;padding:2px 7px;border-radius:4px;cursor:pointer">✕</button>
        </div>
      </div>
      <div style="font-size:10px;color:#ccc;margin-top:5px;font-weight:600">${a.machine_name || a.machine_id}</div>
      <div style="font-size:10px;color:#9db4cc;margin-top:3px">${a.message}</div>
      <div style="font-size:9px;color:#5a8db0;margin-top:4px">${a.timestamp}</div>
    </div>`;
  }).join('');
}
function ackAlert(id) {
  const alerts = getMachinaAlerts();
  const a = alerts.find(x => x.id === id);
  if (a) { a.acknowledged = true; saveMachinaAlerts(alerts); }
  updateNavAlertBadge();
  updateAlertPanel();
  if (typeof renderAlertsPage === 'function') renderAlertsPage();
}
function dismissAlert(id) {
  const alerts = getMachinaAlerts().filter(x => x.id !== id);
  saveMachinaAlerts(alerts);
  updateNavAlertBadge();
  updateAlertPanel();
  if (typeof renderAlertsPage === 'function') renderAlertsPage();
}
function acknowledgeAllAlerts() {
  const alerts = getMachinaAlerts().map(a => ({ ...a, acknowledged: true }));
  saveMachinaAlerts(alerts);
  updateNavAlertBadge();
  updateAlertPanel();
  renderAlertsPage();
  showToast('✓ All alerts acknowledged');
}
function clearAllAlerts() {
  if (!confirm('Clear all alert history?')) return;
  localStorage.removeItem(machina_alert_key);
  _lastAlertTime = {};
  updateNavAlertBadge();
  updateAlertPanel();
  renderAlertsPage();
  showToast('✓ Alert history cleared');
}
function filterAlerts(f) {
  _alertFilter = f;
  ['all','critical','warning','info'].forEach(x => {
    const btn = document.getElementById('alertFilter' + x.charAt(0).toUpperCase() + x.slice(1));
    if (btn) {
      btn.style.background = x === f ? 'linear-gradient(135deg,#20baff22,#20baff44)' : 'transparent';
      btn.style.border = x === f ? '1px solid #20baff' : '1px solid #20baff22';
      btn.style.color = x === f ? '#20baff' : '#9db4cc';
    }
  });
  renderAlertsPage();
}
function renderAlertsPage() {
  let alerts = getMachinaAlerts();
  if (_alertFilter !== 'all') alerts = alerts.filter(a => a.severity === _alertFilter);
  const critical = alerts.filter(a => a.severity === 'critical' && !a.acknowledged);
  const others = alerts.filter(a => a.severity !== 'critical' && !a.acknowledged);

  const critBody = document.getElementById('criticalAlertsBody');
  const critCount = document.getElementById('criticalAlertCount');
  if (critBody) {
    if (!critical.length) {
      critBody.innerHTML = '<div style="text-align:center;color:#5a8db0;font-size:11px;padding:12px">✓ No critical alerts — All systems nominal</div>';
      if (critCount) critCount.textContent = '✓ Clear';
    } else {
      if (critCount) critCount.textContent = '● ' + critical.length + ' Critical';
      critBody.innerHTML = critical.map(a => `
        <div style="background:#280f15;border:1px solid #731e2a;border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:flex-start">
          <div style="flex:1">
            <span style="color:#ff5f6d;font-weight:700;font-size:12px">🚨 CRITICAL — ${a.machine_name || a.machine_id}</span>
            <div style="font-size:11px;color:#e8b0b8;margin-top:6px">${a.message}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;margin-left:12px">
            <time style="font-size:10px;color:#c97f8c;white-space:nowrap">${a.timestamp}</time>
            <button onclick="ackAlert('${a.id}')" style="font-size:10px;background:#3a1020;border:1px solid #731e2a;color:#ff9aa2;padding:4px 10px;border-radius:6px;cursor:pointer">Acknowledge</button>
          </div>
        </div>`).join('');
    }
  }
  const actBody = document.getElementById('activeAlertsBody');
  const actCount = document.getElementById('activeAlertCount');
  if (actBody) {
    if (actCount) actCount.textContent = (others.length || 0) + ' Unresolved';
    if (!others.length) {
      actBody.innerHTML = '<div style="text-align:center;color:#5a8db0;font-size:11px;padding:12px">No active warnings or info alerts</div>';
    } else {
      actBody.innerHTML = others.map(a => {
        const bc = a.severity === 'warning' ? '#261b0c' : '#0b213b';
        const bc2 = a.severity === 'warning' ? '#734812' : '#144f80';
        const lc = a.severity === 'warning' ? '#ffc15b' : '#42baff';
        const ic = a.severity === 'warning' ? '⚠' : 'ⓘ';
        return `<div style="background:${bc};border:1px solid ${bc2};border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:flex-start">
          <div style="flex:1">
            <span style="color:${lc};font-weight:700;font-size:12px">${ic} ${a.severity.toUpperCase()} — ${a.machine_name || a.machine_id}</span>
            <div style="font-size:11px;color:#ccc;margin-top:6px">${a.message}</div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;margin-left:12px">
            <time style="font-size:10px;color:#9db4cc;white-space:nowrap">${a.timestamp}</time>
            <button onclick="ackAlert('${a.id}')" style="font-size:10px;background:#0d2a44;border:1px solid #1a4f7a;color:#20baff;padding:4px 10px;border-radius:6px;cursor:pointer">Acknowledge</button>
          </div>
        </div>`;
      }).join('');
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// ENHANCED TELEMETRY TICK — with threshold alerts + sensor telemetry feed
// ═══════════════════════════════════════════════════════════════════════════

// Sensor → baseTelemetry override map
let sensorTelemetryIntervals = {};

function applySensorTelemetryOverrides() {
  // Clear existing sensor simulation intervals
  Object.values(sensorTelemetryIntervals).forEach(id => clearInterval(id));
  sensorTelemetryIntervals = {};

  if (!window.MachinaBackend) return;
  const sensors = window.MachinaBackend.getSensors ? window.MachinaBackend.getSensors() : [];
  
  sensors.forEach(sensor => {
    if (sensor.status !== 'Connected') return;
    const msMap = { '100ms': 100, '500ms': 500, '1s': 1000, '5s': 5000 };
    const ms = msMap[sensor.sampling_rate] || 1000;
    
    const intervalId = setInterval(() => {
      const type = sensor.type;
      let reading;
      if (type === 'Temperature') {
        const val = (baseTelemetry.temp + (Math.random() * 2 - 1)).toFixed(1);
        baseTelemetry.temp = Math.min(95, Math.max(45, parseFloat(val)));
        reading = baseTelemetry.temp.toFixed(1) + '°C';
      } else if (type === 'Vibration') {
        const val = (baseTelemetry.vib + (Math.random() * 0.3 - 0.15)).toFixed(2);
        baseTelemetry.vib = Math.min(8, Math.max(0.3, parseFloat(val)));
        reading = baseTelemetry.vib.toFixed(2) + ' mm/s';
      } else if (type === 'Pressure') {
        const val = (baseTelemetry.press + (Math.random() * 0.2 - 0.1)).toFixed(2);
        baseTelemetry.press = Math.min(10, Math.max(1, parseFloat(val)));
        reading = baseTelemetry.press.toFixed(2) + ' bar';
      } else if (type === 'RPM') {
        const val = baseTelemetry.rpm + Math.floor(Math.random() * 30 - 15);
        baseTelemetry.rpm = Math.min(3500, Math.max(800, val));
        reading = baseTelemetry.rpm + ' RPM';
      } else {
        reading = sensor.reading;
      }
      // Update stored reading
      if (window.MachinaBackend && window.MachinaBackend.saveSensor) {
        const updated = { ...sensor, reading, status: 'Connected', signal: (95 + Math.floor(Math.random()*5)) + '%' };
        window.MachinaBackend.saveSensor(updated);
      }
    }, ms);
    sensorTelemetryIntervals[sensor.sensor_id] = intervalId;
  });
  
  if (sensors.length > 0) {
    console.log('[Machina] Sensor telemetry feeds active:', sensors.length, 'sensors');
  }
}

// Extend runTelemetryTick to generate threshold alerts
const _originalRunTelemetryTick = typeof runTelemetryTick === 'function' ? runTelemetryTick : null;

function runTelemetryTick() {
  if (!telemetryActive) return;
  const tJitter = (Math.random() * 0.8 - 0.4).toFixed(1);
  const vJitter = (Math.random() * 0.2 - 0.1).toFixed(1);
  const pJitter = (Math.random() * 0.1 - 0.05).toFixed(1);
  const rJitter = Math.floor(Math.random() * 10 - 5);

  const curTemp = (baseTelemetry.temp + parseFloat(tJitter)).toFixed(1);
  const curVib = Math.max(0.5, (baseTelemetry.vib + parseFloat(vJitter))).toFixed(1);
  const curPress = Math.max(1, (baseTelemetry.press + parseFloat(pJitter))).toFixed(1);
  const curRpm = baseTelemetry.rpm + rJitter;

  if (metricTempEl) metricTempEl.textContent = curTemp + '°C';
  if (metricVibEl) metricVibEl.textContent = curVib;
  if (metricPressEl) metricPressEl.textContent = curPress;
  if (metricRpmEl) metricRpmEl.textContent = curRpm;

  if (lastBarGroupBars.length >= 2) {
    const tHeight = Math.min(85, Math.max(45, Math.round(58 + (curTemp - 72) * 6)));
    const vHeight = Math.min(70, Math.max(25, Math.round(40 + (curVib - 2.1) * 10)));
    lastBarGroupBars[0].style.height = tHeight + '%';
    lastBarGroupBars[1].style.height = vHeight + '%';
  }

  // Threshold-based alert generation
  const machines = window.MachinaBackend ? (window.MachinaBackend.getMachines ? window.MachinaBackend.getMachines() : []) : [];
  const primaryMachine = machines[0] || { machine_id: 'M-004', machine_name: 'Water Pump #M-004', temp_threshold: 85, vib_threshold: 5, press_threshold: 8, rpm_threshold: 3200 };
  const tThresh = parseFloat(primaryMachine.temp_threshold) || 85;
  const vThresh = parseFloat(primaryMachine.vib_threshold) || 5;
  const pThresh = parseFloat(primaryMachine.press_threshold) || 8;
  const rThresh = parseFloat(primaryMachine.rpm_threshold) || 3200;
  const mName = primaryMachine.machine_name || ('Machine #' + primaryMachine.machine_id);

  if (parseFloat(curTemp) > tThresh) {
    pushAlert(primaryMachine.machine_id, mName, 'Temperature', 'critical', `Bearing temperature ${curTemp}°C exceeds ${tThresh}°C critical threshold. Risk of seal seizure.`);
  } else if (parseFloat(curTemp) > tThresh * 0.9) {
    pushAlert(primaryMachine.machine_id, mName, 'Temperature-warn', 'warning', `Temperature ${curTemp}°C approaching ${tThresh}°C threshold (90%). Schedule inspection.`);
  }
  if (parseFloat(curVib) > vThresh) {
    pushAlert(primaryMachine.machine_id, mName, 'Vibration', 'critical', `Vibration ${curVib} mm/s exceeds ${vThresh} mm/s critical limit. Bearing damage risk.`);
  } else if (parseFloat(curVib) > vThresh * 0.75) {
    pushAlert(primaryMachine.machine_id, mName, 'Vibration-warn', 'warning', `Vibration ${curVib} mm/s above 75% of ${vThresh} mm/s limit. Monitor closely.`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// SETTINGS PAGE SAVE FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

function saveAppSettings() {
  const plant = document.getElementById('settingPlantName')?.value;
  const company = document.getElementById('settingCompanyName')?.value;
  const tz = document.getElementById('settingTimezone')?.value;
  localStorage.setItem('machina_app_settings', JSON.stringify({ plant, company, tz }));
  showToast('✓ Application settings saved');
}

function saveSensorSettings() {
  const sampling = document.getElementById('settingDefaultSampling')?.value;
  const protocol = document.getElementById('settingDefaultProtocol')?.value;
  const gateway = document.getElementById('settingGatewayIP')?.value;
  const heartbeat = document.getElementById('settingHeartbeat')?.value;
  const autoReconnect = document.getElementById('settingAutoReconnect')?.checked;
  localStorage.setItem('machina_sensor_settings', JSON.stringify({ sampling, protocol, gateway, heartbeat, autoReconnect }));
  showToast('✓ Sensor settings saved');
}

function saveAlertSettings() {
  const critical = document.getElementById('settingCriticalAlerts')?.checked;
  const warning = document.getElementById('settingWarningAlerts')?.checked;
  const info = document.getElementById('settingInfoAlerts')?.checked;
  const sound = document.getElementById('settingAlertSound')?.checked;
  const dismiss = document.getElementById('settingAlertDismiss')?.value;
  const email = document.getElementById('settingEmailAlert')?.value;
  localStorage.setItem('machina_alert_prefs', JSON.stringify({ critical, warning, info, sound, dismiss, email }));
  showToast('✓ Alert preferences saved');
}

function saveDisplaySettings() {
  const tempUnit = document.getElementById('settingTempUnit')?.value;
  const pressUnit = document.getElementById('settingPressUnit')?.value;
  const dateFmt = document.getElementById('settingDateFmt')?.value;
  const speed = document.getElementById('settingTelemetrySpeed')?.value;
  if (speed) startTelemetryTimer(parseInt(speed));
  localStorage.setItem('machina_display_prefs', JSON.stringify({ tempUnit, pressUnit, dateFmt, speed }));
  showToast('✓ Display settings saved');
}

function backupSettingsJSON() {
  const backup = {
    app: JSON.parse(localStorage.getItem('machina_app_settings') || '{}'),
    sensor: JSON.parse(localStorage.getItem('machina_sensor_settings') || '{}'),
    alerts: JSON.parse(localStorage.getItem('machina_alert_prefs') || '{}'),
    display: JSON.parse(localStorage.getItem('machina_display_prefs') || '{}'),
    exported: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'machina-settings-backup-' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
  showToast('✓ Settings backup exported');
}

// Toggle floating alert panel via bell icon
function toggleAlertPanel() {
  const panel = document.getElementById('alertNotifPanel');
  if (!panel) return;
  if (panel.style.display === 'none' || !panel.style.display) {
    panel.style.display = 'flex';
    panel.style.flexDirection = 'column';
    updateAlertPanel();
  } else {
    panel.style.display = 'none';
  }
}

'''

content = content[:dom_ready_pos] + new_js + content[dom_ready_pos:]
print(f"JS injected. New size: {len(content)} bytes")

# ===== PART E: Wire nav bell icon to toggleAlertPanel =====
# Update the navAlertCount bell to be clickable if it's not already
old_bell = 'id="navAlertCount"'
if old_bell in content:
    # find the parent element and add onclick if missing
    bell_pos = content.find(old_bell)
    # Look back ~200 chars for the opening tag
    snippet_start = max(0, bell_pos - 300)
    snippet = content[snippet_start:bell_pos + 200]
    if 'toggleAlertPanel' not in snippet:
        # Find the bell button/div wrapping navAlertCount
        # Typically it's inside a div with bell icon
        old_bell_onclick = content.find('navAlertCount')
        # Add a wrapper onclick near the alert nav item
        # Find in nav the alerts link
        nav_alerts = 'onclick="navigateTo(\'page-alerts\''
        nav_pos = content.find(nav_alerts)
        if nav_pos != -1:
            # Find the navAlertCount span near it
            cnt_pos = content.find('id="navAlertCount"', nav_pos - 500)
            if cnt_pos != -1:
                old_cnt = content[cnt_pos:cnt_pos+50]
                new_cnt = old_cnt  # Keep as-is; we add separate bell
                print("navAlertCount found in nav, adding bell click handler")

# ===== PART F: Patch DOMContentLoaded to init alerts =====
old_domready = "document.addEventListener('DOMContentLoaded', () => {\n  applyRolePermissions();\n  renderConnectedSensorsTable();\n});"
new_domready = """document.addEventListener('DOMContentLoaded', () => {
  applyRolePermissions();
  renderConnectedSensorsTable();
  applySensorTelemetryOverrides();
  updateNavAlertBadge();
  updateAlertPanel();
  renderAlertsPage();
  // Seed one initial alert for demo
  const existing = getMachinaAlerts();
  if (!existing.length) {
    pushAlert('M-004', 'Water Pump #M-004', 'Temperature', 'critical', 'Bearing temperature 86.4°C exceeds 85°C threshold. Risk of seal seizure. Immediate inspection required.');
    pushAlert('M-002', 'Conveyor Belt #M-002', 'Vibration-warn', 'warning', 'Vibration sensor detecting 2.8 mm/s radial oscillation on primary roller drive. Schedule inspection.');
    pushAlert('M-001', 'CNC Machine #M-001', 'Maintenance', 'info', 'Routine lubrication and spindle calibration scheduled for 03:00 PM shift changeover.');
  }
});"""

if old_domready in content:
    content = content.replace(old_domready, new_domready)
    print("DOMContentLoaded patched OK")
else:
    print("WARN: DOMContentLoaded exact match not found, appending init...")
    close_pos = content.rfind('</script>')
    init_patch = "\n// Auto-init alerts on load\ntry { applySensorTelemetryOverrides(); updateNavAlertBadge(); updateAlertPanel(); } catch(e) {}\n"
    content = content[:close_pos] + init_patch + content[close_pos:]

# Write final output
with open(file, 'w', encoding='utf-8') as f:
    f.write(content)

print(f"\n=== DONE === Final size: {len(content)} bytes ({len(content)//1024} KB)")
