const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema({
  zone_name: String,
  vehicle_count: Number,
  avg_speed: Number,
  traffic_signal_count: Number
});

module.exports = zoneSchema;