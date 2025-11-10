const express = require('express');
const router = express.Router();
const { getConnection, getAllConnections } = require('../db');
const stationSchema = require('../models/stations');

const models = {};

function getModel(area) {
  const conn = getConnection(area);
  const dbName = conn.name;
  if (!models[dbName]) {
    models[dbName] = conn.model('Station', stationSchema);
  }
  return models[dbName];
}

// Get all stations (from all databases)
router.get('/', async (req, res) => {
  try {
    const connections = getAllConnections();
    const allStations = [];
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const StationModel = conn.model('Station', stationSchema);
        const stations = await StationModel.find();
        allStations.push(...stations);
      }
    }
    
    res.json(allStations.sort((a, b) => a.station_name.localeCompare(b.station_name)));
  } catch (error) {
    console.error('Error fetching stations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get station by ID (search all databases)
router.get('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const StationModel = conn.model('Station', stationSchema);
        const station = await StationModel.findById(req.params.id);
        if (station) {
          return res.json(station);
        }
      }
    }
    
    res.status(404).json({ error: 'Station not found' });
  } catch (error) {
    console.error('Error fetching station:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new station (route to correct database based on location)
router.post('/', async (req, res) => {
  try {
    const { location } = req.body;
    if (!location) {
      return res.status(400).json({ error: 'Location is required for fragmentation' });
    }
    
    const StationModel = getModel(location);
    const station = new StationModel(req.body);
    await station.save();
    res.status(201).json(station);
  } catch (error) {
    console.error('Error creating station:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update station
router.put('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const StationModel = conn.model('Station', stationSchema);
        const station = await StationModel.findByIdAndUpdate(
          req.params.id,
          req.body,
          { new: true, runValidators: true }
        );
        if (station) {
          return res.json(station);
        }
      }
    }
    
    res.status(404).json({ error: 'Station not found' });
  } catch (error) {
    console.error('Error updating station:', error);
    res.status(400).json({ error: error.message });
  }
});

// Delete station
router.delete('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const StationModel = conn.model('Station', stationSchema);
        const station = await StationModel.findByIdAndDelete(req.params.id);
        if (station) {
          return res.json({ message: 'Station deleted successfully' });
        }
      }
    }
    
    res.status(404).json({ error: 'Station not found' });
  } catch (error) {
    console.error('Error deleting station:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;