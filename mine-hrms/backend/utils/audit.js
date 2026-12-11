const AuditLog = require('../models/AuditLog');

async function audit(req, action, entityType, entityId, previousValues, updatedValues, reason) {
  await AuditLog.create({
    user: req.user?._id,
    action,
    entityType,
    entityId,
    previousValues,
    updatedValues,
    reason,
    ipAddress: req.ip
  });
}

module.exports = audit;
