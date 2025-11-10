// admin-traffic.html page JS for POST requests to backend

// Traffic Zone Info Form
document.getElementById('zoneForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const zone = document.getElementById('zone').value;
  const vehicle_count = document.getElementById('vehicle_count').value;
  const avg_speed = document.getElementById('avg_speed').value;
  const traffic_signal_count = document.getElementById('traffic_signal_count').value;

  const response = await fetch('http://localhost:5001/zones', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zone, vehicle_count, avg_speed, traffic_signal_count })
  });
  const data = await response.json();
  if (data.success) {
    document.getElementById('zoneMsg').innerText = 'Zone info saved!';
    document.getElementById('zoneForm').reset();
  } else {
    document.getElementById('zoneMsg').innerText = 'Error: ' + (data.error || 'Unknown error');
  }
});

// Accident Report Form
document.getElementById('accidentForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const zone = document.getElementById('accident_zone').value;
  const date = document.getElementById('date').value;
  const time = document.getElementById('time').value;
  const severity = document.getElementById('severity').value;
  const cause = document.getElementById('cause').value;
  const casualties = document.getElementById('casualties').value;

  const response = await fetch('http://localhost:5001/accidents', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zone, date, time, severity, cause, casualties })
  });
  const data = await response.json();
  if (data.success) {
    document.getElementById('accidentMsg').innerText = 'Accident record saved!';
    document.getElementById('accidentForm').reset();
  } else {
    document.getElementById('accidentMsg').innerText = 'Error: ' + (data.error || 'Unknown error');
  }
});

// Road Maintenance Form
document.getElementById('maintenanceForm').addEventListener('submit', async function(e) {
  e.preventDefault();
  const zone = document.getElementById('maintenance_zone').value;
  const road_name = document.getElementById('road_name').value;
  const status = document.getElementById('status').value;
  const expected_completion = document.getElementById('expected_completion').value;

  const response = await fetch('http://localhost:5001/maintenance', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ zone, road_name, status, expected_completion })
  });
  const data = await response.json();
  if (data.success) {
    document.getElementById('maintenanceMsg').innerText = 'Maintenance info saved!';
    document.getElementById('maintenanceForm').reset();
  } else {
    document.getElementById('maintenanceMsg').innerText = 'Error: ' + (data.error || 'Unknown error');
  }
});