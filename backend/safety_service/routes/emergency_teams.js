const express = require('express');
const router = express.Router();
const { getConnection, getAllConnections } = require('../db');
const emergencyTeamSchema = require('../models/emergency_teams');

const models = {};

function getModel(specialization) {
  // Route teams based on specialization to different databases
  let area;
  if (specialization === 'Fire' || specialization === 'Police') {
    area = 'North';
  } else if (specialization === 'Medical' || specialization === 'Rescue') {
    area = 'South';
  } else {
    area = 'Central';
  }
  
  const conn = getConnection(area);
  const dbName = conn.name;
  if (!models[dbName]) {
    models[dbName] = conn.model('EmergencyTeam', emergencyTeamSchema);
  }
  return models[dbName];
}

// Get all emergency teams (from all databases)
router.get('/', async (req, res) => {
  try {
    const connections = getAllConnections();
    const allTeams = [];
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const TeamModel = conn.model('EmergencyTeam', emergencyTeamSchema);
        const teams = await TeamModel.find();
        allTeams.push(...teams);
      }
    }
    
    res.json(allTeams.sort((a, b) => a.team_name.localeCompare(b.team_name)));
  } catch (error) {
    console.error('Error fetching emergency teams:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get team by ID
router.get('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const TeamModel = conn.model('EmergencyTeam', emergencyTeamSchema);
        const team = await TeamModel.findById(req.params.id);
        if (team) {
          return res.json(team);
        }
      }
    }
    
    res.status(404).json({ error: 'Emergency team not found' });
  } catch (error) {
    console.error('Error fetching emergency team:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new emergency team
router.post('/', async (req, res) => {
  try {
    const { specialization } = req.body;
    if (!specialization) {
      return res.status(400).json({ error: 'Specialization is required for fragmentation' });
    }
    
    const TeamModel = getModel(specialization);
    const team = new TeamModel(req.body);
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    console.error('Error creating emergency team:', error);
    res.status(400).json({ error: error.message });
  }
});

// Update emergency team
router.put('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const TeamModel = conn.model('EmergencyTeam', emergencyTeamSchema);
        const team = await TeamModel.findByIdAndUpdate(
          req.params.id,
          req.body,
          { new: true, runValidators: true }
        );
        if (team) {
          return res.json(team);
        }
      }
    }
    
    res.status(404).json({ error: 'Emergency team not found' });
  } catch (error) {
    console.error('Error updating emergency team:', error);
    res.status(400).json({ error: error.message });
  }
});

// Delete emergency team
router.delete('/:id', async (req, res) => {
  try {
    const connections = getAllConnections();
    
    for (const [key, conn] of Object.entries(connections)) {
      if (conn) {
        const TeamModel = conn.model('EmergencyTeam', emergencyTeamSchema);
        const team = await TeamModel.findByIdAndDelete(req.params.id);
        if (team) {
          return res.json({ message: 'Emergency team deleted successfully' });
        }
      }
    }
    
    res.status(404).json({ error: 'Emergency team not found' });
  } catch (error) {
    console.error('Error deleting emergency team:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;