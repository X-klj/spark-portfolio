import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import { imageSize } from "image-size";
import { config } from "../config.js";
import { query, withTransaction } from "../db.js";
import { asyncHandler } from "../lib/async-handler.js";
import { HttpError } from "../lib/errors.js";
import { uploadsDir, workUpload } from "../lib/upload.js";
import { parse, workCreateSchema } from "../lib/validation.js";
import { requireAuth } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optional-auth.js";

const router = Router();

function publicAssetUrl(value) {
  if (!value) return value;
  if (!value.startsWith("/uploads/")) return value;
  return `${config.PUBLIC_API_URL.replace(/\/$/, "")}${value}`;
}

function serializeWork(row, media, paragraphs, tags, tools, author) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    titleEn: row.title_en ?? undefined,
    year: row.work_year,
    type: row.work_type,
    cover: publicAssetUrl(row.cover_url),
    coverAlt: row.cover_alt,
    aspect: row.aspect,
    summary: row.summary,
    prompt: row.prompt ?? undefined,
    description: paragraphs,
    tools,
    tags,
    credits: row.credits ?? undefined,
    uploadedBy: row.uploaded_by ?? null,
    author: author
      ? {
          id: author.id,
          name: author.name,
          avatarUrl: author.avatar_url
            ? publicAssetUrl(author.avatar_url)
            : null,
        }
      : null,
    featured: Boolean(row.featured),
    order: row.sort_order,
    media: media.map((item) => ({
      kind: item.kind,
      src: publicAssetUrl(item.src),
      ...(item.poster ? { poster: publicAssetUrl(item.poster) } : {}),
      alt: item.alt,
      ...(item.width ? { width: item.width } : {}),
      ...(item.height ? { height: item.height } : {}),
      ...(item.caption ? { caption: item.caption } : {}),
    })),
  };
}

export async function loadWorks(whereSlug, uploadedBy) {
  const conditions = ["status = 'published'"];
  const params = [];

  if (whereSlug) {
    conditions.push("slug = ?");
    params.push(whereSlug);
  }
  if (uploadedBy) {
    conditions.push("uploaded_by = ?");
    params.push(uploadedBy);
  }

  const rows = await query(
    `SELECT id, slug, title, title_en, work_year, work_type, cover_url, cover_alt,
            aspect, summary, prompt, credits, featured, sort_order, uploaded_by
     FROM works
     WHERE ${conditions.join(" AND ")}
     ORDER BY sort_order ASC, id ASC`,
    params
  );

  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const placeholders = ids.map(() => "?").join(", ");
  const uploaderIds = [
    ...new Set(rows.map((row) => row.uploaded_by).filter(Boolean)),
  ];
  const uploaderPlaceholders = uploaderIds.map(() => "?").join(", ");

  const [mediaRows, paragraphRows, tagRows, toolRows, authorRows] = await Promise.all([
    query(
      `SELECT work_id, kind, src, poster, alt, width, height, caption
       FROM work_media
       WHERE work_id IN (${placeholders})
       ORDER BY work_id ASC, sort_order ASC, id ASC`,
      ids
    ),
    query(
      `SELECT work_id, body
       FROM work_paragraphs
       WHERE work_id IN (${placeholders})
       ORDER BY work_id ASC, sort_order ASC, id ASC`,
      ids
    ),
    query(
      `SELECT wt.work_id, t.name
       FROM work_tags wt
       JOIN tags t ON t.id = wt.tag_id
       WHERE wt.work_id IN (${placeholders})
       ORDER BY t.name ASC`,
      ids
    ),
    query(
      `SELECT wt.work_id, t.name
       FROM work_tools wt
       JOIN tools t ON t.id = wt.tool_id
       WHERE wt.work_id IN (${placeholders})
       ORDER BY wt.work_id ASC, wt.sort_order ASC`,
      ids
    ),
    uploaderIds.length
      ? query(
          `SELECT id, name, avatar_url
           FROM users
           WHERE id IN (${uploaderPlaceholders})`,
          uploaderIds
        )
      : Promise.resolve([]),
  ]);

  const byWork = new Map(ids.map((id) => [id, { media: [], paragraphs: [], tags: [], tools: [] }]));
  for (const item of mediaRows) byWork.get(item.work_id)?.media.push(item);
  for (const item of paragraphRows) byWork.get(item.work_id)?.paragraphs.push(item.body);
  for (const item of tagRows) byWork.get(item.work_id)?.tags.push(item.name);
  for (const item of toolRows) byWork.get(item.work_id)?.tools.push(item.name);

  const authors = new Map(authorRows.map((author) => [author.id, author]));

  return rows.map((row) => {
    const related = byWork.get(row.id);
    return serializeWork(
      row,
      related.media,
      related.paragraphs,
      related.tags,
      related.tools,
      row.uploaded_by ? authors.get(row.uploaded_by) : null
    );
  });
}

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    const works = await loadWorks();
    res.json({ works });
  })
);

