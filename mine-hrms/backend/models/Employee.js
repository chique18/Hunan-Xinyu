const mongoose = require('mongoose');

const employmentHistorySchema = new mongoose.Schema({
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site' },
  jobTitle: String,
  shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift' },
  from: Date,
  to: Date,
  reason: String
}, { _id: true });

const employeeSchema = new mongoose.Schema({
  employeeNumber: { type: String, required: true, unique: true, index: true },
  fullName: { type: String, required: true, trim: true, index: true },
  nationalId: { type: String, trim: true, unique: true, sparse: true },
  gender: { type: String, enum: ['Male','Female','Other','Prefer not to say'] },
  dateOfBirth: Date,
  phone: String,
  address: String,
  emergencyContact: { name: String, phone: String },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true, index: true },
  jobTitle: { type: String, trim: true },
  supervisor: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', default: null },
  employmentType: { type: String, enum: ['Permanent','Contract','Temporary','Part-time','Casual'], default: 'Permanent' },
  dateOfEmployment: { type: Date, required: true },
  contractEndDate: Date,
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', default: null, index: true },
  shift: { type: mongoose.Schema.Types.ObjectId, ref: 'Shift', default: null },
  salary: { type: Number, select: false },
  wage: { type: Number, select: false },
  employmentStatus: { type: String, enum: ['Active','On Leave','Suspended','Resigned','Terminated','Transferred'], default: 'Active', index: true },
  profilePhoto: String,
  notes: String,
  documents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'EmployeeDocument' }],
  employmentHistory: [employmentHistorySchema],
  active: { type: Boolean, default: true }
}, { timestamps: true });

employeeSchema.index({ fullName: 'text', employeeNumber: 'text', jobTitle: 'text' });
module.exports = mongoose.model('Employee', employeeSchema);
