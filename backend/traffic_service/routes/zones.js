const express = require('express');
const getConnection = require('../db');
const ZoneSchema = require('../models/zone');
const router = express.Router();

// CREATE zone record (already in your file)
router.post('/', async (req, res) => {
  const { zone, vehicle_count, avg_speed, traffic_signal_count } = req.body;
  try {
    if (!zone) return res.status(400).json({ error: 'Zone is required!' });

    const conn = getConnection(zone.toLowerCase()); // normalize
    const Zone = conn.models.Zone || conn.model('Zone', ZoneSchema);

    const zoneDoc = new Zone({
      zone_name: zone,
      vehicle_count,
      avg_speed,
      traffic_signal_count,
    });

    await zoneDoc.save();
    res.status(201).json({ success: true, zone: zoneDoc });
  } catch (err) {
    console.error('Error saving zone data:', err);
    res.status(500).json({ error: err.message });
  }
});

// LIST all zone docs across all zone databases (north/south/east/west)
router.get('/', async (req, res) => {
  try {
    const zoneNames = ['north', 'south', 'east', 'west'];
    const all = await Promise.all(
      zoneNames.map(async (z) => {
        const conn = getConnection(z);
        const Zone = conn.models.Zone || conn.model('Zone', ZoneSchema);
        const docs = await Zone.find({}).lean().exec();
        // ensure zone_name present
        return docs.map((d) => ({ ...d, zone_name: d.zone_name || z }));
      })
    );
    res.json([].concat(...all));
  } catch (err) {
    console.error('Error fetching zones:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;