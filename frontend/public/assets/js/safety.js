const API_BASE = (window.API_BASE || 'http://localhost:5004').replace(/\/$/, '');
const REFRESH_MS = 30000;

// API Helper
async function apiGet(endpoint) {
  try {
    const r = await fetch(API_BASE + endpoint, { headers: { Accept: 'application/json' } });
    const text = await r.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch {}
    return { ok: r.ok, status: r.status, data, text };
  } catch (e) {
    return { ok: false, status: 0, data: null, text: String(e) };
  }
}

// Load Safety Stations
async function loadStations() {
  const result = await apiGet('/stations');
  const container = document.getElementById('stationsContainer');
  
  if (!result.ok || !result.data || result.data.length === 0) {
    container.innerHTML = '<div class="col-span-full text-center text-gray-500 py-8">No stations available</div>';
    return;
  }

  container.innerHTML = result.data.map(s => `
    <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition p-6 border border-gray-200">
      <div class="flex items-start justify-between mb-4">
        <div class="bg-red-100 text-red-600 p-3 rounded-lg">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>
      <h3 class="text-lg font-bold text-gray-800 mb-3">${s.station_name}</h3>
      <div class="space-y-2">
        <div class="flex items-center text-sm text-gray-600">
          <span class="font-medium mr-2">📍</span>
          <span>${s.location}</span>
        </div>
        <div class="flex items-center text-sm text-gray-600">
          <span class="font-medium mr-2">👮</span>
          <span>${s.total_officers} Officers</span>
        </div>
        <div class="flex items-center text-sm">
          <span class="font-medium mr-2">📞</span>
          <a href="tel:${s.contact_number}" class="text-red-600 font-semibold hover:underline">${s.contact_number}</a>
        </div>
      </div>
    </div>
  `).join('');
}

// Load Recent Incidents
async function loadIncidents() {
  const result = await apiGet('/incident');
  const tbody = document.getElementById('incidentTableBody');
  
  if (!result.ok || !result.data || result.data.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="px-6 py-8 text-center text-gray-500">No incidents reported</td></tr>';
    return;
  }

  tbody.innerHTML = result.data.slice(0, 15).map(i => `
    <tr class="hover:bg-gray-50">
      <td class="px-6 py-4">
        <span class="inline-flex px-3 py-1 rounded-full text-xs font-medium ${getTypeClass(i.type)}">${i.type}</span>
      </td>
      <td class="px-6 py-4 text-sm text-gray-700">${i.area}</td>
      <td class="px-6 py-4 text-sm text-gray-600 font-mono">${i.station_id}</td>
      <td class="px-6 py-4 text-sm text-gray-600">${formatDate(i.report_time)}</td>
      <td class="px-6 py-4">
        <span class="inline-flex px-3 py-1 rounded-full text-xs font-medium ${getResponseClass(i.response_time)}">${i.response_time} min</span>
      </td>
      <td class="px-6 py-4">
        <span class="inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusClass(i.status)}">${i.status}</span>
      </td>
    </tr>
  `).join('');
}

// Load Emergency Teams
async function loadTeams() {
  const result = await apiGet('/emergency_teams');
  const container = document.getElementById('teamsContainer');
  
  if (!result.ok || !result.data || result.data.length === 0) {
    container.innerHTML = '<div class="col-span-full text-center text-gray-500 py-8">No emergency teams available</div>';
    return;
  }

  container.innerHTML = result.data.map(t => `
    <div class="bg-white rounded-xl shadow-md hover:shadow-lg transition p-6 border border-gray-200">
      <div class="flex items-start justify-between mb-4">
        <div class="text-4xl">${getTeamIcon(t.specialization)}</div>
        <span class="inline-flex px-2 py-1 rounded-full text-xs font-medium ${getSpecializationClass(t.specialization)}">${t.specialization}</span>
      </div>
      <h3 class="text-md font-bold text-gray-800 mb-3">${t.team_name}</h3>
      <div class="space-y-2 text-sm text-gray-600">
        <div><span class="font-medium">👤 Leader:</span> ${t.team_leader}</div>
        <div><span class="font-medium">👥 Members:</span> ${t.members_count}</div>
      </div>
    </div>
  `).join('');
}

// Utility Functions
function getTypeClass(type) {
  const map = {
    'Fire': 'bg-red-100 text-red-700',
    'Accident': 'bg-orange-100 text-orange-700',
    'Robbery': 'bg-purple-100 text-purple-700',
    'Medical Emergency': 'bg-pink-100 text-pink-700',
    'Natural Disaster': 'bg-yellow-100 text-yellow-700',
    'Other': 'bg-gray-100 text-gray-700'
  };
  return map[type] || 'bg-gray-100 text-gray-700';
}

function getStatusClass(status) {
  const map = {
    'Reported': 'bg-blue-100 text-blue-700',
    'Dispatched': 'bg-purple-100 text-purple-700',
    'In Progress': 'bg-orange-100 text-orange-700',
    'Resolved': 'bg-green-100 text-green-700',
    'Closed': 'bg-gray-100 text-gray-700'
  };
  return map[status] || 'bg-gray-100 text-gray-700';
}

function getResponseClass(time) {
  if (time <= 5) return 'bg-green-100 text-green-700';
  if (time <= 10) return 'bg-yellow-100 text-yellow-700';
  if (time <= 20) return 'bg-orange-100 text-orange-700';
  return 'bg-red-100 text-red-700';
}

function getSpecializationClass(spec) {
  const map = {
    'Fire': 'bg-red-100 text-red-700',
    'Rescue': 'bg-orange-100 text-orange-700',
    'Medical': 'bg-pink-100 text-pink-700',
    'Police': 'bg-blue-100 text-blue-700',
    'Disaster Management': 'bg-yellow-100 text-yellow-700'
  };
  return map[spec] || 'bg-gray-100 text-gray-700';
}

function getTeamIcon(spec) {
  const map = {
    'Fire': '🚒',
    'Rescue': '🚁',
    'Medical': '🚑',
    'Police': '🚓',
    'Disaster Management': '🆘'
  };
  return map[spec] || '👮';
}

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// Event Listeners
document.getElementById('refreshStations').addEventListener('click', loadStations);
document.getElementById('refreshIncidents').addEventListener('click', loadIncidents);
document.getElementById('refreshTeams').addEventListener('click', loadTeams);

// Initial Load
async function load() {
  await Promise.all([loadStations(), loadIncidents(), loadTeams()]);
}

load();
setInterval(load, REFRESH_MS);