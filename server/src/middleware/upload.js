import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import multer from "multer";
import { env } from "../config/env.js";
import { AppError } from "./errorHandler.js";

const ALLOWED_MIME_MAP = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp"
};

function detectMagicImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "png";
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpg";
  }

  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }

  return null;
}

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxUploadBytes,
    files: 5
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_MAP[file.mimetype]) {
      return cb(new AppError("Only PNG, JPEG, and WEBP image uploads are allowed.", 400));
    }
    return cb(null, true);
  }
});

export async function persistVerifiedImage(file, subdir = "general") {
  if (!file) {
    throw new AppError("No image file provided.", 400);
  }

  const detectedExt = detectMagicImageType(file.buffer);
  if (!detectedExt) {
    throw new AppError("Uploaded file content does not match a valid PNG, JPEG, or WEBP image.", 400);
  }

  const safeSubdir = subdir.replace(/[^a-z0-9_-]/gi, "");
  const targetDir = path.join(env.paths.uploadDir, safeSubdir);
  await fs.mkdir(targetDir, { recursive: true });

  const fileName = `${Date.now()}-${crypto.randomBytes(10).toString("hex")}.${detectedExt}`;
  const fullPath = path.join(targetDir, fileName);
  await fs.writeFile(fullPath, file.buffer);

  return `/uploads/${safeSubdir}/${fileName}`;
}
