import fs from "fs/promises";
import path from "path";
import mysql from "mysql2/promise";
import { env } from "../config/env.js";

async function runMigrations() {
  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
    charset: "utf8mb4"
  });

  try {
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${env.db.database.replace(/`/g, "")}\`
       CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await connection.changeUser({ database: env.db.database });

    const files = (await fs.readdir(env.paths.migrationsDir))
      .filter((f) => f.endsWith(".sql"))
      .sort();

    // Ensure schema_migrations exists before querying it
    await connection.query(
      `CREATE TABLE IF NOT EXISTS schema_migrations (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
    );

    const [appliedRows] = await connection.query("SELECT filename FROM schema_migrations");
    const appliedSet = new Set(appliedRows.map((r) => r.filename));

    for (const file of files) {
      if (appliedSet.has(file)) {
        console.log(`[Migrate] Skipping already applied: ${file}`);
        continue;
      }
      const sql = await fs.readFile(path.join(env.paths.migrationsDir, file), "utf8");
      await connection.query(sql);
      await connection.execute("INSERT INTO schema_migrations (filename) VALUES (?)", [file]);
      console.log(`[Migrate] Applied: ${file}`);
    }

    console.log("[Migrate] Database schema is up to date.");
  } finally {
    await connection.end();
  }
}

runMigrations().catch((err) => {
  console.error("[Migrate Error]", err);
  process.exit(1);
});
