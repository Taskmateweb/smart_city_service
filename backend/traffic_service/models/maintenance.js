const mongoose = require('mongoose');

const maintenanceSchema = new mongoose.Schema({
  zone: String,
  road_name: String,
  status: String,
  description: String,
  expected_completion: Date
});

module.exports = maintenanceSchema;