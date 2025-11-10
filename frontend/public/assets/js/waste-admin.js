const API_BASE = (window.API_BASE || 'http://localhost:5002').replace(/\/$/, '');

// Tab switching
const tabs = {
  schedule: { btn: 'tab-schedule', content: 'content-schedule' },
  trucks: { btn: 'tab-trucks', content: 'content-trucks' },
  reports: { btn: 'tab-reports', content: 'content-reports' }
};

Object.keys(tabs).forEach(key => {
  document.getElementById(tabs[key].btn).addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('bg-green-600', 'text-white'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.add('hidden'));
    document.getElementById(tabs[key].btn).classList.add('bg-green-600', 'text-white');
    document.getElementById(tabs[key].content).classList.remove('hidden');
  });
});

// API helpers with detailed logging
async function apiPost(endpoint, body) {
  console.log('POST', API_BASE + endpoint, body); // Debug log
  try {
    const r = await fetch(API_BASE + endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const text = await r.text();
    console.log('Response:', r.status, text); // Debug log
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch {}
    return { ok: r.ok, status: r.status, data, text };
  } catch (e) {
    console.error('POST Error:', e); // Debug log
    return { ok: false, status: 0, data: null, text: String(e) };
  }
}

async function apiGet(endpoint) {
  console.log('GET', API_BASE + endpoint); // Debug log
  try {
    const r = await fetch(API_BASE + endpoint, { headers: { Accept: 'application/json' } });
    const text = await r.text();
    console.log('Response:', r.status, text.substring(0, 200)); // Debug log (truncated)
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch {}
    return { ok: r.ok, status: r.status, data, text };
  } catch (e) {
    console.error('GET Error:', e); // Debug log
    return { ok: false, status: 0, data: null, text: String(e) };
  }
}

// Collection Schedules
const scheduleForm = document.getElementById('scheduleForm');
const scheduleMsg = document.getElementById('scheduleMsg');
const scheduleTableBody = document.getElementById('scheduleTableBody');
const scheduleTableMsg = document.getElementById('scheduleTableMsg');
const refreshSchedule = document.getElementById('refreshSchedule');

scheduleForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(scheduleForm);
  const body = Object.fromEntries(formData);
  
  // Validate required fields
  if (!body.schedule_slot || !body.area || !body.schedule_time || !body.truck_id) {
    scheduleMsg.innerHTML = '<span class="text-red-600">❌ Please fill all required fields!</span>';
    return;
  }
  
  scheduleMsg.innerHTML = '<span class="text-blue-600">Saving...</span>';
  const res = await apiPost('/collection_schedules', body);
  
  if (res.ok) {
    scheduleMsg.innerHTML = '<span class="text-green-600 font-semibold">✅ Schedule saved!</span>';
    scheduleForm.reset();
    setTimeout(() => loadSchedules(), 500);
  } else {
    const errMsg = res.data?.error || res.text || 'Unknown error';
    scheduleMsg.innerHTML = `<span class="text-red-600">❌ Error: ${errMsg}</span>`;
    console.error('Save failed:', res);
  }
});

async function loadSchedules() {
  scheduleTableMsg.textContent = 'Loading...';
  const res = await apiGet('/collection_schedules');
  if (!res.ok) {
    scheduleTableBody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-sm text-red-600">Failed to load. Check console.</td></tr>';
    scheduleTableMsg.textContent = '';
    return;
  }
  const data = Array.isArray(res.data) ? res.data : [];
  if (data.length === 0) {
    scheduleTableBody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-sm text-gray-500">No schedules yet. Add one above!</td></tr>';
  } else {
    scheduleTableBody.innerHTML = data.map(s => `
      <tr>
        <td class="px-4 py-3 capitalize">${s.schedule_slot || '—'}</td>
        <td class="px-4 py-3">${s.area || '—'}</td>
        <td class="px-4 py-3">${s.schedule_time || '—'}</td>
        <td class="px-4 py-3">${s.truck_id || '—'}</td>
        <td class="px-4 py-3"><span class="px-2 py-1 rounded text-xs ${statusColor(s.status)}">${s.status || 'N/A'}</span></td>
        <td class="px-4 py-3">${s.collection_date ? new Date(s.collection_date).toLocaleDateString() : '—'}</td>
      </tr>
    `).join('');
  }
  scheduleTableMsg.textContent = `Total: ${data.length}`;
}

refreshSchedule.addEventListener('click', loadSchedules);
loadSchedules();

// Trucks
const truckForm = document.getElementById('truckForm');
const truckMsg = document.getElementById('truckMsg');
const truckTableBody = document.getElementById('truckTableBody');
const truckTableMsg = document.getElementById('truckTableMsg');
const refreshTrucks = document.getElementById('refreshTrucks');

truckForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(truckForm);
  const body = Object.fromEntries(formData);
  body.capacity = parseFloat(body.capacity);
  
  if (!body.schedule_slot || !body.truck_id || !body.driver_name || !body.assigned_area || !body.contact) {
    truckMsg.innerHTML = '<span class="text-red-600">❌ Please fill all required fields!</span>';
    return;
  }
  
  truckMsg.innerHTML = '<span class="text-blue-600">Saving...</span>';
  const res = await apiPost('/trucks', body);
  
  if (res.ok) {
    truckMsg.innerHTML = '<span class="text-green-600 font-semibold">✅ Truck saved!</span>';
    truckForm.reset();
    setTimeout(() => loadTrucks(), 500);
  } else {
    const errMsg = res.data?.error || res.text || 'Unknown error';
    truckMsg.innerHTML = `<span class="text-red-600">❌ Error: ${errMsg}</span>`;
    console.error('Save failed:', res);
  }
});

async function loadTrucks() {
  truckTableMsg.textContent = 'Loading...';
  const res = await apiGet('/trucks');
  if (!res.ok) {
    truckTableBody.innerHTML = '<tr><td colspan="7" class="px-4 py-6 text-center text-sm text-red-600">Failed to load. Check console.</td></tr>';
    truckTableMsg.textContent = '';
    return;
  }
  const data = Array.isArray(res.data) ? res.data : [];
  if (data.length === 0) {
    truckTableBody.innerHTML = '<tr><td colspan="7" class="px-4 py-6 text-center text-sm text-gray-500">No trucks yet. Add one above!</td></tr>';
  } else {
    truckTableBody.innerHTML = data.map(t => `
      <tr>
        <td class="px-4 py-3 capitalize">${t.schedule_slot || '—'}</td>
        <td class="px-4 py-3">${t.truck_id || '—'}</td>
        <td class="px-4 py-3">${t.driver_name || '—'}</td>
        <td class="px-4 py-3">${t.capacity ?? '—'} kg</td>
        <td class="px-4 py-3">${t.assigned_area || '—'}</td>
        <td class="px-4 py-3">${t.contact || '—'}</td>
        <td class="px-4 py-3"><span class="px-2 py-1 rounded text-xs ${statusColor(t.status)}">${t.status || 'N/A'}</span></td>
      </tr>
    `).join('');
  }
  truckTableMsg.textContent = `Total: ${data.length}`;
}

refreshTrucks.addEventListener('click', loadTrucks);
loadTrucks();

// Waste Reports
const reportForm = document.getElementById('reportForm');
const reportMsg = document.getElementById('reportMsg');
const reportTableBody = document.getElementById('reportTableBody');
const reportTableMsg = document.getElementById('reportTableMsg');
const refreshReports = document.getElementById('refreshReports');

reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(reportForm);
  const body = Object.fromEntries(formData);
  
  if (!body.schedule_slot || !body.area || !body.issue) {
    reportMsg.innerHTML = '<span class="text-red-600">❌ Please fill all required fields!</span>';
    return;
  }
  
  reportMsg.innerHTML = '<span class="text-blue-600">Saving...</span>';
  const res = await apiPost('/waste_reports', body);
  
  if (res.ok) {
    reportMsg.innerHTML = '<span class="text-green-600 font-semibold">✅ Report saved!</span>';
    reportForm.reset();
    setTimeout(() => loadReports(), 500);
  } else {
    const errMsg = res.data?.error || res.text || 'Unknown error';
    reportMsg.innerHTML = `<span class="text-red-600">❌ Error: ${errMsg}</span>`;
    console.error('Save failed:', res);
  }
});

async function loadReports() {
  reportTableMsg.textContent = 'Loading...';
  const res = await apiGet('/waste_reports');
  if (!res.ok) {
    reportTableBody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-sm text-red-600">Failed to load. Check console.</td></tr>';
    reportTableMsg.textContent = '';
    return;
  }
  const data = Array.isArray(res.data) ? res.data : [];
  if (data.length === 0) {
    reportTableBody.innerHTML = '<tr><td colspan="6" class="px-4 py-6 text-center text-sm text-gray-500">No reports yet. Add one above!</td></tr>';
  } else {
    reportTableBody.innerHTML = data.map(r => `
      <tr>
        <td class="px-4 py-3 capitalize">${r.schedule_slot || '—'}</td>
        <td class="px-4 py-3">${r.area || '—'}</td>
        <td class="px-4 py-3">${r.issue || '—'}</td>
        <td class="px-4 py-3">${r.report_date ? new Date(r.report_date).toLocaleDateString() : '—'}</td>
        <td class="px-4 py-3"><span class="px-2 py-1 rounded text-xs ${statusColor(r.resolved_status)}">${r.resolved_status || 'N/A'}</span></td>
        <td class="px-4 py-3">${r.reporter_contact || '—'}</td>
      </tr>
    `).join('');
  }
  reportTableMsg.textContent = `Total: ${data.length}`;
}

refreshReports.addEventListener('click', loadReports);
loadReports();

// Utility: status color helper
function statusColor(status) {
  if (!status) return 'bg-gray-100 text-gray-700';
  const s = status.toLowerCase();
  if (s.includes('complete') || s.includes('resolved') || s.includes('active')) return 'bg-green-100 text-green-800';
  if (s.includes('progress')) return 'bg-blue-100 text-blue-800';
  if (s.includes('pending') || s.includes('delay')) return 'bg-yellow-100 text-yellow-800';
  if (s.includes('cancel') || s.includes('inactive')) return 'bg-red-100 text-red-800';
  return 'bg-gray-100 text-gray-700';
}