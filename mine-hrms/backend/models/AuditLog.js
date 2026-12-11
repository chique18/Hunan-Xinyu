const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  entityType: String,
  entityId: mongoose.Schema.Types.ObjectId,
  previousValues: mongoose.Schema.Types.Mixed,
  updatedValues: mongoose.Schema.Types.Mixed,
  reason: String,
  ipAddress: String
}, { timestamps: true });
schema.index({ entityType: 1, entityId: 1, createdAt: -1 });
module.exports = mongoose.model('AuditLog', schema);
