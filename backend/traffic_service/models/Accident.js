const mongoose = require('mongoose');

const accidentSchema = new mongoose.Schema({
  zone: { type: String, required: true },
  // date/time of the accident (date stores full ISO datetime; time kept as optional separate string)
  date: { type: Date, required: true },
  time: { type: String }, 
  severity: { type: String, enum: ['Minor', 'Moderate', 'Major', 'Unknown'], default: 'Unknown' },
  cause: { type: String },
  casualties: { type: Number, default: 0 },
  notes: { type: String }
}, { timestamps: true });

module.exports = accidentSchema;