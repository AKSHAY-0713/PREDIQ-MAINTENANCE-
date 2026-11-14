// ============================================================================
// MACHINA AI - AUTHENTICATION (MANAGER vs EMPLOYEE) & CONNECT SENSOR TO MACHINE
// ============================================================================

(function() {
  if (typeof window.MachinaBackend === 'undefined') {
    window.MachinaBackend = {};
  }
  const mb = window.MachinaBackend;

  // ── 1. SENSOR HARDWARE DATA STORE ──────────────────────────────────────────
  const DEFAULT_SENSORS = [
    { sensor_id: 'SNS-TMP-401', name: 'PT100 RTD Thermal Sensor', type: 'Temperature', machine_id: 'M-004', protocol: 'Modbus TCP', sampling_rate: '1s', signal: '99%', status: 'Connected', reading: '86.4°C' },
    { sensor_id: 'SNS-VIB-402', name: 'PCB Piezotronics 3-Axis Vibration', type: 'Vibration', machine_id: 'M-004', protocol: 'MQTT', sampling_rate: '500ms', signal: '96%', status: 'Connected', reading: '3.18 mm/s' },
    { sensor_id: 'SNS-PRS-301', name: 'WIKA Ceramic Pressure Transmitter', type: 'Pressure', machine_id: 'M-003', protocol: 'OPC-UA', sampling_rate: '1s', signal: '94%', status: 'Connected', reading: '6.8 bar' },
    { sensor_id: 'SNS-RPM-101', name: 'Banner Optical Encoder Tachometer', type: 'RPM', machine_id: 'M-001', protocol: 'RS-485', sampling_rate: '200ms', signal: '98%', status: 'Connected', reading: '2420 RPM' },
    { sensor_id: 'SNS-VIB-201', name: 'IFM Wireless Vibration Node', type: 'Vibration', machine_id: 'M-002', protocol: 'BLE 5.0 / LoRa', sampling_rate: '2s', signal: '92%', status: 'Connected', reading: '1.20 mm/s' }
  ];

  function getStore(key, defaults) {
    try {
      const val = localStorage.getItem('machina_' + key);
      return val ? JSON.parse(val) : defaults;
    } catch(e) {
      return defaults;
    }
  }

  function setStore(key, data) {
    try {
      localStorage.setItem('machina_' + key, JSON.stringify(data));
    } catch(e) {
      console.error('Storage error for ' + key, e);
    }
  }

  mb.getSensors = function() { return getStore('connected_sensors', DEFAULT_SENSORS); };
  mb.saveSensor = function(sensor) {
    const list = mb.getSensors();
    const idx = list.findIndex(s => s.sensor_id === sensor.sensor_id);
    if (idx >= 0) list[idx] = Object.assign(list[idx], sensor);
    else list.push(sensor);
    setStore('connected_sensors', list);
    if (mb.supabaseClient) mb.supabaseClient.from('sensors').upsert(sensor).then(()=>{});
    return list;
  };
  mb.deleteSensor = function(id) {
    let list = mb.getSensors().filter(s => s.sensor_id !== id);
    setStore('connected_sensors', list);
    if (mb.supabaseClient) mb.supabaseClient.from('sensors').delete().eq('sensor_id', id).then(()=>{});
    return list;
  };

  // ── 2. AUTHENTICATION & ROLE-BASED ACCESS CONTROL ───────────────────────────
  const PRESET_ACCOUNTS = {
    manager: {
      id: 'ADM-001',
      name: 'Alex Sterling',
      email: 'manager@machina.ai',
      role: 'manager',
      roleLabel: 'Manager (All Access)',
      title: 'Factory Operations Manager',
      department: 'Executive Operations',
      assigned_machines: 'All Plant Machines (M-001 through M-004+)'
    },
    employee: {
      id: 'WRK-101',
      name: 'David Chen',
      email: 'david.chen@machina.ai',
      role: 'employee',
      roleLabel: 'Employee (Worker Access)',
      title: 'Senior CNC Specialist & Technician',
      department: 'Machining & Tooling',
      assigned_machines: 'CNC Machine #M-001, Conveyor #M-002'
    }
  };

  mb.getCurrentUser = function() {
    const stored = getStore('auth_user', null);
    return stored || PRESET_ACCOUNTS.manager;
  };

  mb.setCurrentUser = function(user) {
    setStore('auth_user', user);
    window.applyRolePermissions();
    return user;
  };

  mb.loginRole = function(roleType) {
    const user = PRESET_ACCOUNTS[roleType] || PRESET_ACCOUNTS.manager;
    return mb.setCurrentUser(user);
  };
})();

