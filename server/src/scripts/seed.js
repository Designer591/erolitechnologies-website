import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";
import { env } from "../config/env.js";

async function runSeed() {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    multipleStatements: true,
    charset: "utf8mb4"
  });

  try {
    const seedFiles = (await fs.readdir(env.paths.seedsDir))
      .filter((f) => f.endsWith(".sql"))
      .sort();

    for (const file of seedFiles) {
      const sql = await fs.readFile(path.join(env.paths.seedsDir, file), "utf8");
      await connection.query(sql);
      console.log(`[Seed] Executed: ${file}`);
    }

    const adminEmail = env.adminSeed.email.trim().toLowerCase();
    const adminName = env.adminSeed.name.trim();
    const [existingAdmins] = await connection.execute(
      "SELECT id FROM admins WHERE email = ? LIMIT 1",
      [adminEmail]
    );

    if (existingAdmins.length === 0) {
      const rawPassword = env.adminSeed.password || crypto.randomBytes(12).toString("base64url");
      const passwordHash = await bcrypt.hash(rawPassword, 12);

      await connection.execute(
        `INSERT INTO admins (full_name, email, password_hash, role, is_active)
         VALUES (?, ?, ?, 'super_admin', 1)`,
        [adminName, adminEmail, passwordHash]
      );

      if (env.adminSeed.password) {
        console.log(`[Seed] Created super_admin account for ${adminEmail} using ADMIN_PASSWORD from env.`);
      } else {
        console.log(`[Seed] Created super_admin account for ${adminEmail}.`);
        console.log(`[Seed] Generated one-time initial password (change after login): ${rawPassword}`);
      }
    } else {
      console.log(`[Seed] Admin account ${adminEmail} already exists; skipping admin creation.`);
    }

    console.log("[Seed] Initial data seeded successfully.");
  } finally {
    await connection.end();
  }
}

runSeed().catch((err) => {
  console.error("[Seed Error]", err);
  process.exit(1);
});
