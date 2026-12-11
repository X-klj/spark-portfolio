import { config } from "../config.js";
import { query } from "../db.js";
import { sha256 } from "../lib/crypto.js";

export async function optionalAuth(req, _res, next) {
  const rawToken = req.cookies?.[config.cookie.name];
  if (!rawToken) return next();

  try {
    const rows = await query(
      `SELECT u.id, u.email, u.name, u.role, u.email_verified_at, u.avatar_url
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?
         AND s.revoked_at IS NULL
         AND s.expires_at > UTC_TIMESTAMP(3)
       LIMIT 1`,
      [sha256(rawToken)]
    );

    const row = rows[0];
    if (row) {
      req.auth = {
        user: {
          id: row.id,
          email: row.email,
          name: row.name,
          role: row.role,
          emailVerifiedAt: row.email_verified_at,
          avatarUrl: row.avatar_url,
        },
      };
    }
  } catch {
    // Optional auth must never block public reads.
  }

  return next();
}
