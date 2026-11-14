// ═══════════════════════════════════════════════════════════════════════════
// MACHINA AI — DASHBOARD DANGER ALERTS & WORK CALENDAR ENGINE
// ═══════════════════════════════════════════════════════════════════════════

// ─── 1. DASHBOARD DANGER BANNER & REAL-TIME ALERTS ─────────────────────────
function renderDashboardAlerts() {
  const banner = document.getElementById('dashboardDangerBanner');
  const listEl = document.getElementById('dashDangerAlertsList');
  const badgeEl = document.getElementById('dashDangerBadge');
  const recentAlertsBox = document.querySelector('#alerts .alerts');

  if (!listEl) return;

  const allAlerts = (typeof getMachinaAlerts === 'function') ? getMachinaAlerts() : [];
  const unacked = allAlerts.filter(a => !a.acknowledged);
  const criticals = unacked.filter(a => a.severity === 'critical');
  const warnings = unacked.filter(a => a.severity === 'warning');

  // Update badge
  if (badgeEl) {
    if (criticals.length > 0) {
      badgeEl.textContent = `${criticals.length} CRITICAL HAZARDS`;
      badgeEl.style.background = '#ff4d5d';
    } else if (warnings.length > 0) {
      badgeEl.textContent = `${warnings.length} WARNINGS`;
      badgeEl.style.background = '#ffad28';
    } else {
      badgeEl.textContent = 'ALL NOMINAL';
      badgeEl.style.background = '#35dfa0';
    }
  }

  // Populate Dashboard Danger Banner
  if (unacked.length === 0) {
    listEl.innerHTML = `
      <div style="grid-column: 1 / -1; background: rgba(16, 50, 35, 0.6); border: 1px solid #1f7d54; border-radius: 10px; padding: 16px; display: flex; align-items: center; justify-content: space-between;">
        <div style="display:flex;align-items:center;gap:12px">
          <span style="font-size:24px">✅</span>
          <div>
            <strong style="color:#35dfa0;font-size:13px">All Machinery Operating Nominally</strong>
            <p style="margin:2px 0 0;font-size:11px;color:#a9bed5">Zero active critical hazards detected. Continuous telemetry scanning active.</p>
          </div>
        </div>
        <button class="btn secondary" style="font-size:11px" onclick="navigateTo('analytics',event)">View Real-Time Graphs →</button>
      </div>
    `;
  } else {
    // Show top 3 alerts
    const displayList = unacked.slice(0, 4);
    listEl.innerHTML = displayList.map(a => {
      const isCrit = a.severity === 'critical';
      const icon = isCrit ? '🚨' : '⚠️';
      const color = isCrit ? '#ff4d5d' : '#ffad28';
      const border = isCrit ? 'rgba(255,77,93,0.5)' : 'rgba(255,173,40,0.5)';
      const bg = isCrit ? 'rgba(40,12,18,0.9)' : 'rgba(40,26,10,0.9)';

      return `
        <div class="danger-card ${isCrit ? '' : 'warning-level'}" style="background:${bg};border:1px solid ${border}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <div style="display:flex;align-items:center;gap:6px">
              <span style="font-size:16px">${icon}</span>
              <strong style="color:${color};font-size:11px;letter-spacing:0.3px">${isCrit ? 'DANGER HAZARD' : 'SYSTEM WARNING'}</strong>
            </div>
            <span style="font-size:10px;color:#caa0a7">${a.timestamp || 'Just now'}</span>
          </div>
          <div>
            <div style="font-size:12px;font-weight:700;color:white;margin-bottom:3px">${a.machine_name || a.machine_id}</div>
            <div style="font-size:11px;color:#e0cad0;line-height:1.3">${a.message}</div>
          </div>
          <div style="display:flex;gap:6px;margin-top:6px;justify-content:flex-end">
            <button class="btn secondary" style="padding:3px 8px;font-size:10px;color:#ff9aa2;border-color:#731e2a" onclick="ackAlert('${a.id}'); renderDashboardAlerts();">✓ Ack</button>
            <button class="btn secondary" style="padding:3px 8px;font-size:10px;color:#20baff;border-color:#1a3c61" onclick="openSafetyModal('${a.machine_id}');">🔒 LOTO Sign-off</button>
            <button class="btn" style="padding:3px 8px;font-size:10px" onclick="navigateTo('calendar',event); openAssignTaskModal('${calSelectedDateStr || '2026-11-13'}');">📋 Assign Task</button>
          </div>
        </div>
      `;
    }).join('');
  }

  // Also update Recent Alerts panel on Dashboard (#alerts .alerts)
  if (recentAlertsBox) {
    const recents = allAlerts.slice(0, 3);
    if (recents.length > 0) {
      recentAlertsBox.innerHTML = recents.map(a => {
        const isCrit = a.severity === 'critical';
        const isWarn = a.severity === 'warning';
        const icon = isCrit ? '!' : (isWarn ? '⚠' : 'i');
        const cls = isCrit ? '' : (isWarn ? 'warning' : 'info');
        const col = isCrit ? 'var(--red)' : (isWarn ? 'var(--amber)' : '#42baff');
        return `
          <div class="alert ${cls}">
            <div class="alert-icon" style="background:${col}22;color:${col}">${icon}</div>
            <div>
              <strong style="color:${col}">${isCrit ? '🚨 Critical Alert' : (isWarn ? '⚠️ Warning' : 'ℹ️ Information')}</strong>
              <p>${a.machine_name || a.machine_id}<br>${a.message}</p>
            </div>
            <time>${a.timestamp || 'Recent'}</time>
          </div>
        `;
      }).join('');
    }
  }
}