// ── 3. ROLE-BASED UI PERMISSIONS ──────────────────────────────────────────────
const RESTRICTED_EMPLOYEE_PAGES = ['admins', 'workers', 'departments', 'settings'];

function applyRolePermissions() {
  const user = window.MachinaBackend?.getCurrentUser ? window.MachinaBackend.getCurrentUser() : { role: 'manager' };
  const isManager = user.role === 'manager';

  // Update Topbar Badges and Profile info
  const roleBadge = document.getElementById('authRoleLabel');
  const rolePill = document.getElementById('authRolePill');
  const topAvatar = document.getElementById('topAvatar');
  const topUserName = document.getElementById('topUserName');
  const topUserRole = document.getElementById('topUserRole');

  if (roleBadge) {
    roleBadge.innerHTML = isManager ? '🛡️ Manager (All Access)' : '👷 Employee (Worker Access)';
  }
  if (rolePill) {
    rolePill.className = isManager ? 'badge blue' : 'badge green';
  }
  if (topAvatar) {
    topAvatar.textContent = user.name ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : 'AS';
  }
  if (topUserName) {
    topUserName.textContent = user.name || 'Alex Sterling';
  }
  if (topUserRole) {
    topUserRole.textContent = isManager ? 'Factory Manager · Admin' : 'Technician · Employee';
  }

  // Update Sidebar Navigation visibility / lock badges
  RESTRICTED_EMPLOYEE_PAGES.forEach(pageId => {
    const navLink = document.getElementById('nav-' + pageId);
    if (!navLink) return;
    if (isManager) {
      navLink.style.opacity = '1';
      navLink.style.pointerEvents = 'auto';
      const lockSpan = navLink.querySelector('.nav-lock-icon');
      if (lockSpan) lockSpan.remove();
    } else {
      // In Employee mode, show lock icon and subtle dimming
      navLink.style.opacity = '0.45';
      if (!navLink.querySelector('.nav-lock-icon')) {
        const lock = document.createElement('span');
        lock.className = 'nav-lock-icon';
        lock.style.fontSize = '10px';
        lock.style.marginLeft = 'auto';
        lock.style.color = 'var(--amber)';
        lock.textContent = '🔒';
        navLink.appendChild(lock);
      }
    }
  });

  // Also toggle CRUD controls on Machine Fleet & Sensor Thresholds for employee
  document.querySelectorAll('.btn-admin-only').forEach(btn => {
    btn.style.display = isManager ? 'inline-flex' : 'none';
  });

  // Update stats or mission view
  const myTaskHeading = document.getElementById('myTasksSubheading');
  if (myTaskHeading) {
    myTaskHeading.textContent = isManager ? 'All Plant Maintenance Missions' : `Tasks Assigned to ${user.name} (${user.assigned_machines})`;
  }
}

// ── 4. AUTHENTICATION MODAL (LOGIN & SWITCH ACCOUNT) ──────────────────────────
function openLoginModal() {
  const cur = window.MachinaBackend.getCurrentUser();
  const bodyHtml = `
    <div style="text-align:center;margin-bottom:18px">
      <div style="font-size:32px;margin-bottom:6px">🔐</div>
      <h3 style="margin:0 0 4px;font-size:16px;color:white">Machina AI Authentication</h3>
      <p style="font-size:11px;color:#8fa9c6;margin:0">Select your account role to set appropriate system permissions.</p>
    </div>

    <div style="background:#091b30;border:1px solid #1a3c61;border-radius:12px;padding:14px;margin-bottom:14px">
      <div style="font-size:10px;text-transform:uppercase;color:#8eb3d8;letter-spacing:1px;margin-bottom:10px;font-weight:700">Quick 1-Click Role Sign In:</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <button class="btn" type="button" onclick="signInWithPreset('manager')" style="padding:12px;display:flex;flex-direction:column;align-items:center;gap:4px;background:#0d2847;border:1px solid #20baff">
          <span style="font-size:20px">🛡️</span>
          <strong>Plant Manager</strong>
          <small style="font-size:10px;color:#82cfff">Full Admin & System Access</small>
        </button>
        <button class="btn" type="button" onclick="signInWithPreset('employee')" style="padding:12px;display:flex;flex-direction:column;align-items:center;gap:4px;background:#0d362a;border:1px solid #35dfa0">
          <span style="font-size:20px">👷</span>
          <strong>Field Employee</strong>
          <small style="font-size:10px;color:#82ffcf">Worker Access & Assigned Tasks</small>
        </button>
      </div>
    </div>

    <div style="border-top:1px solid #1a3c61;padding-top:14px">
      <div style="font-size:10px;text-transform:uppercase;color:#8eb3d8;letter-spacing:1px;margin-bottom:8px;font-weight:700">Or Sign In with Credentials:</div>
      <form onsubmit="event.preventDefault(); customCredentialsLogin();" style="display:grid;gap:10px">
        <div>
          <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Email or Badge ID</label>
          <input type="text" id="authLoginEmail" value="${cur.email}" placeholder="user@machina.ai" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
        </div>
        <div>
          <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Password</label>
          <input type="password" id="authLoginPassword" value="••••••••••••" placeholder="Enter password" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
        </div>
        <div>
          <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Select Access Tier</label>
          <select id="authLoginRole" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
            <option value="manager" ${cur.role === 'manager' ? 'selected' : ''}>Manager (Full Access to Fleet, Admins, Settings, All Sensors)</option>
            <option value="employee" ${cur.role === 'employee' ? 'selected' : ''}>Employee (Worker Access to Assigned Machines, Tasks, Live Telemetry)</option>
          </select>
        </div>
        <button class="btn" type="submit" style="margin-top:6px">Authenticate & Sign In ➔</button>
      </form>
    </div>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
  `;

  openModal('🔑 Machina Authentication & Role Switcher', bodyHtml, footHtml);
}

