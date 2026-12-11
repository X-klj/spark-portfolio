import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { HttpError } from "./errors.js";

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const uploadsDir = path.join(backendRoot, "uploads");
export const avatarsDir = path.join(uploadsDir, "avatars");
export const worksDir = path.join(uploadsDir, "works");

fs.mkdirSync(avatarsDir, { recursive: true });
fs.mkdirSync(worksDir, { recursive: true });

const mimeExtensions = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, avatarsDir),
  filename: (req, file, callback) => {
    const extension = mimeExtensions[file.mimetype] || "";
    const userId = req.auth?.user?.id ?? "unknown";
    callback(
      null,
      `user-${userId}-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${extension}`
    );
  },
});

export const avatarUpload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, callback) => {
    if (!mimeExtensions[file.mimetype]) {
      callback(new HttpError(400, "INVALID_AVATAR", "头像只支持 JPG、PNG 或 WebP"));
      return;
    }
    callback(null, true);
  },
});

const workStorage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, worksDir),
  filename: (_req, file, callback) => {
    const extension = mimeExtensions[file.mimetype] || "";
    callback(
      null,
      `work-${Date.now()}-${crypto.randomBytes(4).toString("hex")}${extension}`
    );
  },
});

export const workUpload = multer({
  storage: workStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 13,
  },
  fileFilter: (_req, file, callback) => {
    if (!mimeExtensions[file.mimetype]) {
      callback(new HttpError(400, "INVALID_WORK_MEDIA", "作品图片只支持 JPG、PNG 或 WebP"));
      return;
    }
    callback(null, true);
  },
});
