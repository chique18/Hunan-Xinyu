const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  code: { type: String, required: true, trim: true, uppercase: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', default: null },
  startTime: String,
  endTime: String,
  workingHours: { type: Number, min: 0, default: 8 },
  active: { type: Boolean, default: true }
}, { timestamps: true });
schema.index({ department: 1, code: 1 }, { unique: true });
module.exports = mongoose.model('Shift', schema);