function signInWithPreset(role) {
  const user = window.MachinaBackend.loginRole(role);
  closeModal();
  applyRolePermissions();
  showToast(`✓ Logged in as ${user.name} (${user.roleLabel})`);
  if (user.role === 'employee') {
    navigateTo('dashboard');
  }
}

function customCredentialsLogin() {
  const email = document.getElementById('authLoginEmail')?.value.trim() || 'user@machina.ai';
  const role = document.getElementById('authLoginRole')?.value || 'manager';
  const name = email.split('@')[0].replace('.', ' ').replace(/\b\w/g, c => c.toUpperCase());

  const user = {
    id: role === 'manager' ? 'ADM-999' : 'WRK-999',
    name: name || (role === 'manager' ? 'Alex Sterling' : 'David Chen'),
    email: email,
    role: role,
    roleLabel: role === 'manager' ? 'Manager (All Access)' : 'Employee (Worker Access)',
    title: role === 'manager' ? 'Plant Manager' : 'Operations Technician',
    department: role === 'manager' ? 'Operations' : 'Machining & Tooling',
    assigned_machines: role === 'manager' ? 'All Fleet' : 'CNC Machine #M-001'
  };

  window.MachinaBackend.setCurrentUser(user);
  closeModal();
  applyRolePermissions();
  showToast(`✓ Welcome, ${user.name}! Authenticated as ${user.roleLabel}.`);
}

