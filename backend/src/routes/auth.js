import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { config } from "../config.js";
import { query, withTransaction } from "../db.js";
import { asyncHandler } from "../lib/async-handler.js";
import { hashCode, hashIp, randomSixDigitCode, randomToken, safeEqualHex, sha256 } from "../lib/crypto.js";
import { sendLoginCodeEmail, sendVerificationEmail } from "../lib/email.js";
import { HttpError } from "../lib/errors.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { avatarUpload, uploadsDir } from "../lib/upload.js";
import { loginCodeSchema, loginSchema, parse, profileSchema, registerSchema, requestCodeSchema, resendSchema } from "../lib/validation.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "注册请求过于频繁，请稍后再试" } },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "登录尝试过于频繁，请稍后再试" } },
});

const resendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "发送请求过于频繁，请稍后再试" } },
});

const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "请求过于频繁，请稍后再试" } },
});

const requestCodeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "验证码请求过于频繁，请稍后再试" } },
});

const codeLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "验证码登录尝试过于频繁，请稍后再试" } },
});

const avatarLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "头像操作过于频繁，请稍后再试" } },
});

const profileLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: { code: "RATE_LIMITED", message: "资料修改过于频繁，请稍后再试" } },
});

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerifiedAt: user.email_verified_at,
    avatarUrl: user.avatar_url ?? null,
  };
}

function clearSessionCookie(res) {
  res.clearCookie(config.cookie.name, {
    httpOnly: config.cookie.httpOnly,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    path: config.cookie.path,
  });
}

async function createSession(user, req) {
  const token = randomToken(32);
  const tokenHash = sha256(token);
  const expiresAt = new Date(Date.now() + config.sessionTtlMs);

  await query(
    `DELETE FROM sessions
     WHERE expires_at <= UTC_TIMESTAMP(3)
        OR (revoked_at IS NOT NULL AND revoked_at < DATE_SUB(UTC_TIMESTAMP(3), INTERVAL 7 DAY))`
  );

  await query(
    `INSERT INTO sessions (user_id, token_hash, expires_at, user_agent, ip_hash)
     VALUES (?, ?, ?, ?, ?)`,
    [
      user.id,
      tokenHash,
      expiresAt,
      (req.get("user-agent") || "").slice(0, 255) || null,
      hashIp(req.ip),
    ]
  );

  return token;
}

router.post(
  "/register",
  registerLimiter,
  asyncHandler(async (req, res) => {
    const data = parse(registerSchema, req.body);

    const existing = await query(
      "SELECT id, email_verified_at FROM users WHERE email = ? LIMIT 1",
      [data.email]
    );

    if (existing.length === 0) {
      const passwordHash = await hashPassword(data.password);
      const token = randomToken(32);
      const tokenHash = sha256(token);
      const expiresAt = new Date(Date.now() + config.verificationTtlMs);

      try {
        await withTransaction(async (connection) => {
          const [result] = await connection.execute(
            "INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)",
            [data.email, passwordHash, data.name ?? null]
          );

          await connection.execute(
            `INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
             VALUES (?, ?, ?)`,
            [result.insertId, tokenHash, expiresAt]
          );
        });

        await sendVerificationEmail({
          to: data.email,
          token,
          name: data.name,
        });
      } catch (error) {
        if (error?.code !== "ER_DUP_ENTRY") throw error;
      }
    }

    res.status(202).json({
      message: "如果该邮箱可以注册，验证邮件已发送。",
    });
  })
);

router.get(
  "/verify-email",
  verifyLimiter,
  asyncHandler(async (req, res) => {
    const token = typeof req.query.token === "string" ? req.query.token.trim() : "";
    if (!token) throw new HttpError(400, "INVALID_TOKEN", "验证链接无效");

    const tokenHash = sha256(token);
    const rows = await query(
      `SELECT
         evt.id,
         evt.user_id,
         evt.expires_at,
         evt.used_at,
         u.email,
         u.email_verified_at
       FROM email_verification_tokens evt
       JOIN users u ON u.id = evt.user_id
       WHERE evt.token_hash = ?
       LIMIT 1`,
      [tokenHash]
    );

    const row = rows[0];
    if (!row) throw new HttpError(400, "INVALID_TOKEN", "验证链接无效");
    if (row.used_at) throw new HttpError(409, "TOKEN_USED", "验证链接已使用");
    if (new Date(row.expires_at).getTime() <= Date.now()) {
      throw new HttpError(410, "TOKEN_EXPIRED", "验证链接已过期，请重新发送");
    }

    if (!row.email_verified_at) {
      await withTransaction(async (connection) => {
        await connection.execute(
          "UPDATE users SET email_verified_at = UTC_TIMESTAMP(3) WHERE id = ? AND email_verified_at IS NULL",
          [row.user_id]
        );
        await connection.execute(
          "UPDATE email_verification_tokens SET used_at = UTC_TIMESTAMP(3) WHERE id = ? AND used_at IS NULL",
          [row.id]
        );
      });
    } else {
      await query(
        "UPDATE email_verification_tokens SET used_at = UTC_TIMESTAMP(3) WHERE id = ? AND used_at IS NULL",
        [row.id]
      );
    }

    res.json({ message: "邮箱验证成功。", email: row.email });
  })
);

