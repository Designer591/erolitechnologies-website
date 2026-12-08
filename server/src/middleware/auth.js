import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { query } from "../config/database.js";
import { AppError } from "./errorHandler.js";

export function signAdminToken(admin) {
  return jwt.sign(
    {
      sub: admin.id,
      email: admin.email,
      role: admin.role
    },
    env.jwt.secret,
    { expiresIn: env.jwt.expiresIn }
  );
}

export async function requireAuth(req, _res, next) {
  try {
    const cookieToken = req.cookies?.[env.jwt.cookieName];
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
    const token = cookieToken || bearerToken;

    if (!token) {
      return next(new AppError("Authentication required.", 401));
    }

    const decoded = jwt.verify(token, env.jwt.secret);
    const rows = await query(
      "SELECT id, full_name, email, role, is_active FROM admins WHERE id = ? LIMIT 1",
      [decoded.sub]
    );

    const admin = rows[0];
    if (!admin || !admin.is_active) {
      return next(new AppError("Invalid or inactive admin session.", 401));
    }

    req.admin = admin;
    return next();
  } catch {
    return next(new AppError("Session expired or invalid. Please sign in again.", 401));
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.admin) {
      return next(new AppError("Authentication required.", 401));
    }
    if (!roles.includes(req.admin.role)) {
      return next(new AppError("Insufficient permissions for this action.", 403));
    }
    return next();
  };
}