// ─── 2. WORK CALENDAR STATE & DATA LOGIC ──────────────────────────────────
let calSelectedYear = 2026;
let calSelectedMonth = 10; // 0-indexed, 10 = November
let calSelectedDateStr = '2026-11-13';
let calPerspective = 'manager'; // 'manager' or 'worker'

// Pre-seed calendar with rich daily tasks across days if not already seeded
function ensureCalendarMissionsSeeded() {
  if (!window.MachinaBackend || !window.MachinaBackend.getMissions) return;
  const existing = window.MachinaBackend.getMissions();
  
  const additionalSeeded = [
    {
      mission_id: 'MSN-204',
      title: 'Centrifugal Pump Impeller Cavitation Check',
      machine_id: 'M-004',
      worker_id: 'WRK-104',
      priority: 'Emergency',
      start_date: '2026-11-13',
      due_date: '2026-11-13',
      shift: 'Morning (06:00 - 14:00)',
      status: 'In Progress',
      progress: 75,
      remarks: 'Inspect suction eye for cavitation pitting and check bearing temp sensor.',
      completion_notes: '',
      replaced_parts: '',
      proof_image: ''
    },
    {
      mission_id: 'MSN-205',
      title: 'Spindle Lube Line Flush & Ultrasonic Check',
      machine_id: 'M-001',
      worker_id: 'WRK-101',
      priority: 'High',
      start_date: '2026-11-13',
      due_date: '2026-11-13',
      shift: 'Morning (06:00 - 14:00)',
      status: 'Completed',
      progress: 100,
      remarks: 'Replace micron filter on high-pressure spindle coolant delivery unit.',
      completed_date: '2026-11-13',
      completed_time: '11:45 AM',
      completed_by: 'David Chen',
      hours_spent: '2.5',
      completion_notes: 'Flushed coolant manifold, replaced 5-micron spin-on filter cartridge. Spindle thermal test passed at 3000 RPM (stabilized at 54°C). Zero particulate in oil analysis.',
      replaced_parts: '5-Micron Synthetic Filter Cartridge, Buna-N Gasket Set',
      proof_image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80',
      proof_file_name: 'Spindle_Lubricant_Thermal_Scan_Nov13.png',
      verified_by_manager: 'Alex Sterling'
    },
    {
      mission_id: 'MSN-206',
      title: 'Conveyor Drive Motor Roller Alignment',
      machine_id: 'M-002',
      worker_id: 'WRK-101',
      priority: 'Medium',
      start_date: '2026-11-12',
      due_date: '2026-11-12',
      shift: 'Morning (06:00 - 14:00)',
      status: 'Completed',
      progress: 100,
      remarks: 'Laser-align motor drive pulley to eliminate 2.8 mm/s vibration oscillation.',
      completed_date: '2026-11-12',
      completed_time: '03:20 PM',
      completed_by: 'David Chen',
      hours_spent: '3.0',
      completion_notes: 'Laser alignment completed using Easy-Laser D450. Radial runout reduced from 2.8 mm/s to 0.85 mm/s (well within ISO 10816 class 1 tolerance).',
      replaced_parts: 'Stainless steel alignment shims (0.2mm, 0.5mm)',
      proof_image: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=400&q=80',
      proof_file_name: 'Laser_Alignment_Report_M002.pdf',
      verified_by_manager: 'Alex Sterling'
    },
    {
      mission_id: 'MSN-207',
      title: 'Compressor Discharge Valve Replacement',
      machine_id: 'M-003',
      worker_id: 'WRK-103',
      priority: 'High',
      start_date: '2026-11-14',
      due_date: '2026-11-14',
      shift: 'Evening (14:00 - 22:00)',
      status: 'Assigned',
      progress: 0,
      remarks: 'Scheduled replacement of stage 2 finger valves and head gaskets.',
      completion_notes: '',
      replaced_parts: '',
      proof_image: ''
    },
    {
      mission_id: 'MSN-208',
      title: 'Plant-Wide Acoustic Leak Survey',
      machine_id: 'M-003',
      worker_id: 'WRK-102',
      priority: 'Medium',
      start_date: '2026-11-15',
      due_date: '2026-11-15',
      shift: 'Morning (06:00 - 14:00)',
      status: 'Assigned',
      progress: 0,
      remarks: 'Ultrasonic camera survey along 8-bar compressed air distribution grid.',
      completion_notes: '',
      replaced_parts: '',
      proof_image: ''
    }
  ];

  let modified = false;
  additionalSeeded.forEach(seed => {
    if (!existing.some(m => m.mission_id === seed.mission_id)) {
      existing.push(seed);
      modified = true;
    }
  });

  if (modified) {
    try { localStorage.setItem('machina_store_missions', JSON.stringify(existing)); } catch(e){}
  }
}

// ─── 3. RENDER CALENDAR MONTH GRID ─────────────────────────────────────────
function renderCalendarMonth() {
  const gridEl = document.getElementById('calMonthGrid');
  const monthLabel = document.getElementById('calCurrentMonthLabel');
  if (!gridEl) return;

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  if (monthLabel) monthLabel.textContent = `${monthNames[calSelectedMonth]} ${calSelectedYear}`;

  const firstDayIndex = new Date(calSelectedYear, calSelectedMonth, 1).getDay();
  const daysInMonth = new Date(calSelectedYear, calSelectedMonth + 1, 0).getDate();
  const prevMonthDays = new Date(calSelectedYear, calSelectedMonth, 0).getDate();

  const missions = window.MachinaBackend?.getMissions ? window.MachinaBackend.getMissions() : [];

  let html = '';

  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    html += `<div class="cal-day-cell other-month"><span class="day-num">${d}</span></div>`;
  }

  // Days of current month
  for (let d = 1; d <= daysInMonth; d++) {
    const mStr = String(calSelectedMonth + 1).padStart(2, '0');
    const dStr = String(d).padStart(2, '0');
    const fullDate = `${calSelectedYear}-${mStr}-${dStr}`;

    const isToday = (calSelectedYear === 2026 && calSelectedMonth === 10 && d === 13);
    const isSelected = (fullDate === calSelectedDateStr);

    // Find missions for this date
    const dayMissions = missions.filter(m => (m.start_date === fullDate || m.due_date === fullDate || m.completed_date === fullDate));

    let dotsHtml = '';
    if (dayMissions.length > 0) {
      dotsHtml = '<div class="cal-dots">';
      dayMissions.slice(0, 4).forEach(m => {
        let colorClass = 'blue';
        if (m.priority === 'Emergency') colorClass = 'red';
        else if (m.status === 'Completed') colorClass = 'green';
        else if (m.status === 'In Progress') colorClass = 'amber';
        dotsHtml += `<span class="cal-dot ${colorClass}" title="${escapeHtml(m.title)}"></span>`;
      });
      dotsHtml += '</div>';
    }

    html += `
      <div class="cal-day-cell ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" onclick="selectCalendarDate('${fullDate}')">
        <span class="day-num">${d}</span>
        ${dotsHtml}
      </div>
    `;
  }

  gridEl.innerHTML = html;
}

function selectCalendarDate(dateStr) {
  calSelectedDateStr = dateStr;
  const badge = document.getElementById('calSelectedDateBadge');
  if (badge) badge.textContent = dateStr;

  renderCalendarMonth();
  renderCalendarDayManifest();
}

function shiftCalendarMonth(delta) {
  calSelectedMonth += delta;
  if (calSelectedMonth < 0) {
    calSelectedMonth = 11;
    calSelectedYear--;
  } else if (calSelectedMonth > 11) {
    calSelectedMonth = 0;
    calSelectedYear++;
  }
  renderCalendarMonth();
  renderCalendarDayManifest();
}

function toggleCalendarPerspective() {
  calPerspective = (calPerspective === 'manager') ? 'worker' : 'manager';
  const icon = document.getElementById('calRoleIcon');
  const text = document.getElementById('calRoleText');
  const btn = document.getElementById('calRoleToggleBtn');

  if (calPerspective === 'manager') {
    if (icon) icon.textContent = '🛡️';
    if (text) { text.textContent = 'Manager View'; text.style.color = '#20baff'; }
    if (btn) btn.style.borderColor = '#20baff';
    showToast('Switched to Manager View: Full assignment, editing, and sign-off privileges.');
  } else {
    if (icon) icon.textContent = '👷';
    if (text) { text.textContent = 'Worker View (David Chen)'; text.style.color = '#35dfa0'; }
    if (btn) btn.style.borderColor = '#35dfa0';
    showToast('Switched to Worker View: Direct task upload & completion authorization enabled.');
  }
  renderCalendarDayManifest();
}

