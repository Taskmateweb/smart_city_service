const mongoose = require('mongoose');

const emergencyTeamSchema = new mongoose.Schema({
  team_name: {
    type: String,
    required: true
  },
  team_leader: {
    type: String,
    required: true
  },
  specialization: {
    type: String,
    required: true,
    enum: ['Fire', 'Rescue', 'Medical', 'Police', 'Disaster Management']
  },
  members_count: {
    type: Number,
    required: true,
    min: 1
  }
}, {
  timestamps: true
});

module.exports = emergencyTeamSchema;