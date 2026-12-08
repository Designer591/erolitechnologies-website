import pool from "../config/database.js";

/**
 * Atomically inserts or updates a customer record in a single SQL query
 * (avoids separate SELECT + INSERT/UPDATE round trips).
 */
export async function upsertCustomerFromSubmission(
  { name, email, phone = null, organisation = null },
  executor = pool
) {
  const normalizedEmail = email.trim().toLowerCase();
  const [result] = await executor.execute(
    `INSERT INTO customers (name, email, phone, organisation)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       id = LAST_INSERT_ID(id),
       name = COALESCE(NULLIF(VALUES(name), ''), name),
       phone = COALESCE(VALUES(phone), phone),
       organisation = COALESCE(VALUES(organisation), organisation)`,
    [name, normalizedEmail, phone, organisation]
  );

  return result.insertId;
}
