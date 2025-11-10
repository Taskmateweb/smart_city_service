const express = require('express');
const getConnection = require('../db');
const CollectionScheduleSchema = require('../models/collection_schedule');
const router = express.Router();

// CREATE collection schedule (POST /collection_schedules)
router.post('/', async (req, res) => {
  try {
    const { area, schedule_time, schedule_slot, truck_id, status, collection_date } = req.body;

    if (!area) return res.status(400).json({ error: 'Area is required!' });
    if (!schedule_time) return res.status(400).json({ error: 'Schedule time is required!' });
    if (!schedule_slot) return res.status(400).json({ error: 'Schedule slot (morning/afternoon/evening) is required!' });
    if (!truck_id) return res.status(400).json({ error: 'Truck ID is required!' });

    const slot = schedule_slot.toLowerCase();
    const conn = getConnection(slot);
    const CollectionSchedule = conn.models.CollectionSchedule || conn.model('CollectionSchedule', CollectionScheduleSchema);

    const doc = new CollectionSchedule({
      area,
      schedule_time,
      schedule_slot: slot,
      truck_id,
      status: status || 'On Time',
      collection_date: collection_date ? new Date(collection_date) : undefined
    });

    await doc.save();
    res.status(201).json({ success: true, collection_schedule: doc });
  } catch (err) {
    console.error('Error saving collection schedule:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation error', details: err.message });
    }
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// GET all collection schedules (aggregated across morning/afternoon/evening)
// Optional: ?schedule_slot=morning to filter
router.get('/', async (req, res) => {
  try {
    const allSlots = ['morning', 'afternoon', 'evening'];
    const qSlot = (req.query.schedule_slot || '').toLowerCase();
    const targets = qSlot && allSlots.includes(qSlot) ? [qSlot] : allSlots;

    const all = await Promise.all(
      targets.map(async (slot) => {
        const conn = getConnection(slot);
        const CollectionSchedule = conn.models.CollectionSchedule || conn.model('CollectionSchedule', CollectionScheduleSchema);
        const docs = await CollectionSchedule.find({})
          .sort({ collection_date: -1, schedule_time: 1 })
          .lean()
          .exec();
        return docs.map((d) => ({ ...d, schedule_slot: d.schedule_slot || slot }));
      })
    );

    res.json([].concat(...all));
  } catch (err) {
    console.error('Error fetching collection schedules:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// GET single collection schedule by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot query param required (morning/afternoon/evening)' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const CollectionSchedule = conn.models.CollectionSchedule || conn.model('CollectionSchedule', CollectionScheduleSchema);
    const doc = await CollectionSchedule.findById(id).lean().exec();

    if (!doc) return res.status(404).json({ error: 'Collection schedule not found' });
    res.json(doc);
  } catch (err) {
    console.error('Error fetching collection schedule:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// UPDATE collection schedule
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot || req.body.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot is required (morning/afternoon/evening)' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const CollectionSchedule = conn.models.CollectionSchedule || conn.model('CollectionSchedule', CollectionScheduleSchema);

    const updated = await CollectionSchedule.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Collection schedule not found' });

    res.json({ success: true, collection_schedule: updated });
  } catch (err) {
    console.error('Error updating collection schedule:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// DELETE collection schedule
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot query param required' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const CollectionSchedule = conn.models.CollectionSchedule || conn.model('CollectionSchedule', CollectionScheduleSchema);

    const deleted = await CollectionSchedule.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'Collection schedule not found' });

    res.json({ success: true, message: 'Collection schedule deleted' });
  } catch (err) {
    console.error('Error deleting collection schedule:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

module.exports = router;