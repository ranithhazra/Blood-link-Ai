const AuditLog = require("../models/AuditLog");

const recordAudit = (actorId, action, entityType, entityId, before = null, after = null) =>
  AuditLog.create({ actorId: actorId || null, action, entityType, entityId: String(entityId), before, after });

module.exports = { recordAudit };
