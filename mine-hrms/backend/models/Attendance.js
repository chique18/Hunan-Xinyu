const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
  date: { type: String, required: true, index: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true, index: true },
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', default: null },
  scheduledShift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift', default: null },
  status: { type: String, enum: ['Present','Absent','Late','Sick','On Leave','Off Duty','Public Holiday'], required: true },
  clockIn: Date,
  clockOut: Date,
  overtimeHours: { type: Number, min: 0, default: 0 },
  absenceReason: String,
  comments: String,
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
schema.index({ employee: 1, date: 1 }, { unique: true });
module.exports = mongoose.model('Attendance', schema);
