import { Router } from "express";
import { config } from "../config.js";
import { query } from "../db.js";
import { asyncHandler } from "../lib/async-handler.js";
import { HttpError } from "../lib/errors.js";
import { requireAuth } from "../middleware/auth.js";
import { loadWorks } from "./works.js";

const router = Router();

function publicAvatarUrl(value) {
  if (!value) return null;
  if (!value.startsWith("/uploads/")) return value;
  return `${config.PUBLIC_API_URL.replace(/\/$/, "")}${value}`;
}

async function findUser(id) {
  const rows = await query(
    "SELECT id, name, avatar_url FROM users WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] ?? null;
}

async function followerCount(userId) {
  const rows = await query(
    "SELECT COUNT(*) AS count FROM follows WHERE following_id = ?",
    [userId]
  );
  return Number(rows[0].count);
}

router.get(
  "/:id/follow-state",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(404, "USER_NOT_FOUND", "用户不存在");

    const rows = await query(
      "SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ? LIMIT 1",
      [req.auth.user.id, id]
    );

    res.json({
      following: rows.length > 0,
      followerCount: await followerCount(id),
    });
  })
);

router.post(
  "/:id/follow",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(404, "USER_NOT_FOUND", "用户不存在");
    if (id === req.auth.user.id) {
      throw new HttpError(400, "CANNOT_FOLLOW_SELF", "不能关注自己");
    }

    const user = await findUser(id);
    if (!user) throw new HttpError(404, "USER_NOT_FOUND", "用户不存在");

    await query(
      "INSERT IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)",
      [req.auth.user.id, id]
    );

    res.json({ following: true, followerCount: await followerCount(id) });
  })
);

router.delete(
  "/:id/follow",
  requireAuth,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(404, "USER_NOT_FOUND", "用户不存在");

    await query(
      "DELETE FROM follows WHERE follower_id = ? AND following_id = ?",
      [req.auth.user.id, id]
    );

    res.json({ following: false, followerCount: await followerCount(id) });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new HttpError(404, "USER_NOT_FOUND", "用户不存在");

    const user = await findUser(id);
    if (!user) throw new HttpError(404, "USER_NOT_FOUND", "用户不存在");

    const works = await loadWorks(undefined, id);

    res.json({
      user: {
        id: user.id,
        name: user.name,
        avatarUrl: publicAvatarUrl(user.avatar_url),
        followerCount: await followerCount(id),
      },
      works,
    });
  })
);

export default router;
