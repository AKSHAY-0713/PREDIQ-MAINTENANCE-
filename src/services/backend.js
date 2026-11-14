/**
 * MACHINA AI Predictive Maintenance - Backend Service Architecture
 * Manages:
 * 1. Supabase client initialization & queries (machine, telemetry, alerts, predictions, logs, thresholds)
 * 2. SNS Workbench Webhook integration (predictive maintenance AI agent)
 * 3. Telemetry ingestion, threshold validation, health score calculation, and automated alert generation
 * 4. Dual-mode persistence: Supabase cloud DB when credentials present, seamless local cache fallback
 */

class MachinaBackendService {
  constructor() {
    this.supabaseClient = null;
    this.isSupabaseConnected = false;

    // Config defaults
    this.config = {
      supabaseUrl: localStorage.getItem('machina_supabase_url') || '',
      supabaseKey: localStorage.getItem('machina_supabase_key') || '',
      webhookUrl: localStorage.getItem('machina_production_webhook_url') || 'https://api.agents.snsihub.ai/webhook/0210ba9a-3b98-49bf-9a32-6a0f13fd467b',
      pollInterval: parseInt(localStorage.getItem('machina_poll_interval_ms') || '30000', 10),
      autoSync: localStorage.getItem('machina_auto_sync_enabled') === 'true'
    };

    // Sensor thresholds reference (mirrored from Supabase public.sensor_thresholds)
    this.thresholds = {
      'M-001': { tempWarn: 50.0, tempCrit: 65.0, vibWarn: 1.5, vibCrit: 2.5, pressMin: 4.0, pressMax: 8.0 },
      'M-002': { tempWarn: 45.0, tempCrit: 60.0, vibWarn: 2.0, vibCrit: 3.0, pressMin: 1.5, pressMax: 4.0 },
      'M-003': { tempWarn: 70.0, tempCrit: 80.0, vibWarn: 2.5, vibCrit: 3.5, pressMin: 5.0, pressMax: 9.0 },
      'M-004': { tempWarn: 75.0, tempCrit: 85.0, vibWarn: 2.6, vibCrit: 3.2, pressMin: 3.0, pressMax: 6.5 }
    };

    this.initSupabaseClient();
  }

  // Initialize official Supabase client if credentials exist in localStorage/env
  initSupabaseClient() {
    if (this.config.supabaseUrl && this.config.supabaseKey && window.supabase) {
      try {
        this.supabaseClient = window.supabase.createClient(this.config.supabaseUrl, this.config.supabaseKey);
        this.isSupabaseConnected = true;
        console.log('[MachinaBackend] Supabase Client Initialized:', this.config.supabaseUrl);
      } catch (e) {
        console.error('[MachinaBackend] Supabase init error:', e);
        this.isSupabaseConnected = false;
      }
    }
  }

  setSupabaseCredentials(url, key) {
    this.config.supabaseUrl = (url || '').trim();
    this.config.supabaseKey = (key || '').trim();
    localStorage.setItem('machina_supabase_url', this.config.supabaseUrl);
    localStorage.setItem('machina_supabase_key', this.config.supabaseKey);
    this.initSupabaseClient();
    return this.isSupabaseConnected;
  }

  // ─── 1. MACHINES API ────────────────────────────────────────────────────────
  async getMachines() {
    if (this.isSupabaseConnected && this.supabaseClient) {
      const { data, error } = await this.supabaseClient
        .from('machine')
        .select('*')
        .order('machine_id', { ascending: true });
      if (!error && data && data.length > 0) return data;
    }
    // Standard baseline machines
    return [
      { machine_id: 'M-001', machine_name: 'CNC Machine #M-001', machine_type: 'CNC Machine', status: 'Healthy', health_score: 96.0 },
      { machine_id: 'M-002', machine_name: 'Conveyor Belt #M-002', machine_type: 'Conveyor Belt', status: 'Healthy', health_score: 93.0 },
      { machine_id: 'M-003', machine_name: 'Air Compressor #M-003', machine_type: 'Air Compressor', status: 'Check Soon', health_score: 78.0 },
      { machine_id: 'M-004', machine_name: 'Water Pump #M-004', machine_type: 'Water Pump', status: 'Critical', health_score: 65.0 }
    ];
  }

  // ─── 2. TELEMETRY PROCESSING & PERSISTENCE ──────────────────────────────────
  async saveTelemetry(telemetryData) {
    // 1. Validate incoming readings
    const validated = {
      machine_id: telemetryData.machine_id || 'M-004',
      temperature: parseFloat(telemetryData.temperature || telemetryData.temp || 0),
      vibration: parseFloat(telemetryData.vibration || telemetryData.vib || 0),
      pressure: parseFloat(telemetryData.pressure || telemetryData.press || 0),
      rpm: parseInt(telemetryData.rpm || 0, 10),
      recorded_at: new Date().toISOString()
    };

    // 2. Insert into Supabase if connected
    if (this.isSupabaseConnected && this.supabaseClient) {
      try {
        await this.supabaseClient.from('telemetry').insert([validated]);
      } catch (e) {
        console.warn('[MachinaBackend] Telemetry insert failed:', e);
      }
    }

    // 3. Evaluate health score & automated alerts based on thresholds
    const analysis = this.analyzeSensorReadings(validated);

    // 4. Update machine table in Supabase
    if (this.isSupabaseConnected && this.supabaseClient) {
      try {
        await this.supabaseClient
          .from('machine')
          .update({
            status: analysis.status,
            health_score: analysis.healthScore,
            updated_at: new Date().toISOString()
          })
          .eq('machine_id', validated.machine_id);
      } catch (e) {
        console.warn('[MachinaBackend] Machine status update failed:', e);
      }
    }

    return analysis;
  }

  // ─── 3. HEALTH & ABNORMALITY CALCULATION ENGINE ─────────────────────────────
  analyzeSensorReadings(reading) {
    const t = this.thresholds[reading.machine_id] || this.thresholds['M-004'];
    let status = 'Healthy';
    let healthScore = 95.0;
    const abnormalParams = [];

    // Temperature check
    if (reading.temperature >= t.tempCrit) {
      status = 'Critical';
      healthScore = Math.min(healthScore, 65.0);
      abnormalParams.push(`Temperature ${reading.temperature}°C >= Critical ${t.tempCrit}°C`);
    } else if (reading.temperature >= t.tempWarn) {
      if (status !== 'Critical') status = 'Check Soon';
      healthScore = Math.min(healthScore, 78.0);
      abnormalParams.push(`Temperature ${reading.temperature}°C >= Warning ${t.tempWarn}°C`);
    }

    // Vibration check
    if (reading.vibration >= t.vibCrit) {
      status = 'Critical';
      healthScore = Math.min(healthScore, 62.0);
      abnormalParams.push(`Vibration ${reading.vibration} mm/s >= Critical ${t.vibCrit} mm/s`);
    } else if (reading.vibration >= t.vibWarn) {
      if (status !== 'Critical') status = 'Check Soon';
      healthScore = Math.min(healthScore, 80.0);
      abnormalParams.push(`Vibration ${reading.vibration} mm/s >= Warning ${t.vibWarn} mm/s`);
    }

    // Pressure check
    if (reading.pressure < t.pressMin || reading.pressure > t.pressMax) {
      if (status !== 'Critical') status = 'Check Soon';
      healthScore = Math.min(healthScore, 82.0);
      abnormalParams.push(`Pressure ${reading.pressure} bar outside normal range (${t.pressMin}-${t.pressMax})`);
    }

    return {
      status,
      healthScore,
      anomalyDetected: abnormalParams.length > 0,
      abnormalParams,
      reading
    };
  }

  // ─── 4. ALERTS API & ACKNOWLEDGEMENT ────────────────────────────────────────
  async getAlerts() {
    if (this.isSupabaseConnected && this.supabaseClient) {
      const { data, error } = await this.supabaseClient
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);
      if (!error && data && data.length > 0) return data;
    }
    return [
      { id: 1, machine_id: 'M-004', severity: 'critical', alert_type: 'Overtemperature', message: 'Bearing temperature 86.4°C exceeds 85°C threshold. Risk of seal seizure.', status: 'active', created_at: '01:15 PM' },
      { id: 2, machine_id: 'M-002', severity: 'warning', alert_type: 'Vibration Harmonic', message: 'Vibration sensor detecting 2.8 mm/s radial oscillation on primary roller drive.', status: 'active', created_at: '12:40 PM' },
      { id: 3, machine_id: 'M-001', severity: 'info', alert_type: 'Routine Lubrication', message: 'Routine lubrication and spindle calibration scheduled for shift changeover.', status: 'active', created_at: '11:30 AM' }
    ];
  }

  async acknowledgeAllAlerts() {
    if (this.isSupabaseConnected && this.supabaseClient) {
      try {
        await this.supabaseClient
          .from('alerts')
          .update({ status: 'acknowledged', acknowledged_at: new Date().toISOString() })
          .eq('status', 'active');
      } catch (e) {
        console.warn('[MachinaBackend] Alerts acknowledgement error:', e);
      }
    }
    return { success: true };
  }

  // ─── 5. SNS WORKBENCH AI WORKFLOW DISPATCH ─────────────────────────────────
  async analyzeWithSNSWorkbench(machineId) {
    const machineCatalog = {
      'M-004': { id: 'M-004', type: 'Water Pump', temp: 86.4, vib: 3.4, press: 4.8, rpm: 1450, current: 18.2 },
      'M-003': { id: 'M-003', type: 'Air Compressor', temp: 68.0, vib: 2.8, press: 7.2, rpm: 1750, current: 22.0 },
      'M-002': { id: 'M-002', type: 'Conveyor Belt', temp: 38.0, vib: 1.4, press: 2.1, rpm: 920, current: 8.5 },
      'M-001': { id: 'M-001', type: 'CNC Machine', temp: 42.0, vib: 0.8, press: 6.0, rpm: 3200, current: 14.0 }
    };
    const sel = machineCatalog[machineId] || machineCatalog['M-004'];

    const payload = {
      machine_id: sel.id,
      machine_type: sel.type,
      timestamp: new Date().toISOString(),
      sensors: {
        temperature_c: sel.temp,
        vibration_rms_mm_s: sel.vib,
        current_a: sel.current
      }
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(this.config.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json, text/plain, */*' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const text = await response.text();
      let parsed = {};
      try {
        parsed = JSON.parse(text);
        if (parsed.output || parsed.response || parsed.text) {
          const inner = parsed.output || parsed.response || parsed.text;
          const match = typeof inner === 'string' && inner.match(/\{[\s\S]*\}/);
          if (match) parsed = JSON.parse(match[0]);
        }
      } catch (e) {
        parsed = { status: 'Received', message: text };
      }

      // Save prediction to Supabase
      if (this.isSupabaseConnected && this.supabaseClient) {
        try {
          await this.supabaseClient.from('predictions').insert([{
            machine_id: sel.id,
            predicted_issue: parsed.evidence ? (Array.isArray(parsed.evidence) ? parsed.evidence.join(' ') : parsed.evidence) : 'Sensor pattern evaluated',
            probability: parsed.anomaly_detected ? 92.4 : 10.0,
            recommended_action: parsed.status || 'Follow inspection SOP',
            prediction_time: new Date().toISOString()
          }]);
        } catch (e) {}
      }

      return { success: true, data: parsed, machine: sel };
    } catch (err) {
      clearTimeout(timeoutId);
      return { success: false, error: err.message, machine: sel };
    }
  }

  // ─── 6. MAINTENANCE LOGS ───────────────────────────────────────────────────
  async getMaintenanceLogs() {
    if (this.isSupabaseConnected && this.supabaseClient) {
      const { data, error } = await this.supabaseClient
        .from('maintenance_logs')
        .select('*')
        .order('maintenance_date', { ascending: false });
      if (!error && data && data.length > 0) return data;
    }
    return [
      { id: 1, machine_id: 'M-004', maintenance_type: 'Corrective Inspection', description: 'Overtemperature investigation', technician: 'T. Ramesh', maintenance_date: '2026-11-13', status: 'In Progress' },
      { id: 2, machine_id: 'M-002', maintenance_type: 'Diagnostic Check', description: 'Vibration harmonic diagnostic', technician: 'K. Patel', maintenance_date: '2026-11-12', status: 'Scheduled' },
      { id: 3, machine_id: 'M-001', maintenance_type: 'Preventive Maintenance', description: 'Lubrication & spindle calibration', technician: 'S. Kumar', maintenance_date: '2026-11-10', status: 'Completed' },
      { id: 4, machine_id: 'M-003', maintenance_type: 'Inspection', description: 'Belt tension & bearing inspection', technician: 'T. Ramesh', maintenance_date: '2026-11-08', status: 'Completed' }
    ];
  }
}

// Attach to window
window.MachinaBackend = new MachinaBackendService();
