const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  leaveType: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  workingDays: { type: Number, min: 0, required: true },
  reason: String,
  documents: [String],
  status: { type: String, enum: ['Submitted','Under Review','Approved','Rejected'], default: 'Submitted', index: true },
  approvingOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvalComment: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
schema.index({ employee: 1, startDate: 1, endDate: 1 });
module.exports = mongoose.model('Leave', schema);