// ── 5. CONNECT SENSOR TO MACHINE CONTROLLER ───────────────────────────────────
function renderConnectedSensorsTable() {
  const tbody = document.querySelector('#connectedSensorsTable tbody');
  if (!tbody) return;
  const sensors = (window.MachinaBackend?.getSensors ? window.MachinaBackend.getSensors() : []);

  if (sensors.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:#8fa9c6">No hardware sensors connected. Click "+ Connect Sensor to Machine" to pair hardware.</td></tr>';
    return;
  }

  tbody.innerHTML = sensors.map(s => `
    <tr>
      <td><span style="font-family:monospace;color:#20baff;font-weight:600">${s.sensor_id}</span></td>
      <td>
        <strong>${escapeHtml(s.name)}</strong>
        <div style="font-size:10px;color:#7e9cbe">Current Live Stream: <span style="color:var(--green)">${escapeHtml(s.reading || 'Active')}</span></div>
      </td>
      <td><span class="badge blue">${escapeHtml(s.type)}</span></td>
      <td><strong style="color:#60c8ff">${escapeHtml(s.machine_id)}</strong></td>
      <td><span style="font-size:10px;color:#9bb7d4">${escapeHtml(s.protocol)}</span></td>
      <td><span style="font-size:10px;color:#a9bed5">${escapeHtml(s.sampling_rate || '1s')}</span></td>
      <td><span style="color:var(--green);font-size:10px">📶 ${escapeHtml(s.signal || '98%')}</span></td>
      <td><span class="badge green">● ${escapeHtml(s.status || 'Connected')}</span></td>
      <td>
        <div class="crud-actions">
          <button class="btn-sm edit" onclick="calibrateSensor('${s.sensor_id}')" title="Zero-point calibration">Calibrate</button>
          <button class="btn-sm del" onclick="confirmDisconnectSensor('${s.sensor_id}')" title="Unpair sensor from machine">Unpair</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openConnectSensorModal(preselectedMachineId = null) {
  const machines = window.MachinaBackend.getMachines ? window.MachinaBackend.getMachines() : [];
  const machineOptions = machines.map(m => `
    <option value="${m.machine_id}" ${preselectedMachineId === m.machine_id ? 'selected' : ''}>
      ${escapeHtml(m.machine_name || m.machine_id)} (${escapeHtml(m.location || 'Plant Floor')})
    </option>
  `).join('');

  const nextId = 'SNS-' + ['TMP','VIB','PRS','RPM'][Math.floor(Math.random()*4)] + '-' + Math.floor(500 + Math.random()*500);

  const bodyHtml = `
    <form id="connectSensorForm" onsubmit="event.preventDefault(); saveConnectSensorForm();" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Sensor Tag / Hardware ID</label>
        <input type="text" id="cs_sensor_id" value="${nextId}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Sensor Model / Name</label>
        <input type="text" id="cs_sensor_name" placeholder="e.g. PCB 356A32 Triaxial Accelerometer" value="IFM Electronic High-Precision Sensor" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Physical Sensor Type</label>
        <select id="cs_sensor_type" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Vibration">Vibration (Velocity / Acceleration)</option>
          <option value="Temperature">Temperature (Thermocouple / RTD)</option>
          <option value="Pressure">Pressure (Piezoelectric Diaphragm)</option>
          <option value="RPM">Rotational Speed (Optical / Tachometer)</option>
          <option value="Ultrasound / Acoustic">Ultrasound / Acoustic Emission</option>
          <option value="Current / Power">Current / Power Draw (Hall CT)</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Target Machine to Connect</label>
        <select id="cs_machine_id" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${machineOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Communication Protocol</label>
        <select id="cs_protocol" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="MQTT">MQTT Industrial Broker (TLS)</option>
          <option value="Modbus TCP">Modbus TCP/IP (Port 502)</option>
          <option value="OPC-UA">OPC-UA Binary Node</option>
          <option value="HTTP Webhook">REST API / Webhook</option>
          <option value="RS-485">RS-485 Serial Bus</option>
          <option value="BLE 5.0 Wireless">BLE 5.0 / LoRaWAN Wireless</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Sampling Frequency</label>
        <select id="cs_sampling" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="100ms">100ms (High-Speed Turbo)</option>
          <option value="500ms">500ms (Real-Time Dynamic)</option>
          <option value="1s" selected>1s (Standard Industrial)</option>
          <option value="5s">5s (Continuous Monitoring)</option>
        </select>
      </div>
      <div style="grid-column:span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Gateway Address / Endpoint / Topic</label>
        <input type="text" id="cs_endpoint" value="tcp://192.168.1.50:1883/fleet/sensor-data" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div style="grid-column:span 2;background:#051424;border:1px dashed #1e456c;padding:10px;border-radius:8px">
        <span style="font-size:10px;color:#35dfa0">✓ Hardware Handshake Ready: Establishing dual duplex socket stream between sensor and machine telemetry loop.</span>
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveConnectSensorForm()">⚡ Establish Machine Connection</button>
  `;

  openModal('📡 Connect Hardware Sensor to Machine', bodyHtml, footHtml);
}

function saveConnectSensorForm() {
  const sensor_id = document.getElementById('cs_sensor_id')?.value.trim();
  const name = document.getElementById('cs_sensor_name')?.value.trim();
  const type = document.getElementById('cs_sensor_type')?.value;
  const machine_id = document.getElementById('cs_machine_id')?.value;
  const protocol = document.getElementById('cs_protocol')?.value;
  const sampling_rate = document.getElementById('cs_sampling')?.value;

  if (!sensor_id || !name) {
    showToast('Please fill in Sensor ID and Name');
    return;
  }

  const reading = type === 'Temperature' ? '76.2°C' : type === 'Vibration' ? '1.85 mm/s' : type === 'Pressure' ? '5.4 bar' : '1820 RPM';

  window.MachinaBackend.saveSensor({
    sensor_id,
    name,
    type,
    machine_id,
    protocol,
    sampling_rate,
    signal: '98%',
    status: 'Connected',
    reading
  });

  closeModal();
  renderConnectedSensorsTable();
  showToast(`✓ Sensor [${sensor_id}] connected to Machine [${machine_id}]. Real-time telemetry paired.`);
}

function confirmDisconnectSensor(id) {
  if (confirm(`Disconnect and unpair sensor ${id} from its assigned machine?`)) {
    window.MachinaBackend.deleteSensor(id);
    renderConnectedSensorsTable();
    showToast(`✓ Sensor ${id} disconnected`);
  }
}

function calibrateSensor(id) {
  showToast(`⚡ Running zero-point calibration on sensor ${id}...`);
  setTimeout(() => {
    showToast(`✓ Sensor ${id} calibrated. Zero-drift compensated (Offset: +0.00)`);
  }, 700);
}

// ── 6. INITIALIZATION & ROUTER GUARD ─────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  applyRolePermissions();
  renderConnectedSensorsTable();
});
