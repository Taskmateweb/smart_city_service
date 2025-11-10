// frontend/public/assets/js/traffic.js
// Robust dashboard client: fetches /zones, /accidents, /maintenance and renders UI.

const API_BASE = (window.API_BASE || 'http://localhost:5001').replace(/\/$/, '');
const REFRESH_INTERVAL_MS = 15000;

const cardsEl = document.getElementById('cards');
const zonesTableBody = document.getElementById('zonesTableBody');
const incidentsEl = document.getElementById('incidents');
const statusEl = document.getElementById('status');
const lastUpdatedEl = document.getElementById('lastUpdated');
const tableMsg = document.getElementById('tableMsg');
const refreshBtn = document.getElementById('refreshBtn');
const filterHigh = document.getElementById('filterHigh');
const filterRecent = document.getElementById('filterRecent');

if (!cardsEl || !zonesTableBody || !incidentsEl || !statusEl || !tableMsg || !refreshBtn) {
  console.error('Missing required DOM elements. Make sure traffic.html includes the expected IDs.');
} else {
  refreshBtn.addEventListener('click', () => fetchAll(true));
  filterHigh?.addEventListener('change', () => fetchAll(true));
  filterRecent?.addEventListener('change', () => fetchAll(true));

  function apiPath(path) {
    if (!path) return '/';
    return path.startsWith('/') ? path : '/' + path;
  }

  function congestionBadge(level) {
    if (level === 'Low') return `<span class="px-2 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">Low</span>`;
    if (level === 'Medium') return `<span class="px-2 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">Medium</span>`;
    if (level === 'High') return `<span class="px-2 py-1 rounded-full bg-red-100 text-red-800 text-xs font-semibold">High</span>`;
    return `<span class="px-2 py-1 rounded-full bg-slate-100 text-slate-700 text-xs">—</span>`;
  }

  function congestionLevelFromCount(count) {
    if (count == null) return '—';
    if (+count < 50) return 'Low';
    if (+count < 150) return 'Medium';
    return 'High';
  }

  function formatDateTime(dt) {
    if (!dt) return '—';
    const d = new Date(dt);
    if (isNaN(d)) return dt.toString ? dt.toString() : '—';
    return d.toLocaleString();
  }

  async function fetchJson(path) {
    const url = API_BASE + apiPath(path);
    try {
      const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status} ${res.statusText} - ${text}`);
      }
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        return await res.json();
      } else {
        const txt = await res.text();
        try {
          return JSON.parse(txt);
        } catch (e) {
          throw new Error(`Invalid JSON response from ${url}`);
        }
      }
    } catch (err) {
      const msg = (err && err.message) ? err.message : String(err);
      throw new Error(`Failed to fetch ${url}: ${msg}`);
    }
  }

  function normalizeArray(resp) {
    if (!resp) return [];
    if (Array.isArray(resp)) return resp;
    if (typeof resp === 'object') {
      return Object.keys(resp).map(k => {
        const v = resp[k];
        if (v && typeof v === 'object' && !v.zone && !v.zone_name) v.zone = k;
        return v;
      });
    }
    return [];
  }

  async function fetchAll(force = false) {
    try {
      tableMsg.textContent = 'Loading data…';
      statusEl.textContent = 'Fetching...';

      const [zonesRes, accidentsRes, maintenanceRes] = await Promise.allSettled([
        fetchJson('/zones'),
        fetchJson('/accidents'),
        fetchJson('/maintenance')
      ]);

      if (zonesRes.status === 'rejected') console.warn('zones fetch failed:', zonesRes.reason);
      if (accidentsRes.status === 'rejected') console.warn('accidents fetch failed:', accidentsRes.reason);
      if (maintenanceRes.status === 'rejected') console.warn('maintenance fetch failed:', maintenanceRes.reason);

      const zones = normalizeArray(zonesRes.status === 'fulfilled' ? zonesRes.value : []);
      const accidents = normalizeArray(accidentsRes.status === 'fulfilled' ? accidentsRes.value : []);
      const maintenance = normalizeArray(maintenanceRes.status === 'fulfilled' ? maintenanceRes.value : []);

      const map = {};

      zones.forEach(z => {
        const key = (z.zone_name || z.zone || 'unknown').toString().toLowerCase();
        map[key] = {
          vehicle_count: z.vehicle_count ?? null,
          avg_speed: z.avg_speed ?? null,
          traffic_signal_count: z.traffic_signal_count ?? null,
          accidentsCount: 0,
          maintenanceCount: 0,
          lastUpdate: z.updatedAt || z.createdAt || z.lastUpdate || null
        };
      });

      accidents.forEach(a => {
        const key = (a.zone || a.zone_name || 'unknown').toString().toLowerCase();
        if (!map[key]) map[key] = { vehicle_count: null, avg_speed: null, traffic_signal_count: null, accidentsCount: 0, maintenanceCount: 0, lastUpdate: null };
        map[key].accidentsCount = (map[key].accidentsCount || 0) + 1;
        const d = a.updatedAt || a.createdAt || a.date || null;
        if (d && (!map[key].lastUpdate || new Date(d) > new Date(map[key].lastUpdate))) map[key].lastUpdate = d;
      });

      maintenance.forEach(m => {
        const key = (m.zone || m.zone_name || 'unknown').toString().toLowerCase();
        if (!map[key]) map[key] = { vehicle_count: null, avg_speed: null, traffic_signal_count: null, accidentsCount: 0, maintenanceCount: 0, lastUpdate: null };
        map[key].maintenanceCount = (map[key].maintenanceCount || 0) + 1;
        const d = m.updatedAt || m.createdAt || m.expected_completion || null;
        if (d && (!map[key].lastUpdate || new Date(d) > new Date(map[key].lastUpdate))) map[key].lastUpdate = d;
      });

      ['north','south','east','west'].forEach(k => {
        if (!map[k]) map[k] = { vehicle_count: null, avg_speed: null, traffic_signal_count: null, accidentsCount: 0, maintenanceCount: 0, lastUpdate: null };
      });

      const showHighOnly = filterHigh?.checked;

      cardsEl.innerHTML = '';
      // remove placeholder if present
      const ph = document.getElementById('cardsPlaceholder'); if (ph) ph.remove();
      Object.keys(map).sort().forEach(zoneKey => {
        const data = map[zoneKey];
        const level = congestionLevelFromCount(data.vehicle_count);
        if (showHighOnly && level !== 'High') return;
        cardsEl.insertAdjacentHTML('beforeend', `
          <div class="bg-white rounded-xl p-4 shadow">
            <div class="flex justify-between items-center">
              <div class="text-sm text-slate-500 font-semibold">${zoneKey.toUpperCase()}</div>
              <div>${congestionBadge(level)}</div>
            </div>
            <div class="mt-2 text-2xl font-bold">${data.vehicle_count ?? '—'}</div>
            <div class="mt-1 text-sm text-slate-500">Avg speed: <span class="font-medium">${data.avg_speed ?? '—'}</span> km/h</div>
            <div class="mt-1 text-sm text-slate-500">Signals: <span class="font-medium">${data.traffic_signal_count ?? '—'}</span> • Acc: <span class="font-medium">${data.accidentsCount}</span></div>
          </div>
        `);
      });

      zonesTableBody.innerHTML = '';
      const tablePh = document.getElementById('tablePlaceholder'); if (tablePh) tablePh.remove();
      Object.keys(map).sort().forEach(zoneKey => {
        const data = map[zoneKey];
        const level = congestionLevelFromCount(data.vehicle_count);
        if (showHighOnly && level !== 'High') return;
        zonesTableBody.insertAdjacentHTML('beforeend', `
          <tr>
            <td class="px-4 py-3">${zoneKey.toUpperCase()}</td>
            <td class="px-4 py-3">${congestionBadge(level)}</td>
            <td class="px-4 py-3">${data.vehicle_count ?? '—'}</td>
            <td class="px-4 py-3">${data.avg_speed ?? '—'}</td>
            <td class="px-4 py-3">${data.traffic_signal_count ?? '—'}</td>
            <td class="px-4 py-3">${data.accidentsCount}</td>
            <td class="px-4 py-3">${data.maintenanceCount}</td>
            <td class="px-4 py-3">${formatDateTime(data.lastUpdate)}</td>
          </tr>
        `);
      });

      const recentAcc = accidents.slice().sort((a,b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
      const recentMaint = maintenance.slice().sort((a,b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0));
      const combined = recentAcc.map(x => ({kind:'accident', item:x})).concat(recentMaint.map(x => ({kind:'maintenance', item:x})));
      combined.sort((a,b) => new Date(b.item.date || b.item.updatedAt || b.item.createdAt || 0) - new Date(a.item.date || a.item.updatedAt || a.item.createdAt || 0));

      incidentsEl.innerHTML = '';
      const showRecentOnly = filterRecent?.checked;
      combined.slice(0, 10).forEach(ci => {
        const it = ci.item;
        if (showRecentOnly && ci.kind === 'maintenance') return;
        if (ci.kind === 'accident') {
          incidentsEl.insertAdjacentHTML('beforeend', `
            <div class="p-3 bg-white rounded-md shadow flex justify-between items-start">
              <div>
                <div class="text-sm font-semibold">${(it.zone || it.zone_name || 'Unknown').toString().toUpperCase()}</div>
                <div class="text-sm text-slate-600">${it.cause || 'Accident'} • ${it.severity || ''}</div>
              </div>
              <div class="text-xs text-slate-500">${formatDateTime(it.date || it.createdAt)}</div>
            </div>
          `);
        } else {
          incidentsEl.insertAdjacentHTML('beforeend', `
            <div class="p-3 bg-white rounded-md shadow flex justify-between items-start">
              <div>
                <div class="text-sm font-semibold">${(it.zone || it.zone_name || 'Unknown').toString().toUpperCase()}</div>
                <div class="text-sm text-slate-600">${it.road_name || 'Road'} • ${it.status || ''}</div>
              </div>
              <div class="text-xs text-slate-500">${formatDateTime(it.expected_completion || it.updatedAt || it.createdAt)}</div>
            </div>
          `);
        }
      });

      statusEl.textContent = 'Live';
      lastUpdatedEl.textContent = `Last updated: ${new Date().toLocaleString()}`;
      tableMsg.textContent = '';
    } catch (err) {
      console.error('Fetch error', err);
      statusEl.textContent = 'Error';
      if (err.message && err.message.includes('Failed to fetch')) {
        tableMsg.textContent = 'Cannot reach backend API. Is the server running and CORS enabled?';
      } else if (err.message && err.message.includes('HTTP')) {
        tableMsg.textContent = `Backend returned error: ${err.message}`;
      } else {
        tableMsg.textContent = 'Could not load data. See console for details.';
      }
    }
  }

  fetchAll();
  setInterval(fetchAll, REFRESH_INTERVAL_MS);

  (function runtimeChecks() {
    const styleLink = Array.from(document.getElementsByTagName('link')).find(l => (l.getAttribute('href') || '').includes('style.css'));
    if (!styleLink) {
      console.warn('No stylesheet "style.css" found in document. Ensure public/assets/css/style.css exists and traffic.html links to it.');
    } else {
      fetch(styleLink.href, { method: 'HEAD' }).then(r => {
        if (!r.ok) console.warn('style.css could not be loaded (status ' + r.status + '). Check path and server.');
      }).catch(() => {
        console.warn('style.css HEAD request failed. If using file:// the browser may block loading; serve the public folder via http server.');
      });
    }

    fetch(API_BASE + '/').then(r => {
      if (!r.ok) console.warn(`Backend health-check returned ${r.status}`);
    }).catch(() => {
      console.warn(`Backend (${API_BASE}) unreachable from this page. Start the backend and ensure CORS is enabled.`);
    });
  })();
}