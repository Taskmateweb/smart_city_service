const API_BASE = 'http://localhost:5004';

// Tab switching
const tabs = ['stations', 'incidents', 'teams'];
tabs.forEach(tab => {
  document.getElementById(`tab-${tab}`).addEventListener('click', () => {
    tabs.forEach(t => {
      document.getElementById(`tab-${t}`).classList.remove('bg-red-600', 'text-white');
      document.getElementById(`tab-${t}`).classList.add('hover:bg-gray-100');
      document.getElementById(`content-${t}`).classList.add('hidden');
    });
    document.getElementById(`tab-${tab}`).classList.add('bg-red-600', 'text-white');
    document.getElementById(`tab-${tab}`).classList.remove('hover:bg-gray-100');
    document.getElementById(`content-${tab}`).classList.remove('hidden');
  });
});

// Helper to determine database from location/area
function getDbFromLocation(location) {
  const loc = location.toLowerCase();
  if (loc.includes('north')) return 'DB1 (North)';
  if (loc.includes('south')) return 'DB2 (South)';
  if (loc.includes('east') || loc.includes('west') || loc.includes('central')) return 'DB3 (E/W/C)';
  return 'DB3 (Default)';
}

// ========== STATIONS ==========
document.getElementById('stationForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  data.total_officers = parseInt(data.total_officers);

  try {
    const res = await fetch(`${API_BASE}/stations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (res.ok) {
      showMessage('stationMsg', `✅ Station added to ${getDbFromLocation(data.location)}!`, 'success');
      e.target.reset();
      loadStations();
    } else {
      showMessage('stationMsg', result.error || 'Failed to add station', 'error');
    }
  } catch (err) {
    showMessage('stationMsg', 'Network error: ' + err.message, 'error');
  }
});

async function loadStations() {
  try {
    const res = await fetch(`${API_BASE}/stations`);
    const stations = await res.json();
    const tbody = document.getElementById('stationTableBody');
    
    if (stations.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-sm text-gray-500">No stations found</td></tr>';
      return;
    }

    tbody.innerHTML = stations.map(s => `
      <tr class="hover:bg-gray-50">
        <td class="px-4 py-3 text-sm font-medium">${s.station_name}</td>
        <td class="px-4 py-3 text-sm">${s.location}</td>
        <td class="px-4 py-3 text-sm">${s.total_officers}</td>
        <td class="px-4 py-3 text-sm">${s.contact_number}</td>
        <td class="px-4 py-3 text-sm"><span class="px-2 py-1 rounded text-xs ${getDbClass(s.location)}">${getDbFromLocation(s.location)}</span></td>
      </tr>
    `).join('');
  } catch (err) {
    console.error('Failed to load stations:', err);
  }
}

document.getElementById('refreshStations').addEventListener('click', loadStations);

// ========== INCIDENTS ==========
document.getElementById('incidentForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  data.response_time = parseInt(data.response_time);

  try {
    const res = await fetch(`${API_BASE}/incident`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (res.ok) {
      showMessage('incidentMsg', `✅ Incident reported to ${getDbFromLocation(data.area)}!`, 'success');
      e.target.reset();
      loadIncidents();
    } else {
      showMessage('incidentMsg', result.error || 'Failed to report incident', 'error');
    }
  } catch (err) {
    showMessage('incidentMsg', 'Network error: ' + err.message, 'error');
  }
});

async function loadIncidents() {
  try {
    const res = await fetch(`${API_BASE}/incident`);
    const incidents = await res.json();
    const tbody = document.getElementById('incidentTableBody');
    
    if (incidents.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="px-4 py-6 text-center text-sm text-gray-500">No incidents found</td></tr>';
      return;
    }

    tbody.innerHTML = incidents.map(i => `
      <tr class="hover:bg-gray-50">
        <td class="px-4 py-3 text-sm"><span class="px-2 py-1 rounded text-xs ${getTypeClass(i.type)}">${i.type}</span></td>
        <td class="px-4 py-3 text-sm">${i.area}</td>
        <td class="px-4 py-3 text-sm font-mono text-xs">${i.station_id}</td>
        <td class="px-4 py-3 text-sm">${i.response_time} min</td>
        <td class="px-4 py-3 text-sm"><span class="px-2 py-1 rounded text-xs ${getStatusClass(i.status)}">${i.status}</span></td>
        <td class="px-4 py-3 text-sm">${formatDate(i.report_time)}</td>
        <td class="px-4 py-3 text-sm"><span class="px-2 py-1 rounded text-xs ${getDbClass(i.area)}">${getDbFromLocation(i.area)}</span></td>
      </tr>
    `).join('');
  } catch (err) {
    console.error('Failed to load incidents:', err);
  }
}

document.getElementById('refreshIncidents').addEventListener('click', loadIncidents);

// ========== EMERGENCY TEAMS ==========
document.getElementById('teamForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData);
  data.members_count = parseInt(data.members_count);

  try {
    const res = await fetch(`${API_BASE}/emergency_teams`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (res.ok) {
      const dbInfo = getDbFromSpecialization(data.specialization);
      showMessage('teamMsg', `✅ Team added to ${dbInfo}!`, 'success');
      e.target.reset();
      loadTeams();
    } else {
      showMessage('teamMsg', result.error || 'Failed to add team', 'error');
    }
  } catch (err) {
    showMessage('teamMsg', 'Network error: ' + err.message, 'error');
  }
});

async function loadTeams() {
  try {
    const res = await fetch(`${API_BASE}/emergency_teams`);
    const teams = await res.json();
    const tbody = document.getElementById('teamTableBody');
    
    if (teams.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="px-4 py-6 text-center text-sm text-gray-500">No teams found</td></tr>';
      return;
    }

    tbody.innerHTML = teams.map(t => `
      <tr class="hover:bg-gray-50">
        <td class="px-4 py-3 text-sm font-medium">${t.team_name}</td>
        <td class="px-4 py-3 text-sm">${t.team_leader}</td>
        <td class="px-4 py-3 text-sm"><span class="px-2 py-1 rounded text-xs ${getSpecClass(t.specialization)}">${t.specialization}</span></td>
        <td class="px-4 py-3 text-sm">${t.members_count}</td>
        <td class="px-4 py-3 text-sm"><span class="px-2 py-1 rounded text-xs ${getDbClassSpec(t.specialization)}">${getDbFromSpecialization(t.specialization)}</span></td>
      </tr>
    `).join('');
  } catch (err) {
    console.error('Failed to load teams:', err);
  }
}

document.getElementById('refreshTeams').addEventListener('click', loadTeams);

// ========== UTILITY FUNCTIONS ==========
function showMessage(id, msg, type) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.className = type === 'success' ? 'mt-3 text-sm text-green-600 font-medium' : 'mt-3 text-sm text-red-600 font-medium';
  setTimeout(() => el.textContent = '', 5000);
}

function getDbClass(location) {
  const loc = location.toLowerCase();
  if (loc.includes('north')) return 'bg-blue-100 text-blue-800';
  if (loc.includes('south')) return 'bg-green-100 text-green-800';
  return 'bg-yellow-100 text-yellow-800';
}

function getDbClassSpec(spec) {
  if (spec === 'Fire' || spec === 'Police') return 'bg-blue-100 text-blue-800';
  if (spec === 'Medical' || spec === 'Rescue') return 'bg-green-100 text-green-800';
  return 'bg-yellow-100 text-yellow-800';
}

function getDbFromSpecialization(spec) {
  if (spec === 'Fire' || spec === 'Police') return 'DB1';
  if (spec === 'Medical' || spec === 'Rescue') return 'DB2';
  return 'DB3';
}

function getTypeClass(type) {
  const map = {
    'Fire': 'bg-red-100 text-red-800',
    'Accident': 'bg-orange-100 text-orange-800',
    'Robbery': 'bg-purple-100 text-purple-800',
    'Medical Emergency': 'bg-pink-100 text-pink-800',
    'Natural Disaster': 'bg-yellow-100 text-yellow-800',
    'Other': 'bg-gray-100 text-gray-800'
  };
  return map[type] || 'bg-gray-100 text-gray-800';
}

function getStatusClass(status) {
  const map = {
    'Reported': 'bg-blue-100 text-blue-800',
    'Dispatched': 'bg-purple-100 text-purple-800',
    'In Progress': 'bg-orange-100 text-orange-800',
    'Resolved': 'bg-green-100 text-green-800',
    'Closed': 'bg-gray-100 text-gray-800'
  };
  return map[status] || 'bg-gray-100 text-gray-800';
}

function getSpecClass(spec) {
  const map = {
    'Fire': 'bg-red-100 text-red-800',
    'Rescue': 'bg-orange-100 text-orange-800',
    'Medical': 'bg-pink-100 text-pink-800',
    'Police': 'bg-blue-100 text-blue-800',
    'Disaster Management': 'bg-yellow-100 text-yellow-800'
  };
  return map[spec] || 'bg-gray-100 text-gray-800';
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Load initial data
loadStations();