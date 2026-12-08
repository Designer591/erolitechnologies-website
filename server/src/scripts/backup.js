import fs from "fs/promises";
import path from "path";
import { execFile } from "child_process";
import { promisify } from "util";
import mysql from "mysql2/promise";
import { env } from "../config/env.js";

const execFileAsync = promisify(execFile);

function escapeSqlValue(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number" || typeof val === "bigint") return String(val);
  if (val instanceof Date) {
    return `'${val.toISOString().slice(0, 19).replace("T", " ")}'`;
  }
  const str = String(val)
    .replace(/\\/g, "\\\\")
    .replace(/'/g, "\\'")
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r");
  return `'${str}'`;
}

async function nodeFallbackDump(outputPath) {
  const conn = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    charset: "utf8mb4"
  });

  try {
    const lines = [
      `-- EROLITECHNOLOGIES Database Backup`,
      `-- Database: ${env.db.database}`,
      `-- Timestamp: ${new Date().toISOString()}`,
      `SET FOREIGN_KEY_CHECKS=0;\n`
    ];

    const [tables] = await conn.query("SHOW TABLES");
    const key = `Tables_in_${env.db.database}`;

    for (const row of tables) {
      const tableName = row[key];
      const [[createInfo]] = await conn.query(`SHOW CREATE TABLE \`${tableName}\``);
      lines.push(`DROP TABLE IF EXISTS \`${tableName}\`;`);
      lines.push(`${createInfo["Create Table"]};\n`);

      const [rows] = await conn.query(`SELECT * FROM \`${tableName}\``);
      for (const record of rows) {
        const cols = Object.keys(record)
          .map((c) => `\`${c}\``)
          .join(", ");
        const vals = Object.values(record).map(escapeSqlValue).join(", ");
        lines.push(`INSERT INTO \`${tableName}\` (${cols}) VALUES (${vals});`);
      }
      lines.push("");
    }

    lines.push("SET FOREIGN_KEY_CHECKS=1;\n");
    await fs.writeFile(outputPath, lines.join("\n"), "utf8");
  } finally {
    await conn.end();
  }
}

async function runBackup() {
  await fs.mkdir(env.paths.backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = `${env.db.database}-${stamp}.sql`;
  const outputPath = path.join(env.paths.backupDir, filename);

  const args = [
    `--host=${env.db.host}`,
    `--port=${env.db.port}`,
    `--user=${env.db.user}`,
    "--single-transaction",
    "--routines",
    "--triggers",
    env.db.database
  ];
  if (env.db.password) {
    args.push(`--password=${env.db.password}`);
  }

  try {
    const { stdout } = await execFileAsync("mysqldump", args, { maxBuffer: 25 * 1024 * 1024 });
    await fs.writeFile(outputPath, stdout, "utf8");
    console.log(`[Backup] Created mysqldump backup: ${outputPath}`);
  } catch {
    await nodeFallbackDump(outputPath);
    console.log(`[Backup] Created Node SQL backup: ${outputPath}`);
  }
}

runBackup().catch((err) => {
  console.error("[Backup Error]", err);
  process.exit(1);
});
