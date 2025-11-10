const express = require('express');
const getConnection = require('../db');
const WasteReportSchema = require('../models/waste_report'); // ← Correct import
const router = express.Router();

// CREATE waste report (POST /waste_reports)
router.post('/', async (req, res) => {
  try {
    const { area, report_date, issue, description, resolved_status, schedule_slot, reporter_contact } = req.body;

    if (!area) return res.status(400).json({ error: 'Area is required!' });
    if (!issue) return res.status(400).json({ error: 'Issue is required!' });
    if (!schedule_slot) return res.status(400).json({ error: 'Schedule slot (morning/afternoon/evening) is required!' });

    const slot = schedule_slot.toLowerCase();
    const conn = getConnection(slot);
    
    // ⚠️ Make sure model name matches schema
    const WasteReport = conn.models.WasteReport || conn.model('WasteReport', WasteReportSchema);

    const doc = new WasteReport({
      area,
      report_date: report_date ? new Date(report_date) : undefined,
      issue,
      description,
      resolved_status: resolved_status || 'Pending',
      schedule_slot: slot,
      reporter_contact
    });

    await doc.save();
    res.status(201).json({ success: true, waste_report: doc });
  } catch (err) {
    console.error('Error saving waste report:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation error', details: err.message });
    }
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// GET all waste reports
router.get('/', async (req, res) => {
  try {
    const allSlots = ['morning', 'afternoon', 'evening'];
    const qSlot = (req.query.schedule_slot || '').toLowerCase();
    const targets = qSlot && allSlots.includes(qSlot) ? [qSlot] : allSlots;

    const all = await Promise.all(
      targets.map(async (slot) => {
        const conn = getConnection(slot);
        const WasteReport = conn.models.WasteReport || conn.model('WasteReport', WasteReportSchema);
        const docs = await WasteReport.find({})
          .sort({ report_date: -1, _id: -1 })
          .lean()
          .exec();
        return docs.map((d) => ({ ...d, schedule_slot: d.schedule_slot || slot }));
      })
    );

    res.json([].concat(...all));
  } catch (err) {
    console.error('Error fetching waste reports:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// GET single waste report by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot query param required (morning/afternoon/evening)' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const WasteReport = conn.models.WasteReport || conn.model('WasteReport', WasteReportSchema);
    const doc = await WasteReport.findById(id).lean().exec();

    if (!doc) return res.status(404).json({ error: 'Waste report not found' });
    res.json(doc);
  } catch (err) {
    console.error('Error fetching waste report:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// UPDATE waste report
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot || req.body.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot is required (morning/afternoon/evening)' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const WasteReport = conn.models.WasteReport || conn.model('WasteReport', WasteReportSchema);

    const updated = await WasteReport.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Waste report not found' });

    res.json({ success: true, waste_report: updated });
  } catch (err) {
    console.error('Error updating waste report:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// DELETE waste report
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot query param required' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const WasteReport = conn.models.WasteReport || conn.model('WasteReport', WasteReportSchema);

    const deleted = await WasteReport.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'Waste report not found' });

    res.json({ success: true, message: 'Waste report deleted' });
  } catch (err) {
    console.error('Error deleting waste report:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

module.exports = router;