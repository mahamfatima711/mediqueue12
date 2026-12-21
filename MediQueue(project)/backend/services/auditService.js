
const auditRepository = require("../repositories/auditRepository");

const snapshot = (entity) => {
  if (entity === null || entity === undefined) return null;
  if (!entity || typeof entity !== "object") return entity;
  const out = {};
  for (const key of Object.keys(entity)) {
    const value = entity[key];
    if (value === null || value === undefined) { out[key] = null; continue; }
    const t = typeof value;
    if (t === "string" || t === "number" || t === "boolean") out[key] = value;
    else if (value instanceof Date) out[key] = value.toISOString();
  }
  return out;
};

const appendAudit = async ({
  actorId = null, actorRole = "system", entity, entityId, action,
  reason = null, prev = null, next = null,
}) =>
  auditRepository.appendNew({
    actorUserId: actorId ?? null,
    actorRole,
    entity,
    entityId: Number(entityId),
    action,
    reason: reason || null,
    prev: snapshot(prev),
    next: snapshot(next),
  });

module.exports = { appendAudit, snapshot };