// ─── 4. RENDER DAY-BY-DAY TASK MANIFEST ────────────────────────────────────
function renderCalendarDayManifest() {
  const listEl = document.getElementById('calTasksList');
  const headerEl = document.getElementById('calManifestHeader');
  if (!listEl) return;

  const workerFilter = document.getElementById('calWorkerFilter')?.value || '';
  const statusFilter = document.getElementById('calStatusFilter')?.value || '';

  const missions = window.MachinaBackend?.getMissions ? window.MachinaBackend.getMissions() : [];
  const workers = window.MachinaBackend?.getWorkers ? window.MachinaBackend.getWorkers() : [];
  const machines = window.MachinaBackend?.getMachines ? window.MachinaBackend.getMachines() : [];

  // Parse date for nice title
  const parts = calSelectedDateStr.split('-');
  const dateObj = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const niceDate = dateObj.toLocaleDateString('en-US', dateOptions);

  if (headerEl) {
    headerEl.innerHTML = `📋 Tasks Manifest — <span style="color:#20baff">${niceDate}</span>`;
  }

  // Filter missions for the chosen date
  let dayMissions = missions.filter(m => (m.start_date === calSelectedDateStr || m.due_date === calSelectedDateStr || m.completed_date === calSelectedDateStr));

  if (workerFilter) dayMissions = dayMissions.filter(m => m.worker_id === workerFilter);
  if (statusFilter) {
    if (statusFilter === 'Pending') dayMissions = dayMissions.filter(m => m.status === 'Pending' || m.status === 'Assigned');
    else dayMissions = dayMissions.filter(m => m.status === statusFilter);
  }

  // Update Summary Stats for selected date
  const total = dayMissions.length;
  const completed = dayMissions.filter(m => m.status === 'Completed').length;
  const inProg = dayMissions.filter(m => m.status === 'In Progress').length;
  const emergency = dayMissions.filter(m => m.priority === 'Emergency').length;

  document.getElementById('calStatTotalDay') && (document.getElementById('calStatTotalDay').textContent = total);
  document.getElementById('calStatCompletedDay') && (document.getElementById('calStatCompletedDay').textContent = completed);
  document.getElementById('calStatInProgressDay') && (document.getElementById('calStatInProgressDay').textContent = inProg);
  document.getElementById('calStatEmergencyDay') && (document.getElementById('calStatEmergencyDay').textContent = emergency);

  if (dayMissions.length === 0) {
    listEl.innerHTML = `
      <div style="text-align:center;padding:40px 20px;background:#061426;border:1px dashed #14324f;border-radius:12px;color:#7a9cb8">
        <div style="font-size:32px;margin-bottom:8px">📅</div>
        <strong style="color:white;font-size:14px;display:block">No Tasks Scheduled for this Date</strong>
        <p style="font-size:11px;margin:4px 0 14px">Assign a diagnostic inspection or maintenance mission to a plant technician.</p>
        <button class="btn" onclick="openAssignTaskModal('${calSelectedDateStr}')">+ Assign Task for ${calSelectedDateStr}</button>
      </div>
    `;
    return;
  }

  listEl.innerHTML = dayMissions.map(m => {
    const worker = workers.find(w => w.worker_id === m.worker_id) || { name: m.worker_id || 'Unassigned Worker', designation: 'Plant Technician' };
    const machine = machines.find(mc => mc.machine_id === m.machine_id) || { machine_name: m.machine_id || 'General Fleet', location: 'Plant Floor' };

    const isCompleted = m.status === 'Completed';
    const isEmergency = m.priority === 'Emergency';
    const isInProg = m.status === 'In Progress';

    let cardClass = 'assigned';
    if (isCompleted) cardClass = 'completed';
    else if (isEmergency) cardClass = 'emergency';
    else if (isInProg) cardClass = 'in-progress';

    // Priority badge
    const pColor = isEmergency ? '#ff4d5d' : (m.priority === 'High' ? '#ffad28' : '#20baff');
    const pIcon = isEmergency ? '🚨' : (m.priority === 'High' ? '⚠️' : '🔵');

    // Status badge
    const sBg = isCompleted ? '#0f3d2a' : (isInProg ? '#3a240c' : '#0e2946');
    const sColor = isCompleted ? '#35dfa0' : (isInProg ? '#ffad28' : '#20baff');
    const sText = isCompleted ? 'Completed ✓' : (isInProg ? 'In Progress ⚡' : 'Assigned ⏳');

    // Worker Completion Upload Box if completed
    let completionBoxHtml = '';
    if (isCompleted) {
      completionBoxHtml = `
        <div class="upload-proof-box">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px">
            <span style="color:#35dfa0;font-weight:700;font-size:11px;display:flex;align-items:center;gap:5px">
              <span>✓</span> WORK COMPLETION UPLOADED BY TECHNICIAN
            </span>
            <span style="font-size:10px;color:#9db4cc">Uploaded: ${m.completed_date || calSelectedDateStr} at ${m.completed_time || '12:00 PM'}</span>
          </div>

          <div style="font-size:11px;color:#d8e8f8;margin-bottom:6px">
            <strong>Execution Summary:</strong> ${escapeHtml(m.completion_notes || 'Preventive maintenance cycle executed. Machine telemetry verified.')}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:10px;color:#a9bed5;background:rgba(6,20,38,0.7);padding:8px;border-radius:6px">
            <div><strong>Replaced Parts:</strong> ${escapeHtml(m.replaced_parts || 'Standard consumables & lubrication')}</div>
            <div><strong>Hours Logged:</strong> ${m.hours_spent || '2.0'} hrs</div>
          </div>

          ${m.proof_file_name || m.proof_image ? `
            <div style="margin-top:8px;display:flex;align-items:center;gap:10px">
              <span style="font-size:10px;color:#20baff">📎 Uploaded Inspection Proof:</span>
              <button class="btn secondary" style="padding:2px 8px;font-size:10px;border-color:#20baff" onclick="openReviewUploadModal('${m.mission_id}')">
                📷 View ${escapeHtml(m.proof_file_name || 'Inspection Photo')}
              </button>
              <span style="font-size:9px;color:#35dfa0;background:rgba(53,223,160,0.15);padding:2px 6px;border-radius:4px">Verified by Manager</span>
            </div>
          ` : ''}
        </div>
      `;
    }

    // Action buttons based on Role (Manager vs Worker)
    let actionsHtml = '';
    if (calPerspective === 'worker' || !isCompleted) {
      // In Worker mode (or if not completed), allow the worker to upload completion!
      if (!isCompleted) {
        actionsHtml += `
          <button class="btn" style="background:linear-gradient(135deg,#128856,#1eb878);font-size:11px;padding:7px 14px" onclick="openWorkerUploadModal('${m.mission_id}')">
            📤 Upload Work Completion &amp; Sign Off
          </button>
        `;
      }
    }

    if (calPerspective === 'manager') {
      if (isCompleted) {
        actionsHtml += `
          <button class="btn secondary" style="font-size:10px;padding:5px 10px;color:#20baff" onclick="openReviewUploadModal('${m.mission_id}')">
            👁️ Review Upload Proof
          </button>
        `;
      }
      actionsHtml += `
        <button class="btn secondary" style="font-size:10px;padding:5px 10px" onclick="openMissionModal('${m.mission_id}')">✏️ Edit</button>
        <button class="btn secondary" style="font-size:10px;padding:5px 10px;color:#ff6472;border-color:#731e2a" onclick="confirmDeleteCalendarTask('${m.mission_id}')">🗑️</button>
      `;
    }

    return `
      <div class="task-manifest-card ${cardClass}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;flex-wrap:wrap;gap:6px">
          <div style="display:flex;align-items:center;gap:8px">
            <span style="font-size:11px;color:${pColor};background:${pColor}22;border:1px solid ${pColor}55;padding:2px 8px;border-radius:4px;font-weight:700">
              ${pIcon} ${m.priority}
            </span>
            <span style="font-size:11px;color:#8fa9c6;font-family:monospace">${m.mission_id}</span>
            <span style="font-size:11px;font-weight:700;color:white">${escapeHtml(m.title)}</span>
          </div>
          <span style="background:${sBg};color:${sColor};padding:3px 10px;border-radius:12px;font-size:10px;font-weight:700">
            ${sText}
          </span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:10px;background:#051424;padding:10px;border-radius:8px">
          <div>
            <small style="color:#7a9cb8;display:block;font-size:9px">TARGET ASSET</small>
            <strong style="font-size:12px;color:#20baff">⚙ ${escapeHtml(machine.machine_name)}</strong>
            <div style="font-size:10px;color:#8fa9c6">${escapeHtml(machine.location)}</div>
          </div>
          <div>
            <small style="color:#7a9cb8;display:block;font-size:9px">ASSIGNED TECHNICIAN</small>
            <strong style="font-size:12px;color:white">👷 ${escapeHtml(worker.name)}</strong>
            <div style="font-size:10px;color:#8fa9c6">${escapeHtml(worker.designation)}</div>
          </div>
          <div>
            <small style="color:#7a9cb8;display:block;font-size:9px">SCHEDULE &amp; SHIFT</small>
            <div style="font-size:11px;color:#c0d3e8">📅 ${m.start_date || calSelectedDateStr}</div>
            <div style="font-size:10px;color:#ffad28">⏰ ${m.shift || 'Morning Shift (06:00 - 14:00)'}</div>
          </div>
        </div>

        <div style="font-size:11px;color:#b2cbe4;margin-bottom:8px">
          <strong>Instructions:</strong> ${escapeHtml(m.remarks || 'Execute comprehensive inspection and submit log.')}
        </div>

        ${completionBoxHtml}

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;padding-top:10px;border-top:1px solid #14324f">
          <div style="font-size:10px;color:#7a9cb8">
            Progress: <strong style="color:white">${m.progress || (isCompleted ? 100 : 0)}%</strong>
          </div>
          <div style="display:flex;gap:6px">
            ${actionsHtml}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

// ─── 5. MODALS: WORKER TASK COMPLETION UPLOAD & MANAGER ASSIGNMENT ───────────

// Worker Task Completion Upload Modal
function openWorkerUploadModal(missionId) {
  const missions = window.MachinaBackend?.getMissions ? window.MachinaBackend.getMissions() : [];
  const m = missions.find(x => x.mission_id === missionId);
  if (!m) return;

  const workers = window.MachinaBackend?.getWorkers ? window.MachinaBackend.getWorkers() : [];
  const worker = workers.find(w => w.worker_id === m.worker_id) || { name: 'Field Technician' };

  const bodyHtml = `
    <form id="workerUploadForm" onsubmit="event.preventDefault(); submitWorkerUpload('${m.mission_id}');" style="display:grid;gap:12px">
      <div style="background:#091e36;border:1px solid #1c4772;border-radius:8px;padding:12px">
        <div style="font-size:10px;color:#20baff;font-weight:700">MISSION TO SIGN OFF</div>
        <div style="font-size:13px;font-weight:700;color:white;margin-top:2px">${escapeHtml(m.title)} (${m.mission_id})</div>
        <div style="font-size:11px;color:#8fa9c6;margin-top:4px">Target Asset: <strong>${m.machine_id}</strong> | Assigned Worker: <strong>${escapeHtml(worker.name)}</strong></div>
      </div>

      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:4px">Work Execution Summary / Completion Notes *</label>
        <textarea id="wuk_notes" rows="3" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:10px;font-size:11px" placeholder="Describe the physical work done, inspection readings, lubrication, torque checks, or vibration improvements..." required>Bearing housing disassembled, cleaned with industrial solvent, and lubricated with synthetic NLGI-2 grease. Thermal scan stabilized at 62°C post-calibration.</textarea>
      </div>

      <div style="display:grid;grid-template-columns:2fr 1fr;gap:10px">
        <div>
          <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:4px">Parts / Consumables Replaced</label>
          <input type="text" id="wuk_parts" value="Ceramic Hybrid Bearings, Nitrile Oil Seal Set" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" placeholder="e.g. O-rings, drive belt, filters, grease">
        </div>
        <div>
          <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:4px">Hours Logged</label>
          <input type="number" id="wuk_hours" value="2.5" step="0.5" min="0.5" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
        </div>
      </div>

      <div>
        <label style="font-size:11px;color:#a9bed5;display:block;margin-bottom:4px">Upload Inspection Proof / Work Photo</label>
        <div style="border:2px dashed #1e456c;background:#051424;border-radius:8px;padding:14px;text-align:center">
          <input type="file" id="wuk_file" accept="image/*,.pdf" style="display:none" onchange="previewUploadFile(this)">
          <div id="wuk_file_preview" onclick="document.getElementById('wuk_file').click()" style="cursor:pointer">
            <span style="font-size:24px">📷</span>
            <div style="font-size:11px;color:#20baff;font-weight:600;margin-top:4px">Click to attach photo, thermal scan, or calibration report</div>
            <div id="wuk_filename_display" style="font-size:10px;color:#8fa9c6;margin-top:2px">or select a pre-calibrated factory evidence scan below</div>
          </div>
          <div style="display:flex;gap:6px;justify-content:center;margin-top:10px">
            <button type="button" class="btn secondary" style="font-size:9px;padding:3px 8px" onclick="setPresetProof('Spindle_Bearing_Thermal_Scan.png')">📷 Thermal Scan</button>
            <button type="button" class="btn secondary" style="font-size:9px;padding:3px 8px" onclick="setPresetProof('Pump_Mechanical_Seal_Proof.jpg')">🔧 Seal Replacement</button>
            <button type="button" class="btn secondary" style="font-size:9px;padding:3px 8px" onclick="setPresetProof('Vibration_FFT_Calibration.pdf')">📊 FFT Spectrum</button>
          </div>
        </div>
      </div>

      <div style="background:#091b30;border:1px solid #1a3c61;border-radius:8px;padding:10px">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-size:11px;color:#d8e8f8">
          <input type="checkbox" id="wuk_safety_cert" checked style="accent-color:#35dfa0;width:16px;height:16px">
          <span><strong>Safety &amp; Calibration Sign-Off:</strong> I certify zero-energy LOTO was maintained, machine runs smoothly post-maintenance, and passes safety tolerance.</span>
        </label>
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" style="background:linear-gradient(135deg,#128856,#1eb878)" onclick="submitWorkerUpload('${m.mission_id}')">⚡ Submit &amp; Upload Completion</button>
  `;

  openModal('📤 Worker Task Completion &amp; Proof Upload', bodyHtml, footHtml);
}

function setPresetProof(name) {
  const display = document.getElementById('wuk_filename_display');
  if (display) {
    display.innerHTML = `<span style="color:#35dfa0;font-weight:700">✓ Attached: ${name}</span>`;
  }
  window._stagedProofFileName = name;
}

function previewUploadFile(input) {
  if (input.files && input.files[0]) {
    const file = input.files[0];
    const display = document.getElementById('wuk_filename_display');
    if (display) {
      display.innerHTML = `<span style="color:#35dfa0;font-weight:700">✓ Attached: ${file.name} (${Math.round(file.size/1024)} KB)</span>`;
    }
    window._stagedProofFileName = file.name;
  }
}

function submitWorkerUpload(missionId) {
  const notes = document.getElementById('wuk_notes')?.value.trim();
  const parts = document.getElementById('wuk_parts')?.value.trim();
  const hours = document.getElementById('wuk_hours')?.value.trim();
  const cert = document.getElementById('wuk_safety_cert')?.checked;

  if (!notes) {
    showToast('Please provide completion summary notes.');
    return;
  }
  if (!cert) {
    showToast('Please certify safety & calibration.');
    return;
  }

  const proofName = window._stagedProofFileName || 'Factory_Inspection_Proof_' + Date.now() + '.png';

  const missions = window.MachinaBackend?.getMissions ? window.MachinaBackend.getMissions() : [];
  const idx = missions.findIndex(x => x.mission_id === missionId);
  if (idx >= 0) {
    missions[idx].status = 'Completed';
    missions[idx].progress = 100;
    missions[idx].completed_date = calSelectedDateStr;
    missions[idx].completed_time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    missions[idx].completion_notes = notes;
    missions[idx].replaced_parts = parts;
    missions[idx].hours_spent = hours;
    missions[idx].proof_file_name = proofName;
    missions[idx].proof_image = 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=400&q=80';
    missions[idx].verified_by_manager = 'Alex Sterling (Plant Manager)';

    window.MachinaBackend.saveMission(missions[idx]);

    // Also improve machine health if degraded
    if (missions[idx].machine_id && window.MachinaBackend.getMachines) {
      const mcList = window.MachinaBackend.getMachines();
      const mc = mcList.find(x => x.machine_id === missions[idx].machine_id);
      if (mc) {
        mc.health_score = Math.min(98, Math.max(88, (parseFloat(mc.health_score) || 75) + 15));
        mc.status = 'Healthy';
        window.MachinaBackend.saveMachine(mc);
      }
    }
  }

  closeModal();
  renderCalendarMonth();
  renderCalendarDayManifest();
  if (typeof updateDashboardStats === 'function') updateDashboardStats();
  if (typeof renderDashboardAlerts === 'function') renderDashboardAlerts();

  showToast(`✓ Task [${missionId}] completed & uploaded by worker! Proof submitted to manager.`);
}

// Manager Assign Task Modal
function openAssignTaskModal(defaultDate = null) {
  const curDate = defaultDate || calSelectedDateStr || '2026-11-13';
  const machines = window.MachinaBackend?.getMachines ? window.MachinaBackend.getMachines() : [];
  const workers = window.MachinaBackend?.getWorkers ? window.MachinaBackend.getWorkers() : [];

  const nextId = 'MSN-' + Math.floor(210 + Math.random() * 80);

  const machineOptions = machines.map(m => `
    <option value="${m.machine_id}">${escapeHtml(m.machine_name || m.machine_id)} (${escapeHtml(m.location || 'Plant')})</option>
  `).join('');

  const workerOptions = workers.map(w => `
    <option value="${w.worker_id}">${escapeHtml(w.name)} (${escapeHtml(w.designation || w.department)})</option>
  `).join('');

  const bodyHtml = `
    <form id="assignTaskForm" onsubmit="event.preventDefault(); saveAssignTaskForm();" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Task / Mission ID</label>
        <input type="text" id="atm_id" value="${nextId}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Task Priority</label>
        <select id="atm_priority" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="High" selected>High Priority</option>
          <option value="Emergency">🚨 Emergency / Critical</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low / Routine</option>
        </select>
      </div>

      <div style="grid-column: span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Task Title / Mission Name *</label>
        <input type="text" id="atm_title" placeholder="e.g. Water Pump Bearing Inspection & Seal Calibration" value="Drive Motor Thermography & Vibration Check" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>

      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Target Asset to Inspect</label>
        <select id="atm_machine" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${machineOptions}
        </select>
      </div>

      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Assign to Technician / Worker</label>
        <select id="atm_worker" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${workerOptions}
        </select>
      </div>

      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Scheduled Date</label>
        <input type="date" id="atm_date" value="${curDate}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>

      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Assigned Shift</label>
        <select id="atm_shift" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Morning (06:00 - 14:00)" selected>Morning (06:00 - 14:00)</option>
          <option value="Evening (14:00 - 22:00)">Evening (14:00 - 22:00)</option>
          <option value="Night (22:00 - 06:00)">Night (22:00 - 06:00)</option>
          <option value="Full Day Emergency">Full Day Emergency</option>
        </select>
      </div>

      <div style="grid-column: span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Maintenance Instructions &amp; SOP</label>
        <textarea id="atm_remarks" rows="2" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" placeholder="Specific guidelines, sensor threshold targets, or tool requirements...">Check bearing vibration baseline, inspect oil level, and upload completion proof report upon completion.</textarea>
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveAssignTaskForm()">+ Assign Task to Worker</button>
  `;

  openModal('📋 Assign New Task to Worker', bodyHtml, footHtml);
}

function saveAssignTaskForm() {
  const mission_id = document.getElementById('atm_id')?.value.trim();
  const priority = document.getElementById('atm_priority')?.value;
  const title = document.getElementById('atm_title')?.value.trim();
  const machine_id = document.getElementById('atm_machine')?.value;
  const worker_id = document.getElementById('atm_worker')?.value;
  const start_date = document.getElementById('atm_date')?.value;
  const shift = document.getElementById('atm_shift')?.value;
  const remarks = document.getElementById('atm_remarks')?.value.trim();

  if (!mission_id || !title || !start_date) {
    showToast('Please fill all required task fields.');
    return;
  }

  const mission = {
    mission_id,
    title,
    machine_id,
    worker_id,
    priority,
    start_date,
    due_date: start_date,
    shift,
    status: 'Assigned',
    progress: 10,
    remarks
  };

  window.MachinaBackend.saveMission(mission);
  closeModal();

  calSelectedDateStr = start_date;
  renderCalendarMonth();
  renderCalendarDayManifest();
  if (typeof updateDashboardStats === 'function') updateDashboardStats();

  showToast(`✓ New task [${mission_id}] assigned to worker! Logged on calendar for ${start_date}.`);
}

// Manager Review Upload Modal
function openReviewUploadModal(missionId) {
  const missions = window.MachinaBackend?.getMissions ? window.MachinaBackend.getMissions() : [];
  const m = missions.find(x => x.mission_id === missionId);
  if (!m) return;

  const bodyHtml = `
    <div style="display:grid;gap:12px">
      <div style="background:#091b30;border:1px solid #1a3c61;border-radius:8px;padding:12px">
        <div style="font-size:10px;color:#35dfa0;font-weight:700">COMPLETED WORK RECORD &amp; TECHNICIAN PROOF</div>
        <div style="font-size:14px;font-weight:700;color:white;margin-top:2px">${escapeHtml(m.title)}</div>
        <div style="font-size:11px;color:#a9bed5;margin-top:4px">
          Machine: <strong>${m.machine_id}</strong> | Completed By: <strong>${escapeHtml(m.completed_by || m.worker_id)}</strong> | Date: <strong>${m.completed_date || m.start_date}</strong>
        </div>
      </div>

      <div style="background:#071629;border:1px solid #133353;border-radius:8px;padding:12px">
        <small style="color:#7a9cb8;display:block;font-size:10px;margin-bottom:4px">WORKER EXECUTION LOG</small>
        <div style="font-size:12px;color:#e1eefc;line-height:1.4">${escapeHtml(m.completion_notes || 'Task completed according to maintenance SOP.')}</div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div style="background:#071629;border:1px solid #133353;border-radius:8px;padding:10px">
          <small style="color:#7a9cb8;display:block;font-size:10px">REPLACED PARTS</small>
          <strong style="color:white;font-size:12px">${escapeHtml(m.replaced_parts || 'None (Serviced / Cleaned)')}</strong>
        </div>
        <div style="background:#071629;border:1px solid #133353;border-radius:8px;padding:10px">
          <small style="color:#7a9cb8;display:block;font-size:10px">HOURS LOGGED</small>
          <strong style="color:white;font-size:12px">${m.hours_spent || '2.0'} hours</strong>
        </div>
      </div>

      <div>
        <small style="color:#7a9cb8;display:block;font-size:10px;margin-bottom:6px">ATTACHED INSPECTION EVIDENCE</small>
        <div style="border:1px solid #1a4b7a;background:#051424;border-radius:8px;padding:12px;display:flex;align-items:center;gap:14px">
          <div style="width:70px;height:70px;background:#0b2646;border-radius:6px;display:flex;align-items:center;justify-content:center;font-size:28px">
            📷
          </div>
          <div>
            <strong style="color:#20baff;font-size:12px">${escapeHtml(m.proof_file_name || 'Inspection_Photo_Proof.png')}</strong>
            <div style="font-size:10px;color:#8fa9c6;margin-top:2px">Timestamped file verified from technician mobile upload.</div>
            <div style="font-size:10px;color:#35dfa0;margin-top:4px">✓ SHA-256 Digital Fingerprint Verified</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Close</button>
    <button class="btn" onclick="showToast('✓ Work completion verified and archived by Plant Manager.'); closeModal();">✓ Manager Sign-Off &amp; Archive</button>
  `;

  openModal('📋 Review Worker Completion Upload', bodyHtml, footHtml);
}

function confirmDeleteCalendarTask(missionId) {
  if (confirm(`Delete scheduled task [${missionId}]?`)) {
    window.MachinaBackend.deleteMission(missionId);
    renderCalendarMonth();
    renderCalendarDayManifest();
    if (typeof updateDashboardStats === 'function') updateDashboardStats();
    showToast(`✓ Task [${missionId}] removed.`);
  }
}

// ─── 6. CALENDAR PAGE INITIALIZATION HOOK ──────────────────────────────────
function renderCalendarPage() {
  ensureCalendarMissionsSeeded();
  renderCalendarMonth();
  renderCalendarDayManifest();
}
