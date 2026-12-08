import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const serverRoot = path.resolve(__dirname, "../..");
const projectRoot = path.resolve(serverRoot, "..");

dotenv.config({ path: path.join(serverRoot, ".env") });
dotenv.config({ path: path.join(projectRoot, ".env") });

const isProd = process.env.NODE_ENV === "production";
const jwtSecret = process.env.JWT_SECRET || (isProd ? "" : "dev-only-erolitechnologies-change-before-production-secret-key");

if (isProd && (!jwtSecret || jwtSecret.length < 32)) {
  throw new Error("FATAL: JWT_SECRET must be set to at least 32 characters in production.");
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProd,
  port: Number(process.env.PORT || 5000),
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  trustProxy: process.env.TRUST_PROXY === "true",
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME || "erolitechnologies_db",
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10)
  },
  jwt: {
    secret: jwtSecret,
    expiresIn: process.env.JWT_EXPIRES_IN || "8h",
    cookieName: "eroli_admin_token",
    cookieSecure: process.env.COOKIE_SECURE === "true" || isProd
  },
  adminSeed: {
    name: process.env.ADMIN_NAME || "Erol Taonga Mbire",
    email: process.env.ADMIN_EMAIL || "eroltafs@gmail.com",
    password: process.env.ADMIN_PASSWORD || ""
  },
  business: {
    email: process.env.BUSINESS_EMAIL || "eroltafs@gmail.com",
    whatsapp: process.env.BUSINESS_WHATSAPP || "263777617303",
    location: process.env.BUSINESS_LOCATION || "Harare, Zimbabwe",
    siteUrl: process.env.SITE_URL || "https://erolitechnologies.xo.je"
  },
  paths: {
    serverRoot,
    projectRoot,
    migrationsDir: path.join(projectRoot, "database/migrations"),
    seedsDir: path.join(projectRoot, "database/seeds"),
    backupDir: path.resolve(serverRoot, process.env.BACKUP_DIR || "../database/backups"),
    uploadDir: path.resolve(serverRoot, process.env.UPLOAD_DIR || "uploads"),
    clientDistDir: path.join(projectRoot, "client/dist")
  },
  maxUploadBytes: Number(process.env.MAX_UPLOAD_SIZE_MB || 3) * 1024 * 1024
};
