const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  station_id: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: ['Fire', 'Accident', 'Robbery', 'Medical Emergency', 'Natural Disaster', 'Other']
  },
  area: {
    type: String,
    required: true
  },
  report_time: {
    type: Date,
    default: Date.now
  },
  response_time: {
    type: Number, // in minutes
    default: 0
  },
  status: {
    type: String,
    enum: ['Reported', 'Dispatched', 'In Progress', 'Resolved', 'Closed'],
    default: 'Reported'
  }
}, {
  timestamps: true
});

module.exports = incidentSchema;