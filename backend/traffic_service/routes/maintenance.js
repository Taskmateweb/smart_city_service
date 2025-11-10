const express = require('express');
const getConnection = require('../db');
const MaintenanceSchema = require('../models/maintenance');
const router = express.Router();

// Create maintenance record (POST /maintenance)
router.post('/', async (req, res) => {
  const { zone, road_name, status, description, expected_completion } = req.body;

  try {
    if (!zone) return res.status(400).json({ error: 'Zone is required!' });

    const conn = getConnection(zone.toLowerCase()); // normalize
    const Maintenance = conn.models.Maintenance || conn.model('Maintenance', MaintenanceSchema);

    const maintenanceDoc = new Maintenance({
      zone: zone.toString().toLowerCase(),
      road_name,
      status,
      description,
      expected_completion: expected_completion ? new Date(expected_completion) : undefined
    });

    await maintenanceDoc.save();
    res.status(201).json({ success: true, maintenance: maintenanceDoc });
  } catch (err) {
    console.error('Error saving maintenance data:', err);
    if (err && err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation error', details: err.message });
    }
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// List maintenance records (GET /maintenance)
// - Optional: ?zone=north to fetch only that zone DB
// - Default: aggregate across north/south/east/west
router.get('/', async (req, res) => {
  try {
    const allZones = ['north', 'south', 'east', 'west'];
    const qZone = (req.query.zone || '').toLowerCase();
    const targets = qZone && allZones.includes(qZone) ? [qZone] : allZones;

    const all = await Promise.all(
      targets.map(async (z) => {
        const conn = getConnection(z);
        const Maintenance = conn.models.Maintenance || conn.model('Maintenance', MaintenanceSchema);
        const docs = await Maintenance.find({})
          .sort({ expected_completion: -1, _id: -1 })
          .lean()
          .exec();
        return docs.map((d) => ({ ...d, zone: d.zone || z }));
      })
    );

    res.json([].concat(...all));
  } catch (err) {
    console.error('GET /maintenance error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

module.exports = router;