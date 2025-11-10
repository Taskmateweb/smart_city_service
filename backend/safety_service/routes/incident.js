const express = require('express');
const router = express.Router();
const { getConnection, getAllConnections } = require('../db');
const incidentSchema = require('../models/incident');

const models = {};

function getModel(area) {
  const conn = getConnection(area);
  const dbName = conn.name;
  if (!models[dbName]) {
    models[dbName] = conn.model('Incident', incidentSchema);
  }
  return models[dbName];
}

// Get all incidents (from all databases)
router.get('/', async (req, res) => {
  try {
    const connections = getAllConnections();
    const allIncidents = [];
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const IncidentModel = conn.model('Incident', incidentSchema);
        const incidents = await IncidentModel.find();
        allIncidents.push(...incidents);
      }
    }
    
    res.json(allIncidents.sort((a, b) => new Date(b.report_time) - new Date(a.report_time)));
  } catch (error) {
    console.error('Error fetching incidents:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get incident by ID
router.get('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const IncidentModel = conn.model('Incident', incidentSchema);
        const incident = await IncidentModel.findById(req.params.id);
        if (incident) {
          return res.json(incident);
        }
      }
    }
    
    res.status(404).json({ error: 'Incident not found' });
  } catch (error) {
    console.error('Error fetching incident:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new incident (route to correct database based on area)
router.post('/', async (req, res) => {
  try {
    const { area } = req.body;
    if (!area) {
      return res.status(400).json({ error: 'Area is required for fragmentation' });
    }
    
    const IncidentModel = getModel(area);
    const incident = new IncidentModel(req.body);
    await incident.save();
    res.status(201).json(incident);
  } catch (error) {
    console.error('Error creating incident:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update incident
router.put('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const IncidentModel = conn.model('Incident', incidentSchema);
        const incident = await IncidentModel.findByIdAndUpdate(
          req.params.id,
          req.body,
          { new: true, runValidators: true }
        );
        if (incident) {
          return res.json(incident);
        }
      }
    }
    
    res.status(404).json({ error: 'Incident not found' });
  } catch (error) {
    console.error('Error updating incident:', error);
    res.status(400).json({ error: error.message });
  }
});

// Delete incident
router.delete('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const IncidentModel = conn.model('Incident', incidentSchema);
        const incident = await IncidentModel.findByIdAndDelete(req.params.id);
        if (incident) {
          return res.json({ message: 'Incident deleted successfully' });
        }
      }
    }
    
    res.status(404).json({ error: 'Incident not found' });
  } catch (error) {
    console.error('Error deleting incident:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;