const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  code: { type: String, required: true, uppercase: true, trim: true, unique: true },
  description: { type: String, required: true },
  colour: { type: String, default: '#64748b' },
  category: { type: String, enum: ['work','leave','absence','training','holiday','other'], default: 'work' },
  active: { type: Boolean, default: true }
}, { timestamps: true });
module.exports = mongoose.model('RosterCode', schema);
