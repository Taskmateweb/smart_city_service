const API_BASE = (window.API_BASE || 'http://localhost:5002').replace(/\/$/, '');
const REFRESH_MS = 20000;

const cardsEl = document.getElementById('cards');
const statusEl = document.getElementById('status');
const countsEl = document.getElementById('counts');
const msgEl = document.getElementById('msg');
const refreshBtn = document.getElementById('refreshBtn');
const filterRadios = document.querySelectorAll('input[name="slotFilter"]');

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

function slotIcon(slot) {
  if (slot === 'morning') return '🌅';
  if (slot === 'afternoon') return '☀️';
  if (slot === 'evening') return '🌙';
  return '🕒';
}

function statusBadge(status) {
  if (!status) return '<span class="px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-xs">N/A</span>';
  const s = status.toLowerCase();
  if (s.includes('complete')) return '<span class="px-2 py-1 rounded-full bg-green-100 text-green-800 text-xs font-semibold">Completed</span>';
  if (s.includes('progress')) return '<span class="px-2 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-semibold">In Progress</span>';
  if (s.includes('time')) return '<span class="px-2 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">On Time</span>';
  if (s.includes('delay')) return '<span class="px-2 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-semibold">Delayed</span>';
  if (s.includes('cancel')) return '<span class="px-2 py-1 rounded-full bg-red-100 text-red-800 text-xs font-semibold">Cancelled</span>';
  return `<span class="px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-xs">${status}</span>`;
}

async function load() {
  try {
    statusEl.textContent = 'Fetching...';
    const res = await apiGet('/collection_schedules');
    if (!res.ok) {
      msgEl.textContent = 'Failed to load waste collection schedules.';
      statusEl.textContent = 'Error';
      return;
    }

    let data = Array.isArray(res.data) ? res.data : [];
    const filterVal = Array.from(filterRadios).find(r => r.checked)?.value || '';
    if (filterVal) {
      data = data.filter(s => s.schedule_slot === filterVal);
    }

    countsEl.textContent = `Total: ${data.length} schedules`;

    if (data.length === 0) {
      cardsEl.innerHTML = '<div class="col-span-full text-center text-sm text-slate-500 p-6 bg-white rounded-xl shadow">No waste collection schedules found.</div>';
    } else {
      cardsEl.innerHTML = data.map(s => `
        <div class="bg-white rounded-xl p-4 shadow hover:shadow-md transition">
          <div class="flex items-center justify-between mb-2">
            <div class="text-2xl">${slotIcon(s.schedule_slot)}</div>
            <div>${statusBadge(s.status)}</div>
          </div>
          <div class="text-lg font-semibold capitalize">${s.schedule_slot || '—'}</div>
          <div class="text-sm text-slate-600 mt-1">${s.area || '—'}</div>
          <div class="text-sm text-slate-500 mt-2">Time: <span class="font-medium">${s.schedule_time || '—'}</span></div>
          <div class="text-sm text-slate-500">Truck: <span class="font-medium">${s.truck_id || '—'}</span></div>
          <div class="text-sm text-slate-500">Date: <span class="font-medium">${s.collection_date ? new Date(s.collection_date).toLocaleDateString() : '—'}</span></div>
        </div>
      `).join('');
    }

    statusEl.textContent = 'Live';
    msgEl.textContent = '';
  } catch (e) {
    console.error(e);
    statusEl.textContent = 'Error';
    msgEl.textContent = 'Could not load data.';
  }
}

refreshBtn.addEventListener('click', load);
filterRadios.forEach(r => r.addEventListener('change', load));

load();
setInterval(load, REFRESH_MS);