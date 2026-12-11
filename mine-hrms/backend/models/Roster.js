const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true, index: true },
  date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  code: { type: String, required: true, uppercase: true },
  shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift', default: null },
  securityPost: String,
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', default: null },
  overrideReason: String
}, { _id: false });

const schema = new mongoose.Schema({
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true, index: true },
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', default: null },
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true, min: 2000 },
  entries: [entrySchema],
  status: { type: String, enum: ['Draft','Submitted','Approved','Rejected','Published'], default: 'Draft', index: true },
  submissionDeadline: Date,
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  submittedAt: Date,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  rejectionComment: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  modifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amendments: [{ by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, at: Date, reason: String, changes: mongoose.Schema.Types.Mixed }]
}, { timestamps: true });
schema.index({ department: 1, site: 1, month: 1, year: 1 }, { unique: true });
schema.index({ 'entries.employee': 1, 'entries.date': 1 });
module.exports = mongoose.model('Roster', schema);
