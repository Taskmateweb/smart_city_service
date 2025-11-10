const express = require('express');
const getConnection = require('../db');
const AccidentSchema = require('../models/accident');
const router = express.Router();

// Create accident record (POST /accidents)
router.post('/', async (req, res) => {
  const { zone, date, time, severity, cause, casualties } = req.body;

  try {
    if (!zone) return res.status(400).json({ error: 'Zone is required!' });
    if (!date) return res.status(400).json({ error: 'Date is required!' });
    if (!time) return res.status(400).json({ error: 'Time is required!' });
    if (!severity) return res.status(400).json({ error: 'Severity is required!' });
    if (!cause) return res.status(400).json({ error: 'Cause is required!' });

    const zoneKey = zone.toString().toLowerCase();
    const conn = getConnection(zoneKey);
    const Accident = conn.models.Accident || conn.model('Accident', AccidentSchema);

    const accidentDoc = new Accident({
      zone: zoneKey,
      date, // your schema will cast to Date; if needed: new Date(date)
      time,
      severity,
      cause,
      casualties: casualties ?? 0
    });

    await accidentDoc.save();
    res.status(201).json({ success: true, accident: accidentDoc });
  } catch (err) {
    console.error('Error saving accident data:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// Get accidents (GET /accidents)
// - ?zone=north to fetch only that zone DB
// - default: aggregate across north/south/east/west
router.get('/', async (req, res) => {
  try {
    const allZones = ['north', 'south', 'east', 'west'];
    const qZone = (req.query.zone || '').toLowerCase();
    const targets = qZone && allZones.includes(qZone) ? [qZone] : allZones;

    const all = await Promise.all(
      targets.map(async (z) => {
        const conn = getConnection(z);
        const Accident = conn.models.Accident || conn.model('Accident', AccidentSchema);
        const docs = await Accident.find({}).sort({ date: -1, _id: -1 }).lean().exec();
        return docs.map((d) => ({ ...d, zone: d.zone || z }));
      })
    );

    res.json([].concat(...all));
  } catch (err) {
    console.error('Error fetching accidents:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

module.exports = router;