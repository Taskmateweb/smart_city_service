const mongoose = require('mongoose');

const TruckSchema = new mongoose.Schema(
  {
    truck_id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    driver_name: {
      type: String,
      required: true,
      trim: true
    },
    capacity: {
      type: Number,
      required: true,
      min: 0
    },
    assigned_area: {
      type: String,
      required: true,
      trim: true
    },
    contact: {
      type: String,
      required: true,
      trim: true
    },
    schedule_slot: {
      type: String,
      enum: ['morning', 'afternoon', 'evening'],
      required: true,
      lowercase: true
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive', 'Under Maintenance'],
      default: 'Active'
    }
  },
  { 
    timestamps: true,
    collection: 'trucks'  // ← Explicit collection name
  }
);

module.exports = TruckSchema;