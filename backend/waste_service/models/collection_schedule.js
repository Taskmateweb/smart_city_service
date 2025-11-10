const mongoose = require('mongoose');

const CollectionScheduleSchema = new mongoose.Schema(
  {
    area: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    schedule_time: {
      type: String,
      required: true
    },
    schedule_slot: {
      type: String,
      enum: ['morning', 'afternoon', 'evening'],
      required: true,
      lowercase: true
    },
    truck_id: {
      type: String,
      required: true,
      trim: true
    },
    status: {
      type: String,
      enum: ['On Time', 'Delayed', 'Completed', 'Cancelled'],
      default: 'On Time'
    },
    collection_date: {
      type: Date,
      default: Date.now
    }
  },
  { 
    timestamps: true,
    collection: 'collection_schedule'  // ← Explicit collection name (singular)
  }
);

module.exports = CollectionScheduleSchema;