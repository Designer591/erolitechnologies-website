import { env } from "./config/env.js";
import { testDatabaseConnection } from "./config/database.js";
import { createApp } from "./app.js";

async function startServer() {
  try {
    await testDatabaseConnection();
    console.log(`[DB] Connected to MySQL (${env.db.host}:${env.db.port}/${env.db.database})`);
  } catch (err) {
    console.error("[DB] Warning: Could not verify MySQL connection at startup:", err.message);
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[Server] EROLITECHNOLOGIES API running at http://localhost:${env.port}`);
  });
}

startServer();
