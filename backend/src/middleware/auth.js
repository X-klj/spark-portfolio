import { config } from "../config.js";
import { query } from "../db.js";
import { asyncHandler } from "../lib/async-handler.js";
import { hashIp, sha256 } from "../lib/crypto.js";
import { HttpError } from "../lib/errors.js";

function cookieOptions() {
  return {
    httpOnly: config.cookie.httpOnly,
    secure: config.cookie.secure,
    sameSite: config.cookie.sameSite,
    path: config.cookie.path,
  };
}

export const requireAuth = asyncHandler(async (req, res, next) => {
  const rawToken = req.cookies?.[config.cookie.name];

  if (!rawToken) {
    throw new HttpError(401, "UNAUTHENTICATED", "请先登录");
  }

  const rows = await query(
    `SELECT
       s.id AS session_id,
       u.id AS user_id,
       u.email,
       u.name,
       u.role,
       u.email_verified_at,
       u.avatar_url
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?
       AND s.revoked_at IS NULL
       AND s.expires_at > UTC_TIMESTAMP(3)
     LIMIT 1`,
    [sha256(rawToken)]
  );

  const row = rows[0];
  if (!row) {
    res.clearCookie(config.cookie.name, cookieOptions());
    throw new HttpError(401, "UNAUTHENTICATED", "登录已失效，请重新登录");
  }

  req.auth = {
    sessionId: row.session_id,
    user: {
      id: row.user_id,
      email: row.email,
      name: row.name,
      role: row.role,
      emailVerifiedAt: row.email_verified_at,
      avatarUrl: row.avatar_url,
    },
    ipHash: hashIp(req.ip),
  };

  return next();
});
