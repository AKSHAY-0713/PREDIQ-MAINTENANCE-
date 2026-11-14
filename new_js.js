
// =============================================================================
// MACHINA AI — ALERT NOTIFICATION SYSTEM v2.0
// Dynamic alerts from telemetry thresholds + floating panel + sensor telemetry
// =============================================================================

const machina_alert_key = 'machina_live_alerts';
let _alertFilter = 'all';
let _lastAlertTime = {};

function getMachinaAlerts() {
  try { return JSON.parse(localStorage.getItem(machina_alert_key) || '[]'); } catch(e) { return []; }
}
function saveMachinaAlerts(arr) {
  try { localStorage.setItem(machina_alert_key, JSON.stringify(arr.slice(-200))); } catch(e) {}
}
function pushAlert(machineId, machineName, type, severity, message) {
  const throttleKey = machineId + '_' + type;
  const now = Date.now();
  if (_lastAlertTime[throttleKey] && (now - _lastAlertTime[throttleKey]) < 60000) return;
  _lastAlertTime[throttleKey] = now;
  const alerts = getMachinaAlerts();
  alerts.unshift({ id: 'ALT-' + now, machine_id: machineId, machine_name: machineName, type, severity, message, timestamp: new Date().toLocaleTimeString(), acknowledged: false });
  saveMachinaAlerts(alerts);
  updateNavAlertBadge();
  updateAlertPanel();
}
function updateNavAlertBadge() {
  const alerts = getMachinaAlerts().filter(function(a) { return !a.acknowledged; });
  const badge = document.getElementById('navAlertCount');
  if (badge) {
    badge.textContent = alerts.length > 0 ? alerts.length : '';
    badge.style.display = alerts.length > 0 ? 'inline-flex' : 'none';
  }
  const critical = alerts.filter(function(a) { return a.severity === 'critical'; }).length;
  const panel = document.getElementById('alertNotifPanel');
  if (panel && critical > 0 && panel.style.display === 'none') {
    panel.style.display = 'flex';
    panel.style.flexDirection = 'column';
  }
}
function updateAlertPanel() {
  const body = document.getElementById('alertNotifBody');
  if (!body) return;
  const alerts = getMachinaAlerts().filter(function(a) { return !a.acknowledged; }).slice(0, 10);
  if (!alerts.length) {
    body.innerHTML = '<div style="text-align:center;color:#5a8db0;font-size:11px;padding:20px">No active alerts</div>';
    const panel = document.getElementById('alertNotifPanel');
    if (panel) panel.style.display = 'none';
    return;
  }
  body.innerHTML = alerts.map(function(a) {
    const bc = a.severity === 'critical' ? '#280f15' : a.severity === 'warning' ? '#261b0c' : '#0b213b';
    const bc2 = a.severity === 'critical' ? '#731e2a' : a.severity === 'warning' ? '#734812' : '#144f80';
    const lc = a.severity === 'critical' ? '#ff5f6d' : a.severity === 'warning' ? '#ffc15b' : '#42baff';
    const ic = a.severity === 'critical' ? '&#128680;' : a.severity === 'warning' ? '&#9888;' : '&#9432;';
    return '<div style="background:' + bc + ';border:1px solid ' + bc2 + ';border-radius:10px;padding:12px">' +
      '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
      '<span style="color:' + lc + ';font-weight:700;font-size:11px">' + ic + ' ' + a.severity.toUpperCase() + '</span>' +
      '<div style="display:flex;gap:5px">' +
      '<button onclick="ackAlert(\'' + a.id + '\')" style="font-size:9px;background:#1a3c61;border:none;color:#20baff;padding:2px 7px;border-radius:4px;cursor:pointer">&#10003;</button>' +
      '<button onclick="dismissAlert(\'' + a.id + '\')" style="font-size:9px;background:#2a0a10;border:none;color:#ff6472;padding:2px 7px;border-radius:4px;cursor:pointer">&#10005;</button>' +
      '</div></div>' +
      '<div style="font-size:10px;color:#ccc;margin-top:5px;font-weight:600">' + (a.machine_name || a.machine_id) + '</div>' +
      '<div style="font-size:10px;color:#9db4cc;margin-top:3px">' + a.message + '</div>' +
      '<div style="font-size:9px;color:#5a8db0;margin-top:4px">' + a.timestamp + '</div></div>';
  }).join('');
}
function ackAlert(id) {
  const alerts = getMachinaAlerts();
  const a = alerts.find(function(x) { return x.id === id; });
  if (a) { a.acknowledged = true; saveMachinaAlerts(alerts); }
  updateNavAlertBadge(); updateAlertPanel();
  if (typeof renderAlertsPage === 'function') renderAlertsPage();
}
function dismissAlert(id) {
  saveMachinaAlerts(getMachinaAlerts().filter(function(x) { return x.id !== id; }));
  updateNavAlertBadge(); updateAlertPanel();
  if (typeof renderAlertsPage === 'function') renderAlertsPage();
}
function acknowledgeAllAlerts() {
  saveMachinaAlerts(getMachinaAlerts().map(function(a) { return Object.assign({}, a, { acknowledged: true }); }));
  updateNavAlertBadge(); updateAlertPanel();
  if (typeof renderAlertsPage === 'function') renderAlertsPage();
  showToast('All alerts acknowledged');
}
function clearAllAlerts() {
  if (!confirm('Clear all alert history?')) return;
  localStorage.removeItem(machina_alert_key);
  _lastAlertTime = {};
  updateNavAlertBadge(); updateAlertPanel();
  if (typeof renderAlertsPage === 'function') renderAlertsPage();
  showToast('Alert history cleared');
}
function filterAlerts(f) {
  _alertFilter = f;
  ['all','critical','warning','info'].forEach(function(x) {
    const id = 'alertFilter' + x.charAt(0).toUpperCase() + x.slice(1);
    const btn = document.getElementById(id);
    if (btn) {
      btn.style.background = x === f ? 'linear-gradient(135deg,#20baff22,#20baff44)' : 'transparent';
      btn.style.border = x === f ? '1px solid #20baff' : '1px solid #20baff22';
      btn.style.color = x === f ? '#20baff' : '#9db4cc';
    }
  });
  renderAlertsPage();
}
function renderAlertsPage() {
  var allAlerts = getMachinaAlerts();
  var alerts = _alertFilter === 'all' ? allAlerts : allAlerts.filter(function(a) { return a.severity === _alertFilter; });
  var critical = alerts.filter(function(a) { return a.severity === 'critical' && !a.acknowledged; });
  var others = alerts.filter(function(a) { return a.severity !== 'critical' && !a.acknowledged; });
  var critBody = document.getElementById('criticalAlertsBody');
  var critCount = document.getElementById('criticalAlertCount');
  if (critBody) {
    if (!critical.length) {
      critBody.innerHTML = '<div style="text-align:center;color:#5a8db0;font-size:11px;padding:12px">&#10003; No critical alerts - All systems nominal</div>';
      if (critCount) critCount.textContent = 'Clear';
    } else {
      if (critCount) critCount.textContent = critical.length + ' Critical';
      critBody.innerHTML = critical.map(function(a) {
        return '<div style="background:#280f15;border:1px solid #731e2a;border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:flex-start">' +
          '<div style="flex:1"><span style="color:#ff5f6d;font-weight:700;font-size:12px">&#128680; CRITICAL - ' + (a.machine_name || a.machine_id) + '</span>' +
          '<div style="font-size:11px;color:#e8b0b8;margin-top:6px">' + a.message + '</div></div>' +
          '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;margin-left:12px">' +
          '<time style="font-size:10px;color:#c97f8c;white-space:nowrap">' + a.timestamp + '</time>' +
          '<button onclick="ackAlert(\'' + a.id + '\')" style="font-size:10px;background:#3a1020;border:1px solid #731e2a;color:#ff9aa2;padding:4px 10px;border-radius:6px;cursor:pointer">Acknowledge</button>' +
          '</div></div>';
      }).join('');
    }
  }
  var actBody = document.getElementById('activeAlertsBody');
  var actCount = document.getElementById('activeAlertCount');
  if (actBody) {
    if (actCount) actCount.textContent = (others.length || 0) + ' Unresolved';
    if (!others.length) {
      actBody.innerHTML = '<div style="text-align:center;color:#5a8db0;font-size:11px;padding:12px">No active warnings or info alerts</div>';
    } else {
      actBody.innerHTML = others.map(function(a) {
        var bc = a.severity === 'warning' ? '#261b0c' : '#0b213b';
        var bc2 = a.severity === 'warning' ? '#734812' : '#144f80';
        var lc = a.severity === 'warning' ? '#ffc15b' : '#42baff';
        var ic = a.severity === 'warning' ? '&#9888;' : '&#9432;';
        return '<div style="background:' + bc + ';border:1px solid ' + bc2 + ';border-radius:12px;padding:16px;display:flex;justify-content:space-between;align-items:flex-start">' +
          '<div style="flex:1"><span style="color:' + lc + ';font-weight:700;font-size:12px">' + ic + ' ' + a.severity.toUpperCase() + ' - ' + (a.machine_name || a.machine_id) + '</span>' +
          '<div style="font-size:11px;color:#ccc;margin-top:6px">' + a.message + '</div></div>' +
          '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;margin-left:12px">' +
          '<time style="font-size:10px;color:#9db4cc;white-space:nowrap">' + a.timestamp + '</time>' +
          '<button onclick="ackAlert(\'' + a.id + '\')" style="font-size:10px;background:#0d2a44;border:1px solid #1a4f7a;color:#20baff;padding:4px 10px;border-radius:6px;cursor:pointer">Acknowledge</button>' +
          '</div></div>';
      }).join('');
    }
  }
}

// SENSOR TELEMETRY FEED
var sensorTelemetryIntervals = {};
function applySensorTelemetryOverrides() {
  Object.values(sensorTelemetryIntervals).forEach(function(id) { clearInterval(id); });
  sensorTelemetryIntervals = {};
  if (!window.MachinaBackend || !window.MachinaBackend.getSensors) return;
  var sensors = window.MachinaBackend.getSensors();
  var msMap = { '100ms': 100, '500ms': 500, '1s': 1000, '5s': 5000 };
  sensors.forEach(function(sensor) {
    if (sensor.status !== 'Connected') return;
    var ms = msMap[sensor.sampling_rate] || 1000;
    var intervalId = setInterval(function() {
      var type = sensor.type, reading;
      if (type === 'Temperature') {
        baseTelemetry.temp = Math.min(95, Math.max(45, parseFloat((baseTelemetry.temp + (Math.random()*2-1)).toFixed(1))));
        reading = baseTelemetry.temp.toFixed(1) + 'C';
      } else if (type === 'Vibration') {
        baseTelemetry.vib = Math.min(8, Math.max(0.3, parseFloat((baseTelemetry.vib + (Math.random()*0.3-0.15)).toFixed(2))));
        reading = baseTelemetry.vib.toFixed(2) + ' mm/s';
      } else if (type === 'Pressure') {
        baseTelemetry.press = Math.min(10, Math.max(1, parseFloat((baseTelemetry.press + (Math.random()*0.2-0.1)).toFixed(2))));
        reading = baseTelemetry.press.toFixed(2) + ' bar';
      } else if (type === 'RPM') {
        baseTelemetry.rpm = Math.min(3500, Math.max(800, baseTelemetry.rpm + Math.floor(Math.random()*30-15)));
        reading = baseTelemetry.rpm + ' RPM';
      } else { reading = sensor.reading; }
      if (window.MachinaBackend && window.MachinaBackend.saveSensor) {
        window.MachinaBackend.saveSensor(Object.assign({}, sensor, { reading: reading, status: 'Connected', signal: (95+Math.floor(Math.random()*5))+'%' }));
      }
    }, ms);
    sensorTelemetryIntervals[sensor.sensor_id] = intervalId;
  });
}

// EXTENDED TELEMETRY TICK (replaces the original runTelemetryTick)
function runTelemetryTick() {
  if (!telemetryActive) return;
  var curTemp = (baseTelemetry.temp + parseFloat((Math.random()*0.8-0.4).toFixed(1))).toFixed(1);
  var curVib = Math.max(0.5, (baseTelemetry.vib + parseFloat((Math.random()*0.2-0.1).toFixed(1)))).toFixed(1);
  var curPress = Math.max(1, (baseTelemetry.press + parseFloat((Math.random()*0.1-0.05).toFixed(1)))).toFixed(1);
  var curRpm = baseTelemetry.rpm + Math.floor(Math.random()*10-5);
  if (metricTempEl) metricTempEl.textContent = curTemp + 'C';
  if (metricVibEl) metricVibEl.textContent = curVib;
  if (metricPressEl) metricPressEl.textContent = curPress;
  if (metricRpmEl) metricRpmEl.textContent = curRpm;
  if (lastBarGroupBars.length >= 2) {
    lastBarGroupBars[0].style.height = Math.min(85, Math.max(45, Math.round(58 + (curTemp - 72) * 6))) + '%';
    lastBarGroupBars[1].style.height = Math.min(70, Math.max(25, Math.round(40 + (curVib - 2.1) * 10))) + '%';
  }
  // Threshold alerts
  try {
    var machines = window.MachinaBackend && window.MachinaBackend.getMachines ? window.MachinaBackend.getMachines() : [];
    var pm = machines[0] || { machine_id: 'M-004', machine_name: 'Water Pump #M-004', temp_threshold: 85, vib_threshold: 5 };
    var tT = parseFloat(pm.temp_threshold) || 85;
    var vT = parseFloat(pm.vib_threshold) || 5;
    var mN = pm.machine_name || ('Machine #' + pm.machine_id);
    if (parseFloat(curTemp) > tT) pushAlert(pm.machine_id, mN, 'Temperature', 'critical', 'Bearing temp ' + curTemp + 'C exceeds ' + tT + 'C critical threshold. Risk of seal seizure.');
    else if (parseFloat(curTemp) > tT * 0.9) pushAlert(pm.machine_id, mN, 'Temperature-warn', 'warning', 'Temperature ' + curTemp + 'C approaching ' + tT + 'C limit (90%). Schedule inspection.');
    if (parseFloat(curVib) > vT) pushAlert(pm.machine_id, mN, 'Vibration', 'critical', 'Vibration ' + curVib + ' mm/s exceeds ' + vT + ' mm/s critical limit. Bearing damage risk.');
    else if (parseFloat(curVib) > vT * 0.75) pushAlert(pm.machine_id, mN, 'Vibration-warn', 'warning', 'Vibration ' + curVib + ' mm/s above 75% of ' + vT + ' mm/s limit. Monitor closely.');
  } catch(e) {}
}

// SETTINGS SAVE FUNCTIONS
function saveAppSettings() {
  localStorage.setItem('machina_app_settings', JSON.stringify({ plant: document.getElementById('settingPlantName')?.value, company: document.getElementById('settingCompanyName')?.value, tz: document.getElementById('settingTimezone')?.value }));
  showToast('Application settings saved');
}
function saveSensorSettings() {
  localStorage.setItem('machina_sensor_settings', JSON.stringify({ sampling: document.getElementById('settingDefaultSampling')?.value, protocol: document.getElementById('settingDefaultProtocol')?.value, gateway: document.getElementById('settingGatewayIP')?.value, heartbeat: document.getElementById('settingHeartbeat')?.value, autoReconnect: document.getElementById('settingAutoReconnect')?.checked }));
  showToast('Sensor settings saved');
}
function saveAlertSettings() {
  localStorage.setItem('machina_alert_prefs', JSON.stringify({ critical: document.getElementById('settingCriticalAlerts')?.checked, warning: document.getElementById('settingWarningAlerts')?.checked, info: document.getElementById('settingInfoAlerts')?.checked, sound: document.getElementById('settingAlertSound')?.checked, dismiss: document.getElementById('settingAlertDismiss')?.value, email: document.getElementById('settingEmailAlert')?.value }));
  showToast('Alert preferences saved');
}
function saveDisplaySettings() {
  var speed = document.getElementById('settingTelemetrySpeed')?.value;
  if (speed) startTelemetryTimer(parseInt(speed));
  localStorage.setItem('machina_display_prefs', JSON.stringify({ tempUnit: document.getElementById('settingTempUnit')?.value, pressUnit: document.getElementById('settingPressUnit')?.value, dateFmt: document.getElementById('settingDateFmt')?.value, speed: speed }));
  showToast('Display settings saved');
}
function backupSettingsJSON() {
  var backup = { app: JSON.parse(localStorage.getItem('machina_app_settings')||'{}'), sensor: JSON.parse(localStorage.getItem('machina_sensor_settings')||'{}'), alerts: JSON.parse(localStorage.getItem('machina_alert_prefs')||'{}'), display: JSON.parse(localStorage.getItem('machina_display_prefs')||'{}'), exported: new Date().toISOString() };
  var blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'machina-settings-backup-' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
  showToast('Settings backup exported');
}
function toggleAlertPanel() {
  var panel = document.getElementById('alertNotifPanel');
  if (!panel) return;
  if (panel.style.display === 'none' || !panel.style.display) {
    panel.style.display = 'flex';
    panel.style.flexDirection = 'column';
    updateAlertPanel();
  } else {
    panel.style.display = 'none';
  }
}