router.get(
  "/:slug",
  asyncHandler(async (req, res) => {
    const works = await loadWorks(req.params.slug);
    if (!works[0]) throw new HttpError(404, "WORK_NOT_FOUND", "作品不存在");
    res.json({ work: works[0] });
  })
);

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

async function uniqueSlug(base) {
  const safeBase = base || `work-${Date.now()}`;
  let slug = safeBase;
  let suffix = 1;

  while ((await query("SELECT id FROM works WHERE slug = ? LIMIT 1", [slug])).length) {
    slug = `${safeBase}-${suffix++}`;
  }

  return slug;
}

function dimensions(file) {
  try {
    const size = imageSize(fs.readFileSync(file.path));
    return {
      width: size.width ?? null,
      height: size.height ?? null,
    };
  } catch {
    return { width: null, height: null };
  }
}

function cleanupFiles(files) {
  for (const file of files) {
    fs.promises.unlink(file.path).catch(() => {});
  }
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const child = spawn("ffmpeg", args, { windowsHide: true });
    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(stderr || `ffmpeg exited with code ${code}`));
    });
  });
}

async function generateVideoPoster(videoPath, outputPath) {
  for (const seek of ["0.2", "0"]) {
    try {
      await runFfmpeg([
        "-y",
        "-ss",
        seek,
        "-i",
        videoPath,
        "-frames:v",
        "1",
        "-vf",
        "scale=1280:-2:force_original_aspect_ratio=decrease",
        "-q:v",
        "3",
        outputPath,
      ]);
      if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 0) {
        return;
      }
    } catch {
      // Try the first frame as a fallback.
    }
  }

  throw new HttpError(
    500,
    "POSTER_GENERATION_FAILED",
    "无法从视频生成封面，请更换视频格式后重试"
  );
}

async function upsertDictionary(connection, table, name) {
  const clean = name.trim();
  if (!clean) return null;
  const slug = slugify(clean) || clean.slice(0, 80);
  const [result] = await connection.execute(
    `INSERT INTO ${table} (slug, name)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), name = VALUES(name)`,
    [slug, clean]
  );
  return result.insertId;
}

