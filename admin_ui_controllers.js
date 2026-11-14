// ============================================================================
// MACHINA AI - UI CONTROLLERS & MODAL HANDLERS
// ============================================================================

// ── 1. ADMINS CONTROLLER ──────────────────────────────────────────────────────
function renderAdminsTable() {
  const tbody = document.querySelector('#adminsTable tbody');
  if (!tbody) return;
  const search = (document.getElementById('adminSearchInput')?.value || '').toLowerCase();
  const roleFilter = document.getElementById('adminRoleFilter')?.value || '';
  const admins = (window.MachinaBackend?.getAdmins ? window.MachinaBackend.getAdmins() : []);

  const filtered = admins.filter(a => {
    const matchesSearch = !search ||
      a.admin_id.toLowerCase().includes(search) ||
      a.name.toLowerCase().includes(search) ||
      a.email.toLowerCase().includes(search) ||
      a.department.toLowerCase().includes(search);
    const matchesRole = !roleFilter || a.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:18px;color:#8fa9c6">No administrators found. Click "+ Add New Admin" above.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(a => `
    <tr>
      <td><span style="font-family:monospace;color:#20baff;font-weight:600">${a.admin_id}</span></td>
      <td><strong>${escapeHtml(a.name)}</strong></td>
      <td><a href="mailto:${escapeHtml(a.email)}" style="color:#8eb3d8;text-decoration:none">${escapeHtml(a.email)}</a></td>
      <td>${escapeHtml(a.phone || '—')}</td>
      <td><span class="badge blue">${escapeHtml(a.role)}</span></td>
      <td>${escapeHtml(a.department)}</td>
      <td><span class="badge ${a.status === 'Active' ? 'green' : 'amber'}">${escapeHtml(a.status || 'Active')}</span></td>
      <td>
        <div class="crud-actions">
          <button class="btn-sm edit" onclick="openAdminModal('${a.admin_id}')">Edit</button>
          <button class="btn-sm del" onclick="confirmDeleteAdmin('${a.admin_id}')">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openAdminModal(adminId = null) {
  const isEdit = !!adminId;
  const admin = isEdit ? window.MachinaBackend.getAdmins().find(a => a.admin_id === adminId) : {
    admin_id: 'ADM-' + Math.floor(100 + Math.random() * 900),
    name: '',
    email: '',
    phone: '',
    role: 'Factory Manager',
    department: 'Operations & Machining',
    status: 'Active'
  };

  const departments = window.MachinaBackend.getDepartments ? window.MachinaBackend.getDepartments() : [];
  const deptOptions = departments.map(d => `<option value="${escapeHtml(d.name)}" ${admin.department === d.name ? 'selected' : ''}>${escapeHtml(d.name)}</option>`).join('');

  const bodyHtml = `
    <form id="adminForm" onsubmit="event.preventDefault(); saveAdminForm();" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div style="grid-column:span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Admin ID</label>
        <input type="text" id="m_admin_id" value="${admin.admin_id}" ${isEdit ? 'readonly' : ''} style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Full Name</label>
        <input type="text" id="m_admin_name" value="${escapeHtml(admin.name)}" placeholder="e.g. Johnathan Vance" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Email Address</label>
        <input type="email" id="m_admin_email" value="${escapeHtml(admin.email)}" placeholder="user@machina.ai" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Phone Number</label>
        <input type="text" id="m_admin_phone" value="${escapeHtml(admin.phone || '')}" placeholder="+1 (555) 000-0000" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Role</label>
        <select id="m_admin_role" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Super Admin" ${admin.role === 'Super Admin' ? 'selected' : ''}>Super Admin</option>
          <option value="Factory Manager" ${admin.role === 'Factory Manager' ? 'selected' : ''}>Factory Manager</option>
          <option value="Maintenance Lead" ${admin.role === 'Maintenance Lead' ? 'selected' : ''}>Maintenance Lead</option>
          <option value="Operations Lead" ${admin.role === 'Operations Lead' ? 'selected' : ''}>Operations Lead</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Department</label>
        <select id="m_admin_dept" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${deptOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Status</label>
        <select id="m_admin_status" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Active" ${admin.status === 'Active' ? 'selected' : ''}>Active</option>
          <option value="Inactive" ${admin.status === 'Inactive' ? 'selected' : ''}>Inactive</option>
          <option value="Suspended" ${admin.status === 'Suspended' ? 'selected' : ''}>Suspended</option>
        </select>
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveAdminForm()">${isEdit ? 'Save Changes' : 'Create Admin'}</button>
  `;

  openModal(isEdit ? '🛡️ Edit Administrator' : '🛡️ Add New Administrator', bodyHtml, footHtml);
}

function saveAdminForm() {
  const admin_id = document.getElementById('m_admin_id')?.value.trim();
  const name = document.getElementById('m_admin_name')?.value.trim();
  const email = document.getElementById('m_admin_email')?.value.trim();
  const phone = document.getElementById('m_admin_phone')?.value.trim();
  const role = document.getElementById('m_admin_role')?.value;
  const department = document.getElementById('m_admin_dept')?.value;
  const status = document.getElementById('m_admin_status')?.value;

  if (!admin_id || !name || !email) {
    showToast('Please fill in Admin ID, Name, and Email');
    return;
  }

  window.MachinaBackend.saveAdmin({ admin_id, name, email, phone, role, department, status });
  closeModal();
  renderAdminsTable();
  updateDashboardStats();
  showToast(`✓ Admin ${name} saved successfully`);
}

function confirmDeleteAdmin(id) {
  if (confirm(`Are you sure you want to delete administrator ${id}?`)) {
    window.MachinaBackend.deleteAdmin(id);
    renderAdminsTable();
    updateDashboardStats();
    showToast(`✓ Admin ${id} deleted`);
  }
}

// ── 2. WORKERS CONTROLLER ─────────────────────────────────────────────────────
function renderWorkersTable() {
  const tbody = document.querySelector('#workersTable tbody');
  if (!tbody) return;
  const search = (document.getElementById('workerSearchInput')?.value || '').toLowerCase();
  const statusFilter = document.getElementById('workerStatusFilter')?.value || '';
  const workers = (window.MachinaBackend?.getWorkers ? window.MachinaBackend.getWorkers() : []);

  const filtered = workers.filter(w => {
    const matchesSearch = !search ||
      w.worker_id.toLowerCase().includes(search) ||
      w.name.toLowerCase().includes(search) ||
      w.designation.toLowerCase().includes(search) ||
      w.skills.toLowerCase().includes(search) ||
      w.department.toLowerCase().includes(search);
    const matchesStatus = !statusFilter || w.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:18px;color:#8fa9c6">No workers found. Click "+ Add New Worker" above.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(w => `
    <tr>
      <td><span style="font-family:monospace;color:#20baff;font-weight:600">${w.worker_id}</span></td>
      <td>
        <strong>${escapeHtml(w.name)}</strong>
        <div style="font-size:10px;color:#7e9cbe">${escapeHtml(w.email)} · ${escapeHtml(w.phone || '')}</div>
      </td>
      <td>${escapeHtml(w.designation)}</td>
      <td>${escapeHtml(w.department)}</td>
      <td><span class="badge blue">${escapeHtml(w.assigned_machines || 'Unassigned')}</span></td>
      <td><span style="font-size:10px;color:#9bb7d4">${escapeHtml(w.shift_timing || 'Morning')}</span></td>
      <td><span class="badge ${w.status === 'Available' ? 'green' : w.status === 'On Mission' ? 'amber' : 'blue'}">${escapeHtml(w.status || 'Available')}</span></td>
      <td>
        <div class="crud-actions">
          <button class="btn-sm edit" onclick="openWorkerModal('${w.worker_id}')">Edit</button>
          <button class="btn-sm del" onclick="confirmDeleteWorker('${w.worker_id}')">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openWorkerModal(workerId = null) {
  const isEdit = !!workerId;
  const worker = isEdit ? window.MachinaBackend.getWorkers().find(w => w.worker_id === workerId) : {
    worker_id: 'WRK-' + Math.floor(100 + Math.random() * 900),
    name: '',
    email: '',
    phone: '',
    designation: 'Reliability Technician',
    department: 'Machining & Tooling',
    assigned_machines: 'M-001',
    skills: 'Preventive Maintenance, Vibration Check',
    experience: '3 Years',
    shift_timing: 'Morning (06:00 - 14:00)',
    joining_date: new Date().toISOString().split('T')[0],
    status: 'Available'
  };

  const departments = window.MachinaBackend.getDepartments ? window.MachinaBackend.getDepartments() : [];
  const deptOptions = departments.map(d => `<option value="${escapeHtml(d.name)}" ${worker.department === d.name ? 'selected' : ''}>${escapeHtml(d.name)}</option>`).join('');

  const machines = window.MachinaBackend.getMachines ? window.MachinaBackend.getMachines() : [];
  const machineListStr = machines.map(m => m.machine_id).join(', ');

  const bodyHtml = `
    <form id="workerForm" onsubmit="event.preventDefault(); saveWorkerForm();" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Worker ID</label>
        <input type="text" id="m_wrk_id" value="${worker.worker_id}" ${isEdit ? 'readonly' : ''} style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Full Name</label>
        <input type="text" id="m_wrk_name" value="${escapeHtml(worker.name)}" placeholder="e.g. David Chen" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Email</label>
        <input type="email" id="m_wrk_email" value="${escapeHtml(worker.email)}" placeholder="worker@machina.ai" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Phone Number</label>
        <input type="text" id="m_wrk_phone" value="${escapeHtml(worker.phone || '')}" placeholder="+1 (555) 000-0000" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Designation</label>
        <input type="text" id="m_wrk_desig" value="${escapeHtml(worker.designation)}" placeholder="Senior Technician" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Department</label>
        <select id="m_wrk_dept" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${deptOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Assigned Machine(s)</label>
        <input type="text" id="m_wrk_machines" value="${escapeHtml(worker.assigned_machines || '')}" placeholder="e.g. ${machineListStr}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Shift Timing</label>
        <select id="m_wrk_shift" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Morning (06:00 - 14:00)" ${worker.shift_timing?.includes('Morning') ? 'selected' : ''}>Morning (06:00 - 14:00)</option>
          <option value="Evening (14:00 - 22:00)" ${worker.shift_timing?.includes('Evening') ? 'selected' : ''}>Evening (14:00 - 22:00)</option>
          <option value="Night (22:00 - 06:00)" ${worker.shift_timing?.includes('Night') ? 'selected' : ''}>Night (22:00 - 06:00)</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Experience</label>
        <input type="text" id="m_wrk_exp" value="${escapeHtml(worker.experience || '')}" placeholder="5 Years" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Status</label>
        <select id="m_wrk_status" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Available" ${worker.status === 'Available' ? 'selected' : ''}>Available</option>
          <option value="On Mission" ${worker.status === 'On Mission' ? 'selected' : ''}>On Mission</option>
          <option value="On Leave" ${worker.status === 'On Leave' ? 'selected' : ''}>On Leave</option>
        </select>
      </div>
      <div style="grid-column:span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Technical Skills</label>
        <input type="text" id="m_wrk_skills" value="${escapeHtml(worker.skills || '')}" placeholder="CNC Calibration, Vibration Analysis, Hydraulics" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveWorkerForm()">${isEdit ? 'Save Changes' : 'Add Worker'}</button>
  `;

  openModal(isEdit ? '👷 Edit Worker / Technician' : '👷 Add New Worker', bodyHtml, footHtml);
}

function saveWorkerForm() {
  const worker_id = document.getElementById('m_wrk_id')?.value.trim();
  const name = document.getElementById('m_wrk_name')?.value.trim();
  const email = document.getElementById('m_wrk_email')?.value.trim();
  const phone = document.getElementById('m_wrk_phone')?.value.trim();
  const designation = document.getElementById('m_wrk_desig')?.value.trim();
  const department = document.getElementById('m_wrk_dept')?.value;
  const assigned_machines = document.getElementById('m_wrk_machines')?.value.trim();
  const shift_timing = document.getElementById('m_wrk_shift')?.value;
  const experience = document.getElementById('m_wrk_exp')?.value.trim();
  const status = document.getElementById('m_wrk_status')?.value;
  const skills = document.getElementById('m_wrk_skills')?.value.trim();

  if (!worker_id || !name || !email) {
    showToast('Please fill in Worker ID, Name, and Email');
    return;
  }

  window.MachinaBackend.saveWorker({
    worker_id, name, email, phone, designation, department,
    assigned_machines, shift_timing, experience, status, skills,
    joining_date: new Date().toISOString().split('T')[0]
  });
  closeModal();
  renderWorkersTable();
  updateDashboardStats();
  showToast(`✓ Worker ${name} saved successfully`);
}

function confirmDeleteWorker(id) {
  if (confirm(`Are you sure you want to delete worker ${id}?`)) {
    window.MachinaBackend.deleteWorker(id);
    renderWorkersTable();
    updateDashboardStats();
    showToast(`✓ Worker ${id} deleted`);
  }
}

// ── 3. MACHINE MANAGEMENT CONTROLLER ──────────────────────────────────────────
function renderMachinesTable() {
  const machines = (window.MachinaBackend?.getMachines ? window.MachinaBackend.getMachines() : []);

  // Update Machine Fleet Overview on #page-machines
  const tbody2 = document.querySelector('#machineTable2 tbody');
  if (tbody2) {
    tbody2.innerHTML = machines.map(m => {
      const statusClass = m.status === 'Healthy' ? 'ok' : (m.status === 'Check Soon' ? 'warn' : 'critical');
      const barColor = m.status === 'Healthy' ? '' : (m.status === 'Check Soon' ? 'background:#ffad28' : 'background:#ff4d5d');
      return `
        <tr onclick="selectMachineById('${m.machine_id}')" data-id="${m.machine_id}">
          <td class="machine-name">
            <strong>${escapeHtml(m.machine_name || m.machine_id)}</strong>
            <div style="font-size:10px;color:#7e9cbe">${escapeHtml(m.machine_type || '')} · ${escapeHtml(m.location || 'Sector 4')} · Lead: ${escapeHtml(m.assigned_worker || 'Tech')}</div>
          </td>
          <td><span class="status ${statusClass}">${escapeHtml(m.status)}</span></td>
          <td class="health">${m.health_score}%</td>
          <td>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
              <div class="mini-bars">
                <b style="height:45%;${barColor}"></b>
                <b style="height:60%;${barColor}"></b>
                <b style="height:52%;${barColor}"></b>
                <b style="height:${Math.round(m.health_score * 0.8)}%;${barColor}"></b>
              </div>
              <div class="crud-actions">
                <button class="btn-sm edit" onclick="event.stopPropagation(); openEditMachineModal('${m.machine_id}')">Edit</button>
                <button class="btn-sm del" onclick="event.stopPropagation(); confirmDeleteMachine('${m.machine_id}')">Del</button>
              </div>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Update Machine Fleet Overview on #page-dashboard
  const tbody1 = document.querySelector('#machineTable tbody');
  if (tbody1) {
    tbody1.innerHTML = machines.map(m => {
      const statusClass = m.status === 'Healthy' ? 'ok' : (m.status === 'Check Soon' ? 'warn' : 'critical');
      const barColor = m.status === 'Healthy' ? '' : (m.status === 'Check Soon' ? 'background:#ffad28' : 'background:#ff4d5d');
      return `
        <tr onclick="selectMachineById('${m.machine_id}')" data-id="${m.machine_id}">
          <td class="machine-name">${escapeHtml(m.machine_name || m.machine_id)}</td>
          <td><span class="status ${statusClass}">${escapeHtml(m.status)}</span></td>
          <td class="health">${m.health_score}%</td>
          <td>
            <div class="mini-bars">
              <b style="height:45%;${barColor}"></b>
              <b style="height:65%;${barColor}"></b>
              <b style="height:55%;${barColor}"></b>
              <b style="height:${Math.round(m.health_score * 0.8)}%;${barColor}"></b>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  // Update sensorConfigMachineSelect dropdown
  const sSelect = document.getElementById('sensorConfigMachineSelect');
  if (sSelect) {
    const curVal = sSelect.value;
    sSelect.innerHTML = machines.map(m => `<option value="${m.machine_id}" ${m.machine_id === curVal ? 'selected' : ''}>${escapeHtml(m.machine_name || m.machine_id)}</option>`).join('');
  }
}

function openAddMachineModal() {
  openEditMachineModal(null);
}

function openEditMachineModal(machineId = null) {
  const isEdit = !!machineId;
  const machine = isEdit ? window.MachinaBackend.getMachines().find(m => m.machine_id === machineId) : {
    machine_id: 'M-' + String(Math.floor(10 + Math.random() * 90)).padStart(3, '0'),
    machine_name: '',
    machine_type: 'Industrial Robot / Tool',
    manufacturer: 'Siemens Precision',
    model_number: 'XR-900',
    serial_number: 'SN-' + Math.floor(10000 + Math.random() * 90000),
    location: 'Sector 4 - Bay A',
    installation_date: new Date().toISOString().split('T')[0],
    assigned_department: 'Machining & Tooling',
    assigned_worker: 'David Chen',
    temp_threshold: 75.0,
    vib_threshold: 2.8,
    pressure_threshold: 7.0,
    rpm_threshold: 2400,
    status: 'Healthy',
    health_score: 95.0
  };

  const departments = window.MachinaBackend.getDepartments ? window.MachinaBackend.getDepartments() : [];
  const deptOptions = departments.map(d => `<option value="${escapeHtml(d.name)}" ${machine.assigned_department === d.name ? 'selected' : ''}>${escapeHtml(d.name)}</option>`).join('');

  const workers = window.MachinaBackend.getWorkers ? window.MachinaBackend.getWorkers() : [];
  const workerOptions = workers.map(w => `<option value="${escapeHtml(w.name)}" ${machine.assigned_worker === w.name ? 'selected' : ''}>${escapeHtml(w.name)} (${w.worker_id})</option>`).join('');

  const bodyHtml = `
    <form id="machineForm" onsubmit="event.preventDefault(); saveMachineForm();" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Machine ID</label>
        <input type="text" id="m_mch_id" value="${machine.machine_id}" ${isEdit ? 'readonly' : ''} style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Machine Name</label>
        <input type="text" id="m_mch_name" value="${escapeHtml(machine.machine_name)}" placeholder="e.g. 5-Axis Milling Center #M-005" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Machine Type</label>
        <input type="text" id="m_mch_type" value="${escapeHtml(machine.machine_type)}" placeholder="CNC Machine, Conveyor, Pump, etc." style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Manufacturer</label>
        <input type="text" id="m_mch_manuf" value="${escapeHtml(machine.manufacturer || '')}" placeholder="Siemens, KUKA, Grundfos..." style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Model Number</label>
        <input type="text" id="m_mch_model" value="${escapeHtml(machine.model_number || '')}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Serial Number</label>
        <input type="text" id="m_mch_serial" value="${escapeHtml(machine.serial_number || '')}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Location</label>
        <input type="text" id="m_mch_loc" value="${escapeHtml(machine.location || '')}" placeholder="Sector 4 - Bay B" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Assigned Department</label>
        <select id="m_mch_dept" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${deptOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Assigned Worker</label>
        <select id="m_mch_worker" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${workerOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Current Status</label>
        <select id="m_mch_status" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Healthy" ${machine.status === 'Healthy' ? 'selected' : ''}>Healthy</option>
          <option value="Check Soon" ${machine.status === 'Check Soon' ? 'selected' : ''}>Check Soon</option>
          <option value="Critical" ${machine.status === 'Critical' ? 'selected' : ''}>Critical</option>
          <option value="Offline" ${machine.status === 'Offline' ? 'selected' : ''}>Offline</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Health Score (0-100%)</label>
        <input type="number" id="m_mch_health" value="${machine.health_score}" min="0" max="100" step="0.5" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Temp Threshold (°C)</label>
        <input type="number" id="m_mch_temp" value="${machine.temp_threshold || 75}" step="0.5" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveMachineForm()">${isEdit ? 'Save Machine' : 'Create Machine'}</button>
  `;

  openModal(isEdit ? `⚙ Edit Machine [${machine.machine_id}]` : '⚙ Add New Machine to Fleet', bodyHtml, footHtml);
}

function saveMachineForm() {
  const machine_id = document.getElementById('m_mch_id')?.value.trim();
  const machine_name = document.getElementById('m_mch_name')?.value.trim() || machine_id;
  const machine_type = document.getElementById('m_mch_type')?.value.trim();
  const manufacturer = document.getElementById('m_mch_manuf')?.value.trim();
  const model_number = document.getElementById('m_mch_model')?.value.trim();
  const serial_number = document.getElementById('m_mch_serial')?.value.trim();
  const location = document.getElementById('m_mch_loc')?.value.trim();
  const assigned_department = document.getElementById('m_mch_dept')?.value;
  const assigned_worker = document.getElementById('m_mch_worker')?.value;
  const status = document.getElementById('m_mch_status')?.value;
  const health_score = parseFloat(document.getElementById('m_mch_health')?.value || '95');
  const temp_threshold = parseFloat(document.getElementById('m_mch_temp')?.value || '75');

  if (!machine_id) {
    showToast('Machine ID is required');
    return;
  }

  window.MachinaBackend.saveMachine({
    machine_id, machine_name, machine_type, manufacturer, model_number,
    serial_number, location, assigned_department, assigned_worker,
    status, health_score, temp_threshold
  });

  closeModal();
  renderMachinesTable();
  updateDashboardStats();
  showToast(`✓ Machine ${machine_name} saved to fleet`);
}

function confirmDeleteMachine(id) {
  if (confirm(`Are you sure you want to delete machine ${id} from fleet?`)) {
    window.MachinaBackend.deleteMachine(id);
    renderMachinesTable();
    updateDashboardStats();
    showToast(`✓ Machine ${id} removed`);
  }
}

function selectMachineById(id) {
  const machine = window.MachinaBackend.getMachines().find(m => m.machine_id === id);
  if (!machine) return;
  showToast(`Machine Selected: ${machine.machine_name || machine.machine_id} (${machine.status})`);
}

// ── 4. MISSIONS CONTROLLER ────────────────────────────────────────────────────
function renderMissionsTable() {
  const tbody = document.querySelector('#missionsTable tbody');
  if (!tbody) return;
  const search = (document.getElementById('missionSearchInput')?.value || '').toLowerCase();
  const prioFilter = document.getElementById('missionPriorityFilter')?.value || '';
  const statusFilter = document.getElementById('missionStatusFilter')?.value || '';
  const missions = (window.MachinaBackend?.getMissions ? window.MachinaBackend.getMissions() : []);

  const filtered = missions.filter(m => {
    const matchesSearch = !search ||
      m.mission_id.toLowerCase().includes(search) ||
      m.title.toLowerCase().includes(search) ||
      m.machine_id.toLowerCase().includes(search) ||
      m.worker_id.toLowerCase().includes(search);
    const matchesPrio = !prioFilter || m.priority === prioFilter;
    const matchesStatus = !statusFilter || m.status === statusFilter;
    return matchesSearch && matchesPrio && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:#8fa9c6">No missions found. Click "+ Create New Mission" above.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(m => {
    const prioColor = m.priority === 'Emergency' ? 'red' : m.priority === 'High' ? 'amber' : m.priority === 'Medium' ? 'blue' : 'green';
    return `
      <tr>
        <td><span style="font-family:monospace;color:#20baff;font-weight:600">${m.mission_id}</span></td>
        <td>
          <strong>${escapeHtml(m.title)}</strong>
          <div style="font-size:10px;color:#7e9cbe">${escapeHtml(m.remarks || '')}</div>
        </td>
        <td><span class="badge blue">${escapeHtml(m.machine_id)}</span></td>
        <td>${escapeHtml(m.worker_id)}</td>
        <td><span class="badge ${prioColor}">${escapeHtml(m.priority)}</span></td>
        <td><span style="font-size:10px;color:#9bb7d4">${escapeHtml(m.due_date || 'Today')}</span></td>
        <td>
          <div style="display:flex;align-items:center;gap:6px">
            <div style="background:#091b30;border-radius:6px;height:7px;width:60px;overflow:hidden">
              <div style="background:#20baff;height:100%;width:${m.progress || 0}%"></div>
            </div>
            <span style="font-size:10px;color:#a0bcdb">${m.progress || 0}%</span>
          </div>
        </td>
        <td><span class="badge ${m.status === 'Completed' ? 'green' : m.status === 'In Progress' ? 'amber' : 'blue'}">${escapeHtml(m.status)}</span></td>
        <td>
          <div class="crud-actions">
            <button class="btn-sm edit" onclick="openMissionModal('${m.mission_id}')">Edit</button>
            <button class="btn-sm del" onclick="confirmDeleteMission('${m.mission_id}')">Del</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  renderMaintenanceTable();
}

function openMissionModal(missionId = null) {
  const isEdit = !!missionId;
  const mission = isEdit ? window.MachinaBackend.getMissions().find(m => m.mission_id === missionId) : {
    mission_id: 'MSN-' + Math.floor(200 + Math.random() * 800),
    title: '',
    description: '',
    machine_id: 'M-001',
    worker_id: 'WRK-101',
    priority: 'High',
    start_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    status: 'Assigned',
    progress: 20,
    remarks: ''
  };

  const machines = window.MachinaBackend.getMachines ? window.MachinaBackend.getMachines() : [];
  const machineOptions = machines.map(m => `<option value="${m.machine_id}" ${mission.machine_id === m.machine_id ? 'selected' : ''}>${escapeHtml(m.machine_name || m.machine_id)}</option>`).join('');

  const workers = window.MachinaBackend.getWorkers ? window.MachinaBackend.getWorkers() : [];
  const workerOptions = workers.map(w => `<option value="${w.worker_id}" ${mission.worker_id === w.worker_id ? 'selected' : ''}>${escapeHtml(w.name)} (${w.worker_id})</option>`).join('');

  const bodyHtml = `
    <form id="missionForm" onsubmit="event.preventDefault(); saveMissionForm();" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Mission ID</label>
        <input type="text" id="m_msn_id" value="${mission.mission_id}" ${isEdit ? 'readonly' : ''} style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Mission Title</label>
        <input type="text" id="m_msn_title" value="${escapeHtml(mission.title)}" placeholder="e.g. Spindle Bearing Replacement" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Assigned Machine</label>
        <select id="m_msn_machine" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${machineOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Assigned Worker</label>
        <select id="m_msn_worker" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${workerOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Priority</label>
        <select id="m_msn_prio" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Emergency" ${mission.priority === 'Emergency' ? 'selected' : ''}>Emergency</option>
          <option value="High" ${mission.priority === 'High' ? 'selected' : ''}>High</option>
          <option value="Medium" ${mission.priority === 'Medium' ? 'selected' : ''}>Medium</option>
          <option value="Low" ${mission.priority === 'Low' ? 'selected' : ''}>Low</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Status</label>
        <select id="m_msn_status" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Pending" ${mission.status === 'Pending' ? 'selected' : ''}>Pending</option>
          <option value="Assigned" ${mission.status === 'Assigned' ? 'selected' : ''}>Assigned</option>
          <option value="In Progress" ${mission.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Completed" ${mission.status === 'Completed' ? 'selected' : ''}>Completed</option>
          <option value="Overdue" ${mission.status === 'Overdue' ? 'selected' : ''}>Overdue</option>
          <option value="Cancelled" ${mission.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Start Date</label>
        <input type="date" id="m_msn_start" value="${mission.start_date || ''}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Due Date / Deadline</label>
        <input type="date" id="m_msn_due" value="${mission.due_date || ''}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div style="grid-column:span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Completion Progress (%): <span id="progressValDisplay">${mission.progress || 0}%</span></label>
        <input type="range" id="m_msn_prog" min="0" max="100" value="${mission.progress || 0}" oninput="document.getElementById('progressValDisplay').textContent = this.value + '%'" style="width:100%">
      </div>
      <div style="grid-column:span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Admin Remarks & Notes</label>
        <textarea id="m_msn_remarks" rows="2" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">${escapeHtml(mission.remarks || '')}</textarea>
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveMissionForm()">${isEdit ? 'Save Mission' : 'Create Mission'}</button>
  `;

  openModal(isEdit ? `📋 Edit Mission [${mission.mission_id}]` : '📋 Create New Mission', bodyHtml, footHtml);
}

function saveMissionForm() {
  const mission_id = document.getElementById('m_msn_id')?.value.trim();
  const title = document.getElementById('m_msn_title')?.value.trim();
  const machine_id = document.getElementById('m_msn_machine')?.value;
  const worker_id = document.getElementById('m_msn_worker')?.value;
  const priority = document.getElementById('m_msn_prio')?.value;
  const status = document.getElementById('m_msn_status')?.value;
  const start_date = document.getElementById('m_msn_start')?.value;
  const due_date = document.getElementById('m_msn_due')?.value;
  const progress = parseInt(document.getElementById('m_msn_prog')?.value || '0', 10);
  const remarks = document.getElementById('m_msn_remarks')?.value.trim();

  if (!mission_id || !title) {
    showToast('Mission ID and Title are required');
    return;
  }

  window.MachinaBackend.saveMission({
    mission_id, title, machine_id, worker_id, priority, status,
    start_date, due_date, progress, remarks
  });

  closeModal();
  renderMissionsTable();
  updateDashboardStats();
  showToast(`✓ Mission ${title} saved`);
}

function confirmDeleteMission(id) {
  if (confirm(`Are you sure you want to delete mission ${id}?`)) {
    window.MachinaBackend.deleteMission(id);
    renderMissionsTable();
    updateDashboardStats();
    showToast(`✓ Mission ${id} deleted`);
  }
}

// ── 5. MAINTENANCE LOGS CONTROLLER ───────────────────────────────────────────
function renderMaintenanceTable() {
  const tbody = document.querySelector('#maintenanceLogsTable tbody');
  if (!tbody) return;
  const logs = (window.MachinaBackend?.getMaintenanceLogs ? window.MachinaBackend.getMaintenanceLogs() : []);

  if (logs.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:18px;color:#8fa9c6">No maintenance logs recorded yet.</td></tr>';
    return;
  }

  tbody.innerHTML = logs.map(l => `
    <tr>
      <td><span style="font-family:monospace;color:#20baff;font-weight:600">${l.log_id}</span></td>
      <td><strong>${escapeHtml(l.machine_id)}</strong></td>
      <td>${escapeHtml(l.technician)}</td>
      <td><span class="badge blue">${escapeHtml(l.type)}</span></td>
      <td><span style="font-size:10px;color:#9bb7d4">${escapeHtml(l.scheduled_date)}</span></td>
      <td><strong style="color:var(--green)">$${l.cost || 0}</strong></td>
      <td><span style="font-size:10px;color:#a9bed5">${escapeHtml(l.parts || 'None')}</span></td>
      <td><span class="badge ${l.status === 'Completed' ? 'green' : 'amber'}">${escapeHtml(l.status)}</span></td>
      <td>
        <div class="crud-actions">
          <button class="btn-sm edit" onclick="openMaintenanceModal(null, '${l.log_id}')">Edit</button>
          <button class="btn-sm del" onclick="confirmDeleteMaintenance('${l.log_id}')">Del</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openMaintenanceModal(machineId = null, logId = null) {
  const isEdit = !!logId;
  const log = isEdit ? window.MachinaBackend.getMaintenanceLogs().find(l => l.log_id === logId) : {
    log_id: 'MNT-' + Math.floor(300 + Math.random() * 700),
    machine_id: machineId || 'M-004',
    technician: 'David Chen',
    type: 'Preventive Overhaul',
    scheduled_date: new Date().toISOString().split('T')[0],
    cost: 500,
    parts: 'Bearing Seal Kit',
    status: 'In Progress',
    notes: 'Scheduled inspection and fluid change.'
  };

  const machines = window.MachinaBackend.getMachines ? window.MachinaBackend.getMachines() : [];
  const machineOptions = machines.map(m => `<option value="${m.machine_id}" ${log.machine_id === m.machine_id ? 'selected' : ''}>${escapeHtml(m.machine_name || m.machine_id)}</option>`).join('');

  const workers = window.MachinaBackend.getWorkers ? window.MachinaBackend.getWorkers() : [];
  const workerOptions = workers.map(w => `<option value="${escapeHtml(w.name)}" ${log.technician === w.name ? 'selected' : ''}>${escapeHtml(w.name)}</option>`).join('');

  const bodyHtml = `
    <form id="mntForm" onsubmit="event.preventDefault(); saveMaintenanceForm();" style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Log ID</label>
        <input type="text" id="m_mnt_id" value="${log.log_id}" ${isEdit ? 'readonly' : ''} style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Target Machine</label>
        <select id="m_mnt_machine" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${machineOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Assigned Technician</label>
        <select id="m_mnt_tech" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          ${workerOptions}
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Maintenance Type</label>
        <select id="m_mnt_type" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Preventive Overhaul" ${log.type === 'Preventive Overhaul' ? 'selected' : ''}>Preventive Overhaul</option>
          <option value="Corrective Emergency" ${log.type === 'Corrective Emergency' ? 'selected' : ''}>Corrective Emergency</option>
          <option value="Scheduled Inspection" ${log.type === 'Scheduled Inspection' ? 'selected' : ''}>Scheduled Inspection</option>
          <option value="Calibration & LOTO" ${log.type === 'Calibration & LOTO' ? 'selected' : ''}>Calibration & LOTO</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Scheduled / Executed Date</label>
        <input type="date" id="m_mnt_date" value="${log.scheduled_date || ''}" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Maintenance Cost ($)</label>
        <input type="number" id="m_mnt_cost" value="${log.cost || 0}" step="10" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div style="grid-column:span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Replaced Parts / Components</label>
        <input type="text" id="m_mnt_parts" value="${escapeHtml(log.parts || '')}" placeholder="e.g. Mechanical Seal, O-Rings, Filter" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div style="grid-column:span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Status</label>
        <select id="m_mnt_status" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="In Progress" ${log.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
          <option value="Scheduled" ${log.status === 'Scheduled' ? 'selected' : ''}>Scheduled</option>
          <option value="Completed" ${log.status === 'Completed' ? 'selected' : ''}>Completed</option>
          <option value="Cancelled" ${log.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
        </select>
      </div>
      <div style="grid-column:span 2">
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Maintenance Notes</label>
        <textarea id="m_mnt_notes" rows="2" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">${escapeHtml(log.notes || '')}</textarea>
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveMaintenanceForm()">${isEdit ? 'Save Record' : 'Schedule Maintenance'}</button>
  `;

  openModal(isEdit ? `🔧 Edit Maintenance Record [${log.log_id}]` : '🔧 Schedule / Record Maintenance', bodyHtml, footHtml);
}

function saveMaintenanceForm() {
  const log_id = document.getElementById('m_mnt_id')?.value.trim();
  const machine_id = document.getElementById('m_mnt_machine')?.value;
  const technician = document.getElementById('m_mnt_tech')?.value;
  const type = document.getElementById('m_mnt_type')?.value;
  const scheduled_date = document.getElementById('m_mnt_date')?.value;
  const cost = parseFloat(document.getElementById('m_mnt_cost')?.value || '0');
  const parts = document.getElementById('m_mnt_parts')?.value.trim();
  const status = document.getElementById('m_mnt_status')?.value;
  const notes = document.getElementById('m_mnt_notes')?.value.trim();

  if (!log_id) {
    showToast('Log ID is required');
    return;
  }

  window.MachinaBackend.saveMaintenanceLog({
    log_id, machine_id, technician, type, scheduled_date,
    cost, parts, status, notes
  });

  closeModal();
  renderMaintenanceTable();
  showToast(`✓ Maintenance record ${log_id} saved`);
}

function confirmDeleteMaintenance(id) {
  if (confirm(`Are you sure you want to delete maintenance record ${id}?`)) {
    window.MachinaBackend.deleteMaintenanceLog(id);
    renderMaintenanceTable();
    showToast(`✓ Maintenance record ${id} deleted`);
  }
}

// ── 6. DEPARTMENTS CONTROLLER ─────────────────────────────────────────────────
function renderDepartmentsTable() {
  const tbody = document.querySelector('#departmentsTable tbody');
  if (!tbody) return;
  const search = (document.getElementById('deptSearchInput')?.value || '').toLowerCase();
  const depts = (window.MachinaBackend?.getDepartments ? window.MachinaBackend.getDepartments() : []);

  const filtered = depts.filter(d => {
    return !search ||
      d.dept_id.toLowerCase().includes(search) ||
      d.name.toLowerCase().includes(search) ||
      d.head.toLowerCase().includes(search);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:18px;color:#8fa9c6">No departments found.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(d => `
    <tr>
      <td><span style="font-family:monospace;color:#20baff;font-weight:600">${d.dept_id}</span></td>
      <td><strong>${escapeHtml(d.name)}</strong></td>
      <td>${escapeHtml(d.head)}</td>
      <td><a href="mailto:${escapeHtml(d.email)}" style="color:#8eb3d8;text-decoration:none">${escapeHtml(d.email)}</a></td>
      <td><span style="font-size:10px;color:#a9bed5">${escapeHtml(d.description)}</span></td>
      <td>
        <div class="crud-actions">
          <button class="btn-sm edit" onclick="openDepartmentModal('${d.dept_id}')">Edit</button>
          <button class="btn-sm del" onclick="confirmDeleteDepartment('${d.dept_id}')">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function openDepartmentModal(deptId = null) {
  const isEdit = !!deptId;
  const dept = isEdit ? window.MachinaBackend.getDepartments().find(d => d.dept_id === deptId) : {
    dept_id: 'DPT-0' + Math.floor(6 + Math.random() * 4),
    name: '',
    head: '',
    email: '',
    description: ''
  };

  const bodyHtml = `
    <form id="deptForm" onsubmit="event.preventDefault(); saveDepartmentForm();" style="display:grid;gap:12px">
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Department ID</label>
        <input type="text" id="m_dpt_id" value="${dept.dept_id}" ${isEdit ? 'readonly' : ''} style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Department Name</label>
        <input type="text" id="m_dpt_name" value="${escapeHtml(dept.name)}" placeholder="e.g. Automation & Robotics" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Head of Department</label>
        <input type="text" id="m_dpt_head" value="${escapeHtml(dept.head)}" placeholder="e.g. Marcus Vance" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Contact Email</label>
        <input type="email" id="m_dpt_email" value="${escapeHtml(dept.email)}" placeholder="dept@machina.ai" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Description</label>
        <textarea id="m_dpt_desc" rows="2" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">${escapeHtml(dept.description || '')}</textarea>
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveDepartmentForm()">${isEdit ? 'Save Department' : 'Create Department'}</button>
  `;

  openModal(isEdit ? '🏢 Edit Department' : '🏢 Add New Department', bodyHtml, footHtml);
}

function saveDepartmentForm() {
  const dept_id = document.getElementById('m_dpt_id')?.value.trim();
  const name = document.getElementById('m_dpt_name')?.value.trim();
  const head = document.getElementById('m_dpt_head')?.value.trim();
  const email = document.getElementById('m_dpt_email')?.value.trim();
  const description = document.getElementById('m_dpt_desc')?.value.trim();

  if (!dept_id || !name) {
    showToast('Department ID and Name are required');
    return;
  }

  window.MachinaBackend.saveDepartment({ dept_id, name, head, email, description });
  closeModal();
  renderDepartmentsTable();
  updateDashboardStats();
  showToast(`✓ Department ${name} saved`);
}

function confirmDeleteDepartment(id) {
  if (confirm(`Are you sure you want to delete department ${id}?`)) {
    window.MachinaBackend.deleteDepartment(id);
    renderDepartmentsTable();
    updateDashboardStats();
    showToast(`✓ Department ${id} deleted`);
  }
}

// ── 7. SENSOR CONFIGURATION CONTROLLER ─────────────────────────────────────────
function loadMachineThresholdsToForm(machineId) {
  const mId = machineId || document.getElementById('sensorConfigMachineSelect')?.value || 'M-004';
  const thresh = window.MachinaBackend.getThresholds(mId);

  const tW = document.getElementById('cfgTempWarn');
  const tC = document.getElementById('cfgTempCrit');
  const vW = document.getElementById('cfgVibWarn');
  const vC = document.getElementById('cfgVibCrit');
  const pMin = document.getElementById('cfgPressMin');
  const pMax = document.getElementById('cfgPressMax');
  const rMin = document.getElementById('cfgRpmMin');
  const rMax = document.getElementById('cfgRpmMax');

  if (tW) tW.value = thresh.tempWarn ?? 75.0;
  if (tC) tC.value = thresh.tempCrit ?? 85.0;
  if (vW) vW.value = thresh.vibWarn ?? 2.6;
  if (vC) vC.value = thresh.vibCrit ?? 3.2;
  if (pMin) pMin.value = thresh.pressMin ?? 3.0;
  if (pMax) pMax.value = thresh.pressMax ?? 6.5;
  if (rMin) rMin.value = thresh.rpmMin ?? 900;
  if (rMax) rMax.value = thresh.rpmMax ?? 1800;
}

function saveSensorThresholds() {
  const mId = document.getElementById('sensorConfigMachineSelect')?.value || 'M-004';
  const updated = {
    tempWarn: parseFloat(document.getElementById('cfgTempWarn')?.value || '75'),
    tempCrit: parseFloat(document.getElementById('cfgTempCrit')?.value || '85'),
    vibWarn: parseFloat(document.getElementById('cfgVibWarn')?.value || '2.6'),
    vibCrit: parseFloat(document.getElementById('cfgVibCrit')?.value || '3.2'),
    pressMin: parseFloat(document.getElementById('cfgPressMin')?.value || '3.0'),
    pressMax: parseFloat(document.getElementById('cfgPressMax')?.value || '6.5'),
    rpmMin: parseInt(document.getElementById('cfgRpmMin')?.value || '900', 10),
    rpmMax: parseInt(document.getElementById('cfgRpmMax')?.value || '1800', 10)
  };

  window.MachinaBackend.saveThresholds(mId, updated);
  showToast(`✓ Threshold limits for machine ${mId} updated & applied to AI detection`);
}

// ── 8. NOTIFICATIONS CONTROLLER ───────────────────────────────────────────────
function renderNotificationsTable() {
  const tbody = document.querySelector('#notificationsTable tbody');
  if (!tbody) return;
  const search = (document.getElementById('notifSearchInput')?.value || '').toLowerCase();
  const notifs = (window.MachinaBackend?.getNotifications ? window.MachinaBackend.getNotifications() : []);

  const filtered = notifs.filter(n => !search || n.title.toLowerCase().includes(search) || n.target.toLowerCase().includes(search));

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:18px;color:#8fa9c6">No announcements recorded. Click "+ New Announcement" above.</td></tr>';
    return;
  }

  tbody.innerHTML = filtered.map(n => {
    const sevColor = n.severity === 'Critical' ? 'red' : n.severity === 'Warning' ? 'amber' : 'blue';
    return `
      <tr>
        <td><span style="font-family:monospace;color:#20baff;font-weight:600">${n.notif_id}</span></td>
        <td><strong>${escapeHtml(n.title)}</strong></td>
        <td><span class="badge blue">${escapeHtml(n.target)}</span></td>
        <td><span class="badge ${sevColor}">${escapeHtml(n.severity)}</span></td>
        <td><span style="font-size:10px;color:#9bb7d4">${escapeHtml(n.date)}</span></td>
        <td>
          <div class="crud-actions">
            <button class="btn-sm del" onclick="confirmDeleteNotification('${n.notif_id}')">Dismiss</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function openNotificationModal() {
  const notif_id = 'AN-' + Math.floor(100 + Math.random() * 900);
  const bodyHtml = `
    <form id="notifForm" onsubmit="event.preventDefault(); saveNotificationForm();" style="display:grid;gap:12px">
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Announcement ID</label>
        <input type="text" id="m_notif_id" value="${notif_id}" readonly style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Title</label>
        <input type="text" id="m_notif_title" placeholder="e.g. Plant-wide Safety Inspection Drill" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px" required>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Target Audience</label>
        <select id="m_notif_target" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="All Plant Personnel">All Plant Personnel</option>
          <option value="Machining & Tooling">Machining & Tooling</option>
          <option value="Utilities & Pneumatics">Utilities & Pneumatics</option>
          <option value="Fluid Handling Team">Fluid Handling Team</option>
          <option value="Department Leads & Admins">Department Leads & Admins</option>
        </select>
      </div>
      <div>
        <label style="font-size:10px;color:#a9bed5;display:block;margin-bottom:4px">Severity</label>
        <select id="m_notif_sev" style="width:100%;background:#061426;border:1px solid #1f476e;color:white;border-radius:6px;padding:8px;font-size:11px">
          <option value="Info">Info</option>
          <option value="Warning">Warning</option>
          <option value="Critical">Critical</option>
        </select>
      </div>
    </form>
  `;

  const footHtml = `
    <button class="btn secondary" onclick="closeModal()">Cancel</button>
    <button class="btn" onclick="saveNotificationForm()">Broadcast Announcement</button>
  `;

  openModal('🔔 Broadcast Operational Announcement', bodyHtml, footHtml);
}

function saveNotificationForm() {
  const notif_id = document.getElementById('m_notif_id')?.value;
  const title = document.getElementById('m_notif_title')?.value.trim();
  const target = document.getElementById('m_notif_target')?.value;
  const severity = document.getElementById('m_notif_sev')?.value;

  if (!title) {
    showToast('Please provide an announcement title');
    return;
  }

  window.MachinaBackend.saveNotification({
    notif_id,
    title,
    target,
    severity,
    date: new Date().toISOString().split('T')[0]
  });

  closeModal();
  renderNotificationsTable();
  showToast(`✓ Broadcast announcement published`);
}

function confirmDeleteNotification(id) {
  window.MachinaBackend.deleteNotification(id);
  renderNotificationsTable();
  showToast(`✓ Notification ${id} dismissed`);
}

// ── 9. PROFILE CONTROLLER ─────────────────────────────────────────────────────
function loadProfileForm() {
  const prof = window.MachinaBackend.getProfile ? window.MachinaBackend.getProfile() : {};
  const n = document.getElementById('profName');
  const e = document.getElementById('profEmail');
  const p = document.getElementById('profPhone');
  const r = document.getElementById('profRole');
  const dn = document.getElementById('profileDisplayName');
  const dr = document.getElementById('profileDisplayRole');
  const av = document.getElementById('profAvatar');

  if (n) n.value = prof.name || 'Alex Sterling';
  if (e) e.value = prof.email || 'alex.sterling@machina.ai';
  if (p) p.value = prof.phone || '+1 (555) 019-2831';
  if (r) r.value = prof.role || 'Factory Manager';

  if (dn) dn.textContent = prof.name || 'Alex Sterling';
  if (dr) dr.textContent = (prof.role || 'Factory Manager') + ' · ' + (prof.department || 'Operations');
  if (av && prof.name) {
    const initials = prof.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
    av.textContent = initials || 'AS';
  }
}

function saveProfileSettings() {
  const name = document.getElementById('profName')?.value.trim() || 'Admin User';
  const email = document.getElementById('profEmail')?.value.trim() || 'admin@machina.ai';
  const phone = document.getElementById('profPhone')?.value.trim() || '';
  const role = document.getElementById('profRole')?.value.trim() || 'Factory Manager';

  window.MachinaBackend.saveProfile({ name, email, phone, role, department: 'Operations' });
  loadProfileForm();
  showToast('✓ Admin Profile details updated');
}

// ── 10. DYNAMIC DASHBOARD STATS ───────────────────────────────────────────────
function updateDashboardStats() {
  if (!window.MachinaBackend) return;
  const machines = window.MachinaBackend.getMachines ? window.MachinaBackend.getMachines() : [];
  const workers = window.MachinaBackend.getWorkers ? window.MachinaBackend.getWorkers() : [];
  const admins = window.MachinaBackend.getAdmins ? window.MachinaBackend.getAdmins() : [];
  const missions = window.MachinaBackend.getMissions ? window.MachinaBackend.getMissions() : [];
  const depts = window.MachinaBackend.getDepartments ? window.MachinaBackend.getDepartments() : [];

  const total = machines.length;
  const healthy = machines.filter(m => m.status === 'Healthy').length;
  const checkSoon = machines.filter(m => m.status === 'Check Soon').length;
  const critical = machines.filter(m => m.status === 'Critical').length;
  const healthyPct = total > 0 ? ((healthy / total) * 100).toFixed(1) : '100.0';

  const activeMsn = missions.filter(m => m.status !== 'Completed' && m.status !== 'Cancelled').length;

  const elTotal = document.getElementById('statTotalMachines');
  const elHealthy = document.getElementById('statHealthyMachines');
  const elHealthyPct = document.getElementById('statHealthyPct');
  const elWarn = document.getElementById('statNeedsAttention');
  const elCrit = document.getElementById('statCriticalAlerts');
  const elWrk = document.getElementById('statTotalWorkers');
  const elAdm = document.getElementById('statTotalAdmins');
  const elMsn = document.getElementById('statActiveMissions');
  const elDpt = document.getElementById('statTotalDepts');

  if (elTotal) elTotal.textContent = total;
  if (elHealthy) elHealthy.textContent = healthy;
  if (elHealthyPct) elHealthyPct.textContent = healthyPct + '%';
  if (elWarn) elWarn.textContent = checkSoon;
  if (elCrit) elCrit.textContent = critical;
  if (elWrk) elWrk.textContent = workers.length;
  if (elAdm) elAdm.textContent = admins.length;
  if (elMsn) elMsn.textContent = activeMsn;
  if (elDpt) elDpt.textContent = depts.length;
}

// Helper: Escape HTML strings to avoid XSS
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Hook into initial DOM loading
document.addEventListener('DOMContentLoaded', () => {
  renderAdminsTable();
  renderWorkersTable();
  renderMissionsTable();
  renderDepartmentsTable();
  renderMachinesTable();
  renderNotificationsTable();
  loadProfileForm();
  loadMachineThresholdsToForm();
  updateDashboardStats();
});
