import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { query } from "../config/database.js";
import { signAdminToken } from "../middleware/auth.js";
import { AppError, asyncHandler } from "../middleware/errorHandler.js";
import { changePasswordSchema, loginSchema } from "../validators/schemas.js";
import { logActivity } from "../services/activityLogService.js";

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.jwt.cookieSecure,
    maxAge: 8 * 60 * 60 * 1000,
    path: "/"
  };
}

export const login = asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body);
  const rows = await query(
    "SELECT id, full_name, email, password_hash, role, is_active FROM admins WHERE email = ? LIMIT 1",
    [email.toLowerCase()]
  );

  const admin = rows[0];
  if (!admin || !admin.is_active) {
    throw new AppError("Invalid email or password.", 401);
  }

  const valid = await bcrypt.compare(password, admin.password_hash);
  if (!valid) {
    throw new AppError("Invalid email or password.", 401);
  }

  await query("UPDATE admins SET last_login_at = NOW() WHERE id = ?", [admin.id]);

  const token = signAdminToken(admin);
  res.cookie(env.jwt.cookieName, token, cookieOptions());

  await logActivity({
    adminId: admin.id,
    action: "admin_login",
    entityType: "admins",
    entityId: admin.id,
    details: `${admin.email} signed in`,
    ipAddress: req.ip
  });

  res.json({
    admin: {
      id: admin.id,
      full_name: admin.full_name,
      email: admin.email,
      role: admin.role
    }
  });
});

export const logout = asyncHandler(async (req, res) => {
  if (req.admin) {
    await logActivity({
      adminId: req.admin.id,
      action: "admin_logout",
      entityType: "admins",
      entityId: req.admin.id,
      details: `${req.admin.email} signed out`,
      ipAddress: req.ip
    });
  }
  res.clearCookie(env.jwt.cookieName, { path: "/" });
  res.json({ message: "Signed out successfully." });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ admin: req.admin });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
  const rows = await query("SELECT id, password_hash FROM admins WHERE id = ? LIMIT 1", [req.admin.id]);
  const admin = rows[0];
  if (!admin) {
    throw new AppError("Admin account not found.", 404);
  }

  const matches = await bcrypt.compare(currentPassword, admin.password_hash);
  if (!matches) {
    throw new AppError("Current password is incorrect.", 400);
  }

  const nextHash = await bcrypt.hash(newPassword, 12);
  await query("UPDATE admins SET password_hash = ? WHERE id = ?", [nextHash, req.admin.id]);

  await logActivity({
    adminId: req.admin.id,
    action: "admin_password_changed",
    entityType: "admins",
    entityId: req.admin.id,
    details: "Administrator password updated",
    ipAddress: req.ip
  });

  res.json({ message: "Password updated successfully." });
});