router.post(
  "/",
  requireAuth,
  workUpload.fields([
    { name: "cover", maxCount: 1 },
    { name: "video", maxCount: 1 },
    { name: "media", maxCount: 12 },
  ]),
  asyncHandler(async (req, res) => {
    const files = [
      ...(req.files?.cover || []),
      ...(req.files?.video || []),
      ...(req.files?.media || []),
    ];

    try {
      const data = parse(workCreateSchema, req.body);
      const videoFile = req.files?.video?.[0];
      const coverFile =
        req.files?.cover?.[0] ||
        (req.files?.media || []).find((file) => file.mimetype.startsWith("image/"));

      if (coverFile && !coverFile.mimetype.startsWith("image/")) {
        throw new HttpError(400, "INVALID_COVER", "作品封面必须是图片");
      }

      const imageFiles = [
        ...(req.files?.cover || []),
        ...(req.files?.media || []),
      ].filter((file) => file.mimetype.startsWith("image/"));

      if (imageFiles.some((file) => file.size > 10 * 1024 * 1024)) {
        throw new HttpError(413, "IMAGE_TOO_LARGE", "作品图片最大 10MB，视频不限大小");
      }

      if (data.type === "video" && !videoFile) {
        throw new HttpError(400, "VIDEO_REQUIRED", "影像作品需要上传视频文件");
      }

      if (!coverFile && !videoFile) {
        throw new HttpError(400, "COVER_REQUIRED", "请上传作品封面图");
      }

      const workType = videoFile ? "video" : data.type;
      const mediaFiles = [];

      if (videoFile) {
        mediaFiles.push(videoFile);
      } else {
        mediaFiles.push(...(req.files?.media || []));
        if (mediaFiles.length === 0) mediaFiles.push(coverFile);
      }

      let coverUrl = coverFile ? `/uploads/works/${coverFile.filename}` : null;

      if (!coverUrl && videoFile) {
        const posterFilename = `work-${Date.now()}-${crypto
          .randomBytes(4)
          .toString("hex")}-poster.jpg`;
        const posterPath = path.join(uploadsDir, "works", posterFilename);
        await generateVideoPoster(videoFile.path, posterPath);
        files.push({ path: posterPath });
        coverUrl = `/uploads/works/${posterFilename}`;
      }
      const slug = await uniqueSlug(
        data.slug || slugify(data.titleEn || data.title)
      );
      const description = (data.description || "")
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      const tags = [
        ...new Set(
          (data.tags || "")
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean)
        ),
      ];
      const tools = [
        ...new Set(
          (data.tools || "")
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean)
        ),
      ];
      const featured = data.featured === "true" || data.featured === "1";

      await withTransaction(async (connection) => {
        const [orderRows] = await connection.execute(
          "SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM works"
        );
        const nextOrder = orderRows[0].next_order;

        const [result] = await connection.execute(
          `INSERT INTO works (
             slug, title, title_en, work_year, work_type, cover_url, cover_alt,
             aspect, summary, prompt, credits, featured, sort_order, status, uploaded_by
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`,
          [
            slug,
            data.title,
            data.titleEn || null,
            data.year,
            workType,
            coverUrl,
            data.coverAlt || data.title,
            data.aspect,
            data.summary,
            data.prompt || null,
            data.credits || null,
            featured ? 1 : 0,
            nextOrder,
            req.auth.user.id,
          ]
        );

        const workId = result.insertId;

        for (let index = 0; index < mediaFiles.length; index += 1) {
          const file = mediaFiles[index];
          const isVideo = file.mimetype.startsWith("video/");
          const size = isVideo ? { width: null, height: null } : dimensions(file);
          await connection.execute(
            `INSERT INTO work_media (
               work_id, kind, src, poster, alt, width, height, caption, sort_order
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              workId,
              isVideo ? "video" : "image",
              `/uploads/works/${file.filename}`,
              isVideo ? coverUrl : null,
              data.coverAlt || data.title,
              size.width,
              size.height,
              data.title,
              index + 1,
            ]
          );
        }

        for (let index = 0; index < description.length; index += 1) {
          await connection.execute(
            "INSERT INTO work_paragraphs (work_id, body, sort_order) VALUES (?, ?, ?)",
            [workId, description[index], index + 1]
          );
        }

        for (const tag of tags) {
          const tagId = await upsertDictionary(connection, "tags", tag);
          if (tagId) {
            await connection.execute(
              "INSERT IGNORE INTO work_tags (work_id, tag_id) VALUES (?, ?)",
              [workId, tagId]
            );
          }
        }

        for (let index = 0; index < tools.length; index += 1) {
          const toolId = await upsertDictionary(connection, "tools", tools[index]);
          if (toolId) {
            await connection.execute(
              `INSERT INTO work_tools (work_id, tool_id, sort_order)
               VALUES (?, ?, ?)
               ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order)`,
              [workId, toolId, index + 1]
            );
          }
        }
      });

      const works = await loadWorks(slug);
      res.status(201).json({ work: works[0] });
    } catch (error) {
      cleanupFiles(files);
      throw error;
    }
  })
);

router.delete(
  "/:slug",
  requireAuth,
  asyncHandler(async (req, res) => {
    const rows = await query(
      "SELECT id, slug, uploaded_by, cover_url FROM works WHERE slug = ? LIMIT 1",
      [req.params.slug]
    );
    const work = rows[0];

    if (!work) throw new HttpError(404, "WORK_NOT_FOUND", "作品不存在");
    if (!work.uploaded_by || work.uploaded_by !== req.auth.user.id) {
      throw new HttpError(403, "FORBIDDEN", "只能删除自己上传的作品");
    }

    const media = await query(
      "SELECT src, poster FROM work_media WHERE work_id = ?",
      [work.id]
    );

    await query("DELETE FROM works WHERE id = ?", [work.id]);

    const localFiles = new Set(
      [work.cover_url, ...media.flatMap((item) => [item.src, item.poster])]
        .filter((value) => value?.startsWith("/uploads/works/"))
        .map((value) => path.basename(value))
    );

    for (const filename of localFiles) {
      fs.promises.unlink(path.join(uploadsDir, "works", filename)).catch(() => {});
    }

    res.status(204).send();
  })
);

async function getPublishedWorkId(slug) {
  const rows = await query(
    "SELECT id FROM works WHERE slug = ? AND status = 'published' LIMIT 1",
    [slug]
  );
  return rows[0]?.id ?? null;
}

router.get(
  "/:slug/reactions",
  optionalAuth,
  asyncHandler(async (req, res) => {
    const workId = await getPublishedWorkId(req.params.slug);
    if (!workId) throw new HttpError(404, "WORK_NOT_FOUND", "作品不存在");

    const [likeRows, favoriteRows] = await Promise.all([
      query("SELECT COUNT(*) AS count FROM work_likes WHERE work_id = ?", [workId]),
      query("SELECT COUNT(*) AS count FROM work_favorites WHERE work_id = ?", [workId]),
    ]);

    let liked = false;
    let favorited = false;
    if (req.auth?.user?.id) {
      const [likedRows, favoritedRows] = await Promise.all([
        query(
          "SELECT 1 FROM work_likes WHERE user_id = ? AND work_id = ? LIMIT 1",
          [req.auth.user.id, workId]
        ),
        query(
          "SELECT 1 FROM work_favorites WHERE user_id = ? AND work_id = ? LIMIT 1",
          [req.auth.user.id, workId]
        ),
      ]);
      liked = likedRows.length > 0;
      favorited = favoritedRows.length > 0;
    }

    res.json({
      likeCount: Number(likeRows[0].count),
      favoriteCount: Number(favoriteRows[0].count),
      liked,
      favorited,
    });
  })
);

router.post(
  "/:slug/like",
  requireAuth,
  asyncHandler(async (req, res) => {
    const workId = await getPublishedWorkId(req.params.slug);
    if (!workId) throw new HttpError(404, "WORK_NOT_FOUND", "作品不存在");

    await query(
      "INSERT IGNORE INTO work_likes (user_id, work_id) VALUES (?, ?)",
      [req.auth.user.id, workId]
    );
    const rows = await query(
      "SELECT COUNT(*) AS count FROM work_likes WHERE work_id = ?",
      [workId]
    );
    res.json({ liked: true, likeCount: Number(rows[0].count) });
  })
);

router.delete(
  "/:slug/like",
  requireAuth,
  asyncHandler(async (req, res) => {
    const workId = await getPublishedWorkId(req.params.slug);
    if (!workId) throw new HttpError(404, "WORK_NOT_FOUND", "作品不存在");

    await query("DELETE FROM work_likes WHERE user_id = ? AND work_id = ?", [
      req.auth.user.id,
      workId,
    ]);
    const rows = await query(
      "SELECT COUNT(*) AS count FROM work_likes WHERE work_id = ?",
      [workId]
    );
    res.json({ liked: false, likeCount: Number(rows[0].count) });
  })
);

router.post(
  "/:slug/favorite",
  requireAuth,
  asyncHandler(async (req, res) => {
    const workId = await getPublishedWorkId(req.params.slug);
    if (!workId) throw new HttpError(404, "WORK_NOT_FOUND", "作品不存在");

    await query(
      "INSERT IGNORE INTO work_favorites (user_id, work_id) VALUES (?, ?)",
      [req.auth.user.id, workId]
    );
    const rows = await query(
      "SELECT COUNT(*) AS count FROM work_favorites WHERE work_id = ?",
      [workId]
    );
    res.json({ favorited: true, favoriteCount: Number(rows[0].count) });
  })
);

router.delete(
  "/:slug/favorite",
  requireAuth,
  asyncHandler(async (req, res) => {
    const workId = await getPublishedWorkId(req.params.slug);
    if (!workId) throw new HttpError(404, "WORK_NOT_FOUND", "作品不存在");

    await query(
      "DELETE FROM work_favorites WHERE user_id = ? AND work_id = ?",
      [req.auth.user.id, workId]
    );
    const rows = await query(
      "SELECT COUNT(*) AS count FROM work_favorites WHERE work_id = ?",
      [workId]
    );
    res.json({ favorited: false, favoriteCount: Number(rows[0].count) });
  })
);

export default router;
