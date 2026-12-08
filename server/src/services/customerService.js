import { query } from "../config/database.js";

export async function upsertCustomerFromSubmission({ name, email, phone = null, organisation = null }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await query("SELECT id, name, phone, organisation FROM customers WHERE email = ? LIMIT 1", [
    normalizedEmail
  ]);

  if (existing.length > 0) {
    const current = existing[0];
    await query(
      `UPDATE customers
       SET name = COALESCE(?, name),
           phone = COALESCE(?, phone),
           organisation = COALESCE(?, organisation)
       WHERE id = ?`,
      [name || current.name, phone || current.phone, organisation || current.organisation, current.id]
    );
    return current.id;
  }

  const result = await query(
    `INSERT INTO customers (name, email, phone, organisation) VALUES (?, ?, ?, ?)`,
    [name, normalizedEmail, phone, organisation]
  );
  return result.insertId;
}
