import { query } from "../config/database.js";

export async function logActivity({
  adminId = null,
  action,
  entityType,
  entityId = null,
  details = null,
  ipAddress = null
}) {
  try {
    await query(
      `INSERT INTO activity_logs (admin_id, action, entity_type, entity_id, details, ip_address)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [adminId, action, entityType, entityId, details, ipAddress]
    );
  } catch (err) {
    console.error("[ActivityLog warning]", err.message);
  }
}
