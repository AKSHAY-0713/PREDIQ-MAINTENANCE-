// ============================================================================
// MACHINA AI - COMPLETE ADMIN MANAGEMENT, WORKER, MACHINE & SENSOR SYSTEM
// ============================================================================

(function() {
  // Ensure MachinaBackend exists and extend it with comprehensive CRUD methods
  if (typeof window.MachinaBackend === 'undefined') {
    window.MachinaBackend = {};
  }
  const mb = window.MachinaBackend;

  // ── Default Seed Data ───────────────────────────────────────────────────────
  const DEFAULT_ADMINS = [
    { admin_id: 'ADM-001', name: 'Alex Sterling', email: 'alex.sterling@machina.ai', phone: '+1 (555) 019-2831', role: 'Super Admin', department: 'Executive Management', status: 'Active' },
    { admin_id: 'ADM-002', name: 'Marcus Vance', email: 'marcus.vance@machina.ai', phone: '+1 (555) 018-9942', role: 'Factory Manager', department: 'Operations & Machining', status: 'Active' },
    { admin_id: 'ADM-003', name: 'Sarah Connor', email: 'sarah.connor@machina.ai', phone: '+1 (555) 017-3310', role: 'Maintenance Lead', department: 'Plant Reliability & LOTO', status: 'Active' }
  ];

  const DEFAULT_WORKERS = [
    { worker_id: 'WRK-101', name: 'David Chen', email: 'david.chen@machina.ai', phone: '+1 (555) 201-8841', designation: 'Senior CNC Specialist', department: 'Machining & Tooling', assigned_machines: 'M-001, M-002', skills: '5-Axis CNC, G-code, Spindle Bearing Replacement', experience: '8 Years', shift_timing: 'Morning (06:00 - 14:00)', joining_date: '2021-03-15', status: 'Available' },
    { worker_id: 'WRK-102', name: 'Elena Rostova', email: 'elena.rostova@machina.ai', phone: '+1 (555) 202-7729', designation: 'Vibration & Reliability Engineer', department: 'Quality Control', assigned_machines: 'M-003, M-004', skills: 'FFT Analysis, ISO 10816, Laser Alignment', experience: '6 Years', shift_timing: 'Morning (06:00 - 14:00)', joining_date: '2022-06-10', status: 'On Mission' },
    { worker_id: 'WRK-103', name: 'James Rodriguez', email: 'james.rodriguez@machina.ai', phone: '+1 (555) 203-4411', designation: 'Hydraulics & Pneumatics Tech', department: 'Utilities & Pneumatics', assigned_machines: 'M-003', skills: 'Compressor Overhaul, Air Seals, Valve Calibration', experience: '5 Years', shift_timing: 'Evening (14:00 - 22:00)', joining_date: '2023-01-20', status: 'Available' },
    { worker_id: 'WRK-104', name: 'Priya Sharma', email: 'priya.sharma@machina.ai', phone: '+1 (555) 204-9988', designation: 'Fluid Systems Specialist', department: 'Fluid Handling', assigned_machines: 'M-004', skills: 'Centrifugal Pumps, Mechanical Seals, Flow Balancing', experience: '7 Years', shift_timing: 'Night (22:00 - 06:00)', joining_date: '2021-11-04', status: 'On Mission' }
  ];

  const DEFAULT_DEPARTMENTS = [
    { dept_id: 'DPT-01', name: 'Machining & Tooling', head: 'Marcus Vance', email: 'machining@machina.ai', description: 'Precision multi-axis CNC fabrication, milling, and tooling.' },
    { dept_id: 'DPT-02', name: 'Assembly & Packaging', head: 'Laura Hayes', email: 'assembly@machina.ai', description: 'Automated conveyor transport, robotics, and final packaging lines.' },
    { dept_id: 'DPT-03', name: 'Utilities & Pneumatics', head: 'Robert Taylor', email: 'utilities@machina.ai', description: 'Central high-pressure air compression, pneumatics, and cooling towers.' },
    { dept_id: 'DPT-04', name: 'Fluid Handling', head: 'Sarah Connor', email: 'fluids@machina.ai', description: 'Industrial water circulation, chemical dosing, and cooling pump systems.' },
    { dept_id: 'DPT-05', name: 'Quality Control', head: 'Dr. Aris Thorne', email: 'qc@machina.ai', description: 'Real-time sensor calibration, thermal imaging, and vibration QA.' }
  ];

  const DEFAULT_MISSIONS = [
    { mission_id: 'MSN-201', title: 'Spindle Bearing Thermal Diagnostic', machine_id: 'M-001', worker_id: 'WRK-101', priority: 'High', start_date: '2026-11-13', due_date: '2026-11-14', status: 'In Progress', progress: 65, remarks: 'Check infrared thermography on spindle housing and lubricate.' },
    { mission_id: 'MSN-202', title: 'Conveyor Roller Belt Tension Check', machine_id: 'M-002', worker_id: 'WRK-101', priority: 'Medium', start_date: '2026-11-12', due_date: '2026-11-15', status: 'Assigned', progress: 30, remarks: 'Verify tension gauge against 450N spec.' },
    { mission_id: 'MSN-203', title: 'Critical Water Pump Seal Replacement', machine_id: 'M-004', worker_id: 'WRK-104', priority: 'Emergency', start_date: '2026-11-13', due_date: '2026-11-13', status: 'In Progress', progress: 85, remarks: 'Execute full 6-point LOTO prior to pump casing disassembly.' }
  ];

  const DEFAULT_MAINTENANCE_LOGS = [
    { log_id: 'MNT-301', machine_id: 'M-004', technician: 'Priya Sharma', type: 'Corrective Emergency', scheduled_date: '2026-11-13', cost: 1450, parts: 'Silicon Carbide Mechanical Seal, EPDM O-Rings', status: 'In Progress', notes: 'Excessive thermal rise detected by telemetry. Emergency seal replacement underway.' },
    { log_id: 'MNT-302', machine_id: 'M-003', technician: 'James Rodriguez', type: 'Preventive Overhaul', scheduled_date: '2026-11-10', cost: 680, parts: 'Intake Air Filter Cartridge, Synthetic Oil 5L', status: 'Completed', notes: 'Cleaned intake manifold, replaced oil filter, zero vibration harmonics found post-test.' },
    { log_id: 'MNT-303', machine_id: 'M-001', technician: 'David Chen', type: 'Scheduled Inspection', scheduled_date: '2026-11-08', cost: 320, parts: 'Way-lube grease, spindle wipe pads', status: 'Completed', notes: 'Runout checked within 0.003mm tolerance. Passed safety inspection.' }
  ];

  const DEFAULT_MACHINES = [
    { machine_id: 'M-001', machine_name: 'CNC Machine #M-001', machine_type: 'CNC Machine', manufacturer: 'Siemens Precision', model_number: 'SINUMERIK 840D', serial_number: 'SN-CNC-84091', location: 'Sector 4 - Bay A', installation_date: '2022-01-15', assigned_department: 'Machining & Tooling', assigned_worker: 'David Chen', temp_threshold: 65.0, vib_threshold: 2.5, pressure_threshold: 8.0, rpm_threshold: 3000, status: 'Healthy', health_score: 96.0 },
    { machine_id: 'M-002', machine_name: 'Conveyor Belt #M-002', machine_type: 'Conveyor Belt', manufacturer: 'Bosch Rexroth', model_number: 'TS2plus-Heavy', serial_number: 'SN-CNV-55210', location: 'Assembly Line 1', installation_date: '2021-08-20', assigned_department: 'Assembly & Packaging', assigned_worker: 'David Chen', temp_threshold: 60.0, vib_threshold: 3.0, pressure_threshold: 4.0, rpm_threshold: 1200, status: 'Healthy', health_score: 93.0 },
    { machine_id: 'M-003', machine_name: 'Air Compressor #M-003', machine_type: 'Air Compressor', manufacturer: 'Atlas Copco', model_number: 'GA 75 VSD+', serial_number: 'SN-CMP-10934', location: 'Compressor Station 2', installation_date: '2020-11-05', assigned_department: 'Utilities & Pneumatics', assigned_worker: 'James Rodriguez', temp_threshold: 80.0, vib_threshold: 3.5, pressure_threshold: 9.0, rpm_threshold: 2500, status: 'Check Soon', health_score: 78.0 },
    { machine_id: 'M-004', machine_name: 'Water Pump #M-004', machine_type: 'Water Pump', manufacturer: 'Grundfos Industrial', model_number: 'CR 95-3', serial_number: 'SN-PMP-44812', location: 'Cooling Bay South', installation_date: '2022-04-12', assigned_department: 'Fluid Handling', assigned_worker: 'Priya Sharma', temp_threshold: 85.0, vib_threshold: 3.2, pressure_threshold: 6.5, rpm_threshold: 1800, status: 'Critical', health_score: 65.0 }
  ];

  const DEFAULT_NOTIFICATIONS = [
    { notif_id: 'AN-001', title: 'Mandatory LOTO Protocol Drill - Friday 10:00 AM', target: 'All Plant Personnel', severity: 'Warning', date: '2026-11-13' },
    { notif_id: 'AN-002', title: 'Scheduled Power Substation Maintenance & Surge Test', target: 'Department Heads & Leads', severity: 'Info', date: '2026-11-12' },
    { notif_id: 'AN-003', title: 'Water Pump #M-004 High Vibration Threshold Exceeded', target: 'Fluid Handling Maintenance', severity: 'Critical', date: '2026-11-13' }
  ];

  const DEFAULT_THRESHOLDS = {
    'M-001': { tempWarn: 50.0, tempCrit: 65.0, vibWarn: 1.5, vibCrit: 2.5, pressMin: 4.0, pressMax: 8.0, rpmMin: 1800, rpmMax: 3000 },
    'M-002': { tempWarn: 45.0, tempCrit: 60.0, vibWarn: 2.0, vibCrit: 3.0, pressMin: 1.5, pressMax: 4.0, rpmMin: 600, rpmMax: 1200 },
    'M-003': { tempWarn: 70.0, tempCrit: 80.0, vibWarn: 2.5, vibCrit: 3.5, pressMin: 5.0, pressMax: 9.0, rpmMin: 1200, rpmMax: 2500 },
    'M-004': { tempWarn: 75.0, tempCrit: 85.0, vibWarn: 2.6, vibCrit: 3.2, pressMin: 3.0, pressMax: 6.5, rpmMin: 900, rpmMax: 1800 }
  };

  // ── Helper: Local Storage wrapper ──────────────────────────────────────────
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

  // Attach data methods to MachinaBackend
  mb.getAdmins = function() { return getStore('admins', DEFAULT_ADMINS); };
  mb.saveAdmin = function(admin) {
    const list = mb.getAdmins();
    const idx = list.findIndex(a => a.admin_id === admin.admin_id);
    if (idx >= 0) list[idx] = Object.assign(list[idx], admin);
    else list.push(admin);
    setStore('admins', list);
    if (mb.supabaseClient) mb.supabaseClient.from('admins').upsert(admin).then(()=>{});
    return list;
  };
  mb.deleteAdmin = function(id) {
    let list = mb.getAdmins().filter(a => a.admin_id !== id);
    setStore('admins', list);
    if (mb.supabaseClient) mb.supabaseClient.from('admins').delete().eq('admin_id', id).then(()=>{});
    return list;
  };

  mb.getWorkers = function() { return getStore('workers', DEFAULT_WORKERS); };
  mb.saveWorker = function(worker) {
    const list = mb.getWorkers();
    const idx = list.findIndex(w => w.worker_id === worker.worker_id);
    if (idx >= 0) list[idx] = Object.assign(list[idx], worker);
    else list.push(worker);
    setStore('workers', list);
    if (mb.supabaseClient) mb.supabaseClient.from('workers').upsert(worker).then(()=>{});
    return list;
  };
  mb.deleteWorker = function(id) {
    let list = mb.getWorkers().filter(w => w.worker_id !== id);
    setStore('workers', list);
    if (mb.supabaseClient) mb.supabaseClient.from('workers').delete().eq('worker_id', id).then(()=>{});
    return list;
  };

  mb.getDepartments = function() { return getStore('departments', DEFAULT_DEPARTMENTS); };
  mb.saveDepartment = function(dept) {
    const list = mb.getDepartments();
    const idx = list.findIndex(d => d.dept_id === dept.dept_id);
    if (idx >= 0) list[idx] = Object.assign(list[idx], dept);
    else list.push(dept);
    setStore('departments', list);
    if (mb.supabaseClient) mb.supabaseClient.from('departments').upsert(dept).then(()=>{});
    return list;
  };
  mb.deleteDepartment = function(id) {
    let list = mb.getDepartments().filter(d => d.dept_id !== id);
    setStore('departments', list);
    if (mb.supabaseClient) mb.supabaseClient.from('departments').delete().eq('dept_id', id).then(()=>{});
    return list;
  };

  mb.getMachines = function() { return getStore('machines', DEFAULT_MACHINES); };
  mb.saveMachine = function(machine) {
    const list = mb.getMachines();
    const idx = list.findIndex(m => m.machine_id === machine.machine_id);
    if (idx >= 0) list[idx] = Object.assign(list[idx], machine);
    else list.push(machine);
    setStore('machines', list);
    if (mb.supabaseClient) mb.supabaseClient.from('machine').upsert(machine).then(()=>{});
    return list;
  };
  mb.deleteMachine = function(id) {
    let list = mb.getMachines().filter(m => m.machine_id !== id);
    setStore('machines', list);
    if (mb.supabaseClient) mb.supabaseClient.from('machine').delete().eq('machine_id', id).then(()=>{});
    return list;
  };

  mb.getMissions = function() { return getStore('missions', DEFAULT_MISSIONS); };
  mb.saveMission = function(mission) {
    const list = mb.getMissions();
    const idx = list.findIndex(m => m.mission_id === mission.mission_id);
    if (idx >= 0) list[idx] = Object.assign(list[idx], mission);
    else list.push(mission);
    setStore('missions', list);
    if (mb.supabaseClient) mb.supabaseClient.from('missions').upsert(mission).then(()=>{});
    return list;
  };
  mb.deleteMission = function(id) {
    let list = mb.getMissions().filter(m => m.mission_id !== id);
    setStore('missions', list);
    if (mb.supabaseClient) mb.supabaseClient.from('missions').delete().eq('mission_id', id).then(()=>{});
    return list;
  };

  mb.getMaintenanceLogs = function() { return getStore('maintenance_logs', DEFAULT_MAINTENANCE_LOGS); };
  mb.saveMaintenanceLog = function(log) {
    const list = mb.getMaintenanceLogs();
    const idx = list.findIndex(m => m.log_id === log.log_id);
    if (idx >= 0) list[idx] = Object.assign(list[idx], log);
    else list.push(log);
    setStore('maintenance_logs', list);
    if (mb.supabaseClient) mb.supabaseClient.from('maintenance_logs').upsert(log).then(()=>{});
    return list;
  };
  mb.deleteMaintenanceLog = function(id) {
    let list = mb.getMaintenanceLogs().filter(m => m.log_id !== id);
    setStore('maintenance_logs', list);
    if (mb.supabaseClient) mb.supabaseClient.from('maintenance_logs').delete().eq('log_id', id).then(()=>{});
    return list;
  };

  mb.getNotifications = function() { return getStore('notifications', DEFAULT_NOTIFICATIONS); };
  mb.saveNotification = function(notif) {
    const list = mb.getNotifications();
    const idx = list.findIndex(n => n.notif_id === notif.notif_id);
    if (idx >= 0) list[idx] = Object.assign(list[idx], notif);
    else list.unshift(notif);
    setStore('notifications', list);
    if (mb.supabaseClient) mb.supabaseClient.from('notifications').upsert(notif).then(()=>{});
    return list;
  };
  mb.deleteNotification = function(id) {
    let list = mb.getNotifications().filter(n => n.notif_id !== id);
    setStore('notifications', list);
    if (mb.supabaseClient) mb.supabaseClient.from('notifications').delete().eq('notif_id', id).then(()=>{});
    return list;
  };

  mb.getThresholds = function(mId) {
    const all = getStore('thresholds', DEFAULT_THRESHOLDS);
    return all[mId] || { tempWarn: 70, tempCrit: 80, vibWarn: 2.5, vibCrit: 3.5, pressMin: 3.0, pressMax: 7.0, rpmMin: 1000, rpmMax: 2000 };
  };
  mb.saveThresholds = function(mId, thresholds) {
    const all = getStore('thresholds', DEFAULT_THRESHOLDS);
    all[mId] = thresholds;
    setStore('thresholds', all);
    if (mb.thresholds) mb.thresholds[mId] = thresholds;
    if (mb.supabaseClient) mb.supabaseClient.from('sensor_thresholds').upsert({ machine_id: mId, ...thresholds }).then(()=>{});
    return all[mId];
  };

  mb.getProfile = function() {
    return getStore('profile', {
      name: 'Alex Sterling',
      email: 'alex.sterling@machina.ai',
      phone: '+1 (555) 019-2831',
      role: 'Factory Manager',
      department: 'Sector 4 Operations'
    });
  };
  mb.saveProfile = function(profile) {
    setStore('profile', profile);
    return profile;
  };
})();