router.post(
  "/resend-verification",
  resendLimiter,
  asyncHandler(async (req, res) => {
    const data = parse(resendSchema, req.body);
    const rows = await query(
      "SELECT id, email, name, email_verified_at FROM users WHERE email = ? LIMIT 1",
      [data.email]
    );
    const user = rows[0];

    if (user && !user.email_verified_at) {
      const token = randomToken(32);
      const tokenHash = sha256(token);
      const expiresAt = new Date(Date.now() + config.verificationTtlMs);

      await withTransaction(async (connection) => {
        await connection.execute(
          "UPDATE email_verification_tokens SET used_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND used_at IS NULL",
          [user.id]
        );
        await connection.execute(
          `INSERT INTO email_verification_tokens (user_id, token_hash, expires_at)
           VALUES (?, ?, ?)`,
          [user.id, tokenHash, expiresAt]
        );
      });

      await sendVerificationEmail({
        to: user.email,
        token,
        name: user.name,
      });
    }

    res.status(202).json({
      message: "如果该邮箱需要验证，新的验证邮件已发送。",
    });
  })
);

router.post(
  "/login",
  loginLimiter,
  asyncHandler(async (req, res) => {
    const data = parse(loginSchema, req.body);
    const rows = await query(
      `SELECT id, email, password_hash, name, role, email_verified_at, avatar_url
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [data.email]
    );

    const user = rows[0];
    const passwordValid = user
      ? await verifyPassword(data.password, user.password_hash)
      : false;

    if (!user || !passwordValid) {
      throw new HttpError(401, "INVALID_CREDENTIALS", "邮箱或密码不正确");
    }

    if (!user.email_verified_at) {
      throw new HttpError(403, "EMAIL_NOT_VERIFIED", "请先完成邮箱验证");
    }

    const sessionToken = await createSession(user, req);
    res.cookie(config.cookie.name, sessionToken, config.cookie);
    res.json({ user: publicUser(user) });
  })
);

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.auth.user });
});

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    const rawToken = req.cookies?.[config.cookie.name];
    if (rawToken) {
      await query(
        "UPDATE sessions SET revoked_at = UTC_TIMESTAMP(3) WHERE token_hash = ? AND revoked_at IS NULL",
        [sha256(rawToken)]
      );
    }
    clearSessionCookie(res);
    res.status(204).send();
  })
);

router.post(
  "/request-code",
  requestCodeLimiter,
  asyncHandler(async (req, res) => {
    const data = parse(requestCodeSchema, req.body);
    const rows = await query(
      "SELECT id, email, name FROM users WHERE email = ? LIMIT 1",
      [data.email]
    );
    const user = rows[0];

    if (user) {
      const code = randomSixDigitCode();
      const codeHash = hashCode(code);
      const expiresAt = new Date(Date.now() + config.otpTtlMs);

      await withTransaction(async (connection) => {
        await connection.execute(
          "UPDATE email_login_codes SET used_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND used_at IS NULL",
          [user.id]
        );
        await connection.execute(
          `INSERT INTO email_login_codes (user_id, code_hash, expires_at)
           VALUES (?, ?, ?)`,
          [user.id, codeHash, expiresAt]
        );
      });

      await sendLoginCodeEmail({
        to: user.email,
        code,
        name: user.name,
      });
    }

    res.status(202).json({
      message: "如果该邮箱已注册，登录验证码已发送。",
    });
  })
);

router.post(
  "/login-code",
  codeLoginLimiter,
  asyncHandler(async (req, res) => {
    const data = parse(loginCodeSchema, req.body);
    const rows = await query(
      `SELECT id, email, password_hash, name, role, email_verified_at, avatar_url
       FROM users
       WHERE email = ?
       LIMIT 1`,
      [data.email]
    );
    const user = rows[0];

    if (!user) {
      throw new HttpError(401, "INVALID_CODE", "验证码无效或已过期");
    }

    const codeRows = await query(
      `SELECT id, code_hash, expires_at, used_at, attempts
       FROM email_login_codes
       WHERE user_id = ? AND used_at IS NULL
       ORDER BY id DESC
       LIMIT 1`,
      [user.id]
    );
    const record = codeRows[0];

    if (!record) {
      throw new HttpError(401, "INVALID_CODE", "验证码无效或已过期");
    }

    if (new Date(record.expires_at).getTime() <= Date.now()) {
      await query(
        "UPDATE email_login_codes SET used_at = UTC_TIMESTAMP(3) WHERE id = ?",
        [record.id]
      );
      throw new HttpError(401, "INVALID_CODE", "验证码无效或已过期");
    }

    if (record.attempts >= config.otpMaxAttempts) {
      throw new HttpError(
        429,
        "CODE_ATTEMPTS_EXCEEDED",
        "验证码尝试次数过多，请重新获取"
      );
    }

    if (!safeEqualHex(record.code_hash, hashCode(data.code))) {
      await query(
        "UPDATE email_login_codes SET attempts = attempts + 1 WHERE id = ?",
        [record.id]
      );
      throw new HttpError(401, "INVALID_CODE", "验证码无效或已过期");
    }

    await withTransaction(async (connection) => {
      await connection.execute(
        "UPDATE email_login_codes SET used_at = UTC_TIMESTAMP(3) WHERE id = ? AND used_at IS NULL",
        [record.id]
      );
      await connection.execute(
        "UPDATE users SET email_verified_at = COALESCE(email_verified_at, UTC_TIMESTAMP(3)) WHERE id = ?",
        [user.id]
      );
    });

    const refreshed = await query(
      "SELECT id, email, name, role, email_verified_at, avatar_url FROM users WHERE id = ? LIMIT 1",
      [user.id]
    );
    const sessionToken = await createSession(refreshed[0], req);
    res.cookie(config.cookie.name, sessionToken, config.cookie);
    res.json({ user: publicUser(refreshed[0]) });
  })
);

function removeLocalAvatar(avatarUrl) {
  if (!avatarUrl || !avatarUrl.startsWith("/uploads/avatars/")) return;
  const filename = path.basename(avatarUrl);
  fs.promises.unlink(path.join(uploadsDir, "avatars", filename)).catch(() => {});
}

async function findUserById(id) {
  const rows = await query(
    "SELECT id, email, name, role, email_verified_at, avatar_url FROM users WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0];
}

router.patch(
  "/profile",
  requireAuth,
  profileLimiter,
  asyncHandler(async (req, res) => {
    const data = parse(profileSchema, req.body);
    const name = data.name ? data.name : null;

    await query("UPDATE users SET name = ? WHERE id = ?", [
      name,
      req.auth.user.id,
    ]);

    const user = await findUserById(req.auth.user.id);
    res.json({ user: publicUser(user) });
  })
);

router.post(
  "/avatar",
  requireAuth,
  avatarLimiter,
  avatarUpload.single("avatar"),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new HttpError(400, "AVATAR_REQUIRED", "请选择头像文件");
    }

    const currentRows = await query(
      "SELECT avatar_url FROM users WHERE id = ? LIMIT 1",
      [req.auth.user.id]
    );
    const oldAvatarUrl = currentRows[0]?.avatar_url;
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;

    try {
      await query("UPDATE users SET avatar_url = ? WHERE id = ?", [
        avatarUrl,
        req.auth.user.id,
      ]);
    } catch (error) {
      fs.promises.unlink(req.file.path).catch(() => {});
      throw error;
    }

    removeLocalAvatar(oldAvatarUrl);
    const user = await findUserById(req.auth.user.id);
    res.json({ user: publicUser(user) });
  })
);

router.delete(
  "/avatar",
  requireAuth,
  avatarLimiter,
  asyncHandler(async (req, res) => {
    const currentRows = await query(
      "SELECT avatar_url FROM users WHERE id = ? LIMIT 1",
      [req.auth.user.id]
    );
    const oldAvatarUrl = currentRows[0]?.avatar_url;

    await query("UPDATE users SET avatar_url = NULL WHERE id = ?", [
      req.auth.user.id,
    ]);
    removeLocalAvatar(oldAvatarUrl);

    const user = await findUserById(req.auth.user.id);
    res.json({ user: publicUser(user) });
  })
);

export default router;
