const mongoose = require('mongoose');

const stationSchema = new mongoose.Schema({
  station_name: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  total_officers: {
    type: Number,
    required: true,
    min: 0
  },
  contact_number: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = stationSchema;