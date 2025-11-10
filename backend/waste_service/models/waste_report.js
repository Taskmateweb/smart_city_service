const mongoose = require('mongoose');

const WasteReportSchema = new mongoose.Schema(
  {
    area: { type: String, required: true, trim: true, index: true },
    report_date: { type: Date, default: Date.now, required: true },
    issue: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    resolved_status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Resolved', 'Closed'],
      default: 'Pending'
    },
    schedule_slot: {
      type: String,
      enum: ['morning', 'afternoon', 'evening'],
      required: true,
      lowercase: true
    },
    reporter_contact: { type: String, trim: true }
  },
  { 
    timestamps: true,
    collection: 'waste_reports'
  }
);

module.exports = WasteReportSchema;