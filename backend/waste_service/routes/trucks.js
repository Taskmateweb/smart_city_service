const express = require('express');
const getConnection = require('../db');
const TruckSchema = require('../models/truck');
const router = express.Router();

// CREATE truck (POST /trucks)
router.post('/', async (req, res) => {
  try {
    const { truck_id, driver_name, capacity, assigned_area, contact, schedule_slot, status } = req.body;

    if (!truck_id) return res.status(400).json({ error: 'Truck ID is required!' });
    if (!driver_name) return res.status(400).json({ error: 'Driver name is required!' });
    if (capacity == null || capacity < 0) return res.status(400).json({ error: 'Valid capacity is required!' });
    if (!assigned_area) return res.status(400).json({ error: 'Assigned area is required!' });
    if (!contact) return res.status(400).json({ error: 'Contact is required!' });
    if (!schedule_slot) return res.status(400).json({ error: 'Schedule slot (morning/afternoon/evening) is required!' });

    const slot = schedule_slot.toLowerCase();
    const conn = getConnection(slot);
    const Truck = conn.models.Truck || conn.model('Truck', TruckSchema);

    const doc = new Truck({
      truck_id: truck_id.toUpperCase(),
      driver_name,
      capacity,
      assigned_area,
      contact,
      schedule_slot: slot,
      status: status || 'Active'
    });

    await doc.save();
    res.status(201).json({ success: true, truck: doc });
  } catch (err) {
    console.error('Error saving truck:', err);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Truck ID already exists in this schedule slot' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation error', details: err.message });
    }
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// GET all trucks (aggregated across morning/afternoon/evening)
// Optional: ?schedule_slot=afternoon to filter
router.get('/', async (req, res) => {
  try {
    const allSlots = ['morning', 'afternoon', 'evening'];
    const qSlot = (req.query.schedule_slot || '').toLowerCase();
    const targets = qSlot && allSlots.includes(qSlot) ? [qSlot] : allSlots;

    const all = await Promise.all(
      targets.map(async (slot) => {
        const conn = getConnection(slot);
        const Truck = conn.models.Truck || conn.model('Truck', TruckSchema);
        const docs = await Truck.find({})
          .sort({ truck_id: 1 })
          .lean()
          .exec();
        return docs.map((d) => ({ ...d, schedule_slot: d.schedule_slot || slot }));
      })
    );

    res.json([].concat(...all));
  } catch (err) {
    console.error('Error fetching trucks:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// GET single truck by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot query param required (morning/afternoon/evening)' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const Truck = conn.models.Truck || conn.model('Truck', TruckSchema);
    const doc = await Truck.findById(id).lean().exec();

    if (!doc) return res.status(404).json({ error: 'Truck not found' });
    res.json(doc);
  } catch (err) {
    console.error('Error fetching truck:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// UPDATE truck
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot || req.body.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot is required (morning/afternoon/evening)' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const Truck = conn.models.Truck || conn.model('Truck', TruckSchema);

    const updated = await Truck.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ error: 'Truck not found' });

    res.json({ success: true, truck: updated });
  } catch (err) {
    console.error('Error updating truck:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// DELETE truck
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const schedule_slot = req.query.schedule_slot;

    if (!schedule_slot) {
      return res.status(400).json({ error: 'schedule_slot query param required' });
    }

    const conn = getConnection(schedule_slot.toLowerCase());
    const Truck = conn.models.Truck || conn.model('Truck', TruckSchema);

    const deleted = await Truck.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'Truck not found' });

    res.json({ success: true, message: 'Truck deleted' });
  } catch (err) {
    console.error('Error deleting truck:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

module.exports = router;