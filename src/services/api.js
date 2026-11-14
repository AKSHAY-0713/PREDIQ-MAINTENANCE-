/**
 * Machina Predictive Maintenance - Production API Integration Service
 * Handles all communication, parsing, error handling, and data normalization
 * for the production AI webhook: https://api.agents.snsihub.ai/webhook/0210ba9a-3b98-49bf-9a32-6a0f13fd467b
 */

class MachinaApiService {
  constructor() {
    this.config = typeof ENV_CONFIG !== 'undefined' ? ENV_CONFIG : {
      getWebhookUrl: () => 'https://api.agents.snsihub.ai/webhook/0210ba9a-3b98-49bf-9a32-6a0f13fd467b',
      getPollInterval: () => 30000,
      REQUEST_TIMEOUT_MS: 15000,
      HTTP_METHOD: 'POST',
      HEADERS: {
        'Content-Type': 'application/json',
        'Accept': 'application/json, text/plain, */*'
      }
    };

    this.status = 'DISCONNECTED'; // 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR'
    this.lastError = null;
    this.lastSyncTimestamp = null;
    this.pollTimer = null;
    this.abortController = null;
    this.subscribers = {
      status: [],
      data: [],
      error: []
    };
  }

  // Subscribe to service events
  on(event, callback) {
    if (this.subscribers[event]) {
      this.subscribers[event].push(callback);
    }
  }

  emit(event, data) {
    if (this.subscribers[event]) {
      this.subscribers[event].forEach(cb => {
        try { cb(data); } catch (e) { console.error(`[MachinaApi] Event ${event} error:`, e); }
      });
    }
  }

  setStatus(newStatus, detail = null) {
    this.status = newStatus;
    if (detail) this.lastError = detail;
    this.emit('status', { status: this.status, detail: this.lastError, timestamp: new Date() });
  }

  /**
   * Helper: extract first defined key from an object
   */
  firstDefined(obj, keys) {
    if (!obj || typeof obj !== 'object') return undefined;
    for (const key of keys) {
      if (obj[key] !== undefined && obj[key] !== null) return obj[key];
    }
    return undefined;
  }

  /**
   * Deep recursive parser for AI agent outputs:
   * Handles direct JSON, stringified JSON, markdown code blocks, and nested responses.
   */
  parseResponseData(raw) {
    let current = raw;
    for (let depth = 0; depth < 5; depth++) {
      if (typeof current === 'string') {
        const trimmed = current.trim();
        // Check for markdown code fences: ```json ... ```
        const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (fenceMatch && fenceMatch[1]) {
          try {
            current = JSON.parse(fenceMatch[1]);
            continue;
          } catch (e) {}
        }
        // Direct parse
        try {
          current = JSON.parse(trimmed);
          continue;
        } catch (e) {}
        // Substring extract { ... }
        const start = trimmed.indexOf('{');
        const end = trimmed.lastIndexOf('}');
        if (start >= 0 && end > start) {
          try {
            current = JSON.parse(trimmed.slice(start, end + 1));
            continue;
          } catch (e) {}
        }
        return { message: trimmed };
      }
      if (current && typeof current === 'object') {
        const next = current.data ?? current.output ?? current.response ?? current.result ?? current.text;
        if (next !== undefined && typeof next === 'string') {
          current = next;
          continue;
        }
      }
      break;
    }
    return current && typeof current === 'object' ? current : { message: String(current ?? '') };
  }

  /**
   * Builds the dual-mode request payload:
   * Provides structured machine sensor inputs for MAINTAIN AI validation code
   * alongside chatInput for general LLM agent orchestrators.
   */
  buildRequestPayload(targetMachine = null) {
    const timestamp = new Date().toISOString();
    
    // Machine sensor mapping
    const machineCatalog = {
      pump: { id: 'Water Pump #M-004', type: 'Water Pump', temp: 86.4, vib: 3.4, press: 4.8, rpm: 1450, current: 18.2 },
      compressor: { id: 'Air Compressor #M-003', type: 'Air Compressor', temp: 68.0, vib: 2.8, press: 7.2, rpm: 1750, current: 22.0 },
      conveyor: { id: 'Conveyor Belt #M-002', type: 'Conveyor Belt', temp: 38.0, vib: 1.4, press: 2.1, rpm: 920, current: 8.5 },
      cnc: { id: 'CNC Machine #M-001', type: 'CNC Machine', temp: 42.0, vib: 0.8, press: 6.0, rpm: 3200, current: 14.0 }
    };

    const sel = targetMachine ? (machineCatalog[targetMachine] || machineCatalog['pump']) : machineCatalog['pump'];

    return {
      machine_id: sel.id,
      machine_type: sel.type,
      timestamp: timestamp,
      sensors: {
        temperature_c: sel.temp,
        vibration_rms_mm_s: sel.vib,
        current_a: sel.current
      },
      sensor_locations: {
        temperature: 'drive_bearing',
        vibration: 'housing_casing',
        current: 'main_power_lead'
      },
      chatInput: `Fetch latest predictive maintenance dashboard data for ${sel.id}. Return structured JSON with machines, telemetry, alerts, and overallHealth.`
    };
  }

  /**
   * Main synchronization call to production backend webhook
   */
  async sync(targetMachine = null) {
    const url = this.config.getWebhookUrl();
    this.setStatus('CONNECTING', `Connecting to production endpoint: ${url}`);

    if (this.abortController) {
      this.abortController.abort();
    }
    this.abortController = new AbortController();
    const timeoutId = setTimeout(() => this.abortController.abort(), this.config.REQUEST_TIMEOUT_MS);

    try {
      const payload = this.buildRequestPayload(targetMachine);
      
      const response = await fetch(url, {
        method: this.config.HTTP_METHOD,
        headers: this.config.HEADERS,
        body: JSON.stringify(payload),
        signal: this.abortController.signal
      });

      clearTimeout(timeoutId);

      const responseText = await response.text();

      if (!response.ok) {
        let errDetail = `HTTP ${response.status} ${response.statusText}`;
        try {
          const errJson = JSON.parse(responseText);
          if (errJson.error) errDetail += `: ${errJson.error}`;
          if (errJson.message) errDetail += `: ${errJson.message}`;
        } catch (e) {
          if (responseText) errDetail += `: ${responseText.slice(0, 160)}`;
        }
        throw new Error(errDetail);
      }

      const parsedData = this.parseResponseData(responseText);
      this.lastSyncTimestamp = new Date();
      this.setStatus('CONNECTED');
      this.emit('data', parsedData);
      return { success: true, data: parsedData, raw: responseText };

    } catch (err) {
      clearTimeout(timeoutId);
      const isTimeout = err.name === 'AbortError';
      const errorMessage = isTimeout 
        ? `Request timed out after ${this.config.REQUEST_TIMEOUT_MS / 1000}s`
        : (err.message || 'Network connection failed');

      console.error('[MachinaApi] Production Backend Sync Error:', errorMessage);
      this.setStatus('ERROR', errorMessage);
      this.emit('error', { error: errorMessage, isTimeout });
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Maps actual production backend data to Dashboard UI components
   */
  mapBackendDataToUI(data, targetMachine = null) {
    if (!data || typeof data !== 'object') data = {};

    const machineCatalog = {
      pump: { id: 'pump', name: 'Water Pump #M-004', type: 'Water Pump', temp: 86.4, vib: 3.4, press: 4.8, rpm: 1450, status: 'Critical', health: '65%' },
      compressor: { id: 'compressor', name: 'Air Compressor #M-003', type: 'Air Compressor', temp: 68.0, vib: 2.8, press: 7.2, rpm: 1750, status: 'Check Soon', health: '78%' },
      conveyor: { id: 'conveyor', name: 'Conveyor Belt #M-002', type: 'Conveyor Belt', temp: 38.0, vib: 1.4, press: 2.1, rpm: 920, status: 'Healthy', health: '93%' },
      cnc: { id: 'cnc', name: 'CNC Machine #M-001', type: 'CNC Machine', temp: 42.0, vib: 0.8, press: 6.0, rpm: 3200, status: 'Healthy', health: '96%' }
    };
    const selKey = targetMachine || (typeof document !== 'undefined' && document.getElementById('repairMachine') ? document.getElementById('repairMachine').value : 'pump');
    const sel = machineCatalog[selKey] || machineCatalog['pump'];

    const mapped = {};

    // 1. Overall Health
    const overall = this.firstDefined(data, ['overallHealth', 'overall_health', 'healthScore', 'plantHealth']);
    if (overall !== undefined) {
      const val = parseFloat(String(overall).replace('%', ''));
      if (!isNaN(val)) {
        mapped.overallHealth = val;
      }
    }

    // 2. Machine Counts / Statistics
    const stats = this.firstDefined(data, ['statistics', 'counts', 'stats']) || {};
    const total = this.firstDefined(data, ['totalMachines', 'total_machines']) ?? stats.total;
    const healthy = this.firstDefined(data, ['healthyMachines', 'healthy_machines']) ?? stats.healthy;
    const attention = this.firstDefined(data, ['needsAttention', 'needs_attention']) ?? stats.warning;
    const critical = this.firstDefined(data, ['criticalAlerts', 'critical_alerts']) ?? stats.critical;

    if (total !== undefined) mapped.totalMachines = total;
    if (healthy !== undefined) mapped.healthyMachines = healthy;
    if (attention !== undefined) mapped.needsAttention = attention;
    if (critical !== undefined) mapped.criticalAlerts = critical;

    // 3. Real-Time Telemetry Metrics
    const telemetry = this.firstDefined(data, ['telemetry', 'readings', 'sensorData', 'sensors']) || data;
    const temp = this.firstDefined(telemetry, ['temperature_c', 'temperature', 'temp']);
    const vib = this.firstDefined(telemetry, ['vibration_rms_mm_s', 'vibration', 'vib']);
    const press = this.firstDefined(telemetry, ['pressure_bar', 'pressure', 'press']);
    const rpm = this.firstDefined(telemetry, ['rpm', 'motorRpm']);

    mapped.temperature = (temp !== undefined && temp !== null) ? temp : sel.temp;
    mapped.vibration = (vib !== undefined && vib !== null) ? vib : sel.vib;
    mapped.pressure = (press !== undefined && press !== null) ? press : sel.press;
    mapped.rpm = (rpm !== undefined && rpm !== null) ? rpm : sel.rpm;
    mapped.activeMachine = sel;

    // 4. Machine Overview Table
    const machineList = this.firstDefined(data, ['machines', 'machineData', 'fleet', 'assets']);
    if (Array.isArray(machineList) && machineList.length > 0) {
      mapped.machines = machineList.map((m, idx) => ({
        id: this.firstDefined(m, ['id', 'machine_id']) || `M-00${idx + 1}`,
        name: this.firstDefined(m, ['name', 'machineName', 'machine']) || `Machine #${idx + 1}`,
        status: String(this.firstDefined(m, ['status', 'healthStatus']) || 'Healthy'),
        health: this.firstDefined(m, ['health', 'healthScore']) || '90%'
      }));
    }

    // 5. Recent Alerts
    const alertList = this.firstDefined(data, ['alerts', 'recentAlerts', 'notifications']);
    if (Array.isArray(alertList)) {
      mapped.alerts = alertList.map(a => ({
        severity: String(this.firstDefined(a, ['severity', 'level', 'type']) || 'info').toLowerCase(),
        title: this.firstDefined(a, ['title', 'severity', 'level']) || 'Alert',
        machine: this.firstDefined(a, ['machine', 'machineName', 'asset']) || '',
        message: this.firstDefined(a, ['message', 'description', 'evidence', 'fault_explanation']) || '',
        time: this.firstDefined(a, ['time', 'timestamp', 'createdAt']) || 'Just now'
      }));
    }

    // 6. Repair Recommendations (from AI Maintenance Expert / Localisation Agent)
    const faultExp = this.firstDefined(data, ['fault_explanation', 'problem', 'cause', 'fault']);
    const suspComp = this.firstDefined(data, ['suspected_component', 'component', 'affected_component']);
    const inspSteps = this.firstDefined(data, ['inspection_steps', 'checks', 'recommended_checks']);
    const maintRec = this.firstDefined(data, ['maintenance_recommendations', 'action', 'repair_actions']);
    const urgency = this.firstDefined(data, ['urgency', 'severity', 'priority']);

    if (faultExp || inspSteps || maintRec) {
      mapped.repairGuidance = {
        summary: faultExp || 'Backend diagnostics received.',
        cause: suspComp ? `Suspected component: ${suspComp}. ${faultExp || ''}` : faultExp,
        checks: Array.isArray(inspSteps) ? inspSteps : (inspSteps ? [inspSteps] : []),
        action: Array.isArray(maintRec) ? maintRec.join('. ') : (maintRec || 'Follow technician inspection SOP.'),
        urgency: urgency || 'Normal'
      };
    }

    // 7. Hourly Bar Chart Data
    const chartReadings = this.firstDefined(data, ['chart', 'hourlyReadings', 'trendData']);
    if (Array.isArray(chartReadings) && chartReadings.length > 0) {
      mapped.chart = chartReadings;
    }

    return mapped;
  }

  /**
   * Start periodic background polling if configured
   */
  startPolling(callback, intervalMs = null) {
    this.stopPolling();
    const interval = intervalMs || this.config.getPollInterval();
    this.pollTimer = setInterval(async () => {
      const res = await this.sync();
      if (callback && typeof callback === 'function') {
        callback(res);
      }
    }, interval);
    console.log(`[MachinaApi] Polling scheduled every ${interval / 1000}s`);
  }

  stopPolling() {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
      console.log('[MachinaApi] Polling stopped');
    }
  }
}

// Global instance for dashboard consumption
window.MachinaApi = new MachinaApiService();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MachinaApiService;
}
