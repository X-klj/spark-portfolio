-- ============================================================
-- 星火 SPARK — Portfolio Database
-- Database: spark_portfolio
-- Target: MySQL 8.4+ / MySQL 26.x
-- Charset: utf8mb4 / utf8mb4_0900_ai_ci
--
-- 说明：
-- 1. 本脚本用于把当前静态作品集的数据结构落成 MySQL 数据库。
-- 2. works / work_media / work_paragraphs / tags / tools 可支撑当前前端。
-- 3. inquiries 为未来接入后端联系表单预留；当前前端仍使用 mailto。
-- 4. 脚本可重复执行：表使用 CREATE TABLE IF NOT EXISTS，
--    种子数据使用主键/唯一键 ON DUPLICATE KEY UPDATE。
-- ============================================================

CREATE DATABASE IF NOT EXISTS spark_portfolio
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE spark_portfolio;
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS site_settings (
  id TINYINT UNSIGNED NOT NULL DEFAULT 1,
  name VARCHAR(80) NOT NULL,
  name_cn VARCHAR(80) NOT NULL,
  studio VARCHAR(80) NOT NULL,
  email VARCHAR(255) NOT NULL,
  site_year CHAR(4) NOT NULL,
  site_description VARCHAR(500) NOT NULL,
  base_url VARCHAR(255) NOT NULL,
  location VARCHAR(120) NOT NULL,
  response_time VARCHAR(120) NOT NULL,
  availability VARCHAR(120) NOT NULL,
  default_og_image VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT chk_site_settings_singleton CHECK (id = 1)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pages (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(64) NOT NULL,
  title VARCHAR(160) NOT NULL,
  description VARCHAR(320) NOT NULL,
  og_image VARCHAR(255) NULL,
  og_image_width INT UNSIGNED NULL,
  og_image_height INT UNSIGNED NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_pages_slug (slug),
  CONSTRAINT chk_pages_published CHECK (is_published IN (0, 1))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS works (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(128) NOT NULL,
  title VARCHAR(160) NOT NULL,
  title_en VARCHAR(160) NULL,
  work_year SMALLINT UNSIGNED NOT NULL,
  work_type ENUM('image', 'video', 'series') NOT NULL,
  cover_url VARCHAR(255) NOT NULL,
  cover_alt VARCHAR(500) NOT NULL,
  aspect ENUM('portrait', 'landscape', 'square') NOT NULL DEFAULT 'landscape',
  summary VARCHAR(500) NOT NULL,
  credits VARCHAR(255) NULL,
  featured TINYINT(1) NOT NULL DEFAULT 0,
  sort_order INT NOT NULL DEFAULT 0,
  status ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_works_slug (slug),
  KEY idx_works_type_status (work_type, status),
  KEY idx_works_featured_order (featured, sort_order),
  CONSTRAINT chk_works_year CHECK (work_year BETWEEN 1900 AND 2100),
  CONSTRAINT chk_works_featured CHECK (featured IN (0, 1)),
  CONSTRAINT chk_works_sort CHECK (sort_order >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS work_media (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  work_id BIGINT UNSIGNED NOT NULL,
  kind ENUM('image', 'video') NOT NULL,
  src VARCHAR(255) NOT NULL,
  poster VARCHAR(255) NULL,
  alt VARCHAR(500) NOT NULL,
  width INT UNSIGNED NULL,
  height INT UNSIGNED NULL,
  caption VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_work_media_order (work_id, sort_order),
  KEY idx_work_media_work (work_id),
  CONSTRAINT fk_work_media_work FOREIGN KEY (work_id) REFERENCES works (id) ON DELETE CASCADE,
  CONSTRAINT chk_work_media_video_poster CHECK (kind <> 'video' OR poster IS NOT NULL),
  CONSTRAINT chk_work_media_dimensions CHECK ((width IS NULL OR width > 0) AND (height IS NULL OR height > 0)),
  CONSTRAINT chk_work_media_sort CHECK (sort_order >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS work_paragraphs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  work_id BIGINT UNSIGNED NOT NULL,
  body TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_work_paragraph_order (work_id, sort_order),
  KEY idx_work_paragraphs_work (work_id),
  CONSTRAINT fk_work_paragraphs_work FOREIGN KEY (work_id) REFERENCES works (id) ON DELETE CASCADE,
  CONSTRAINT chk_work_paragraph_sort CHECK (sort_order >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tags (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(80) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_tags_slug (slug),
  UNIQUE KEY uk_tags_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS work_tags (
  work_id BIGINT UNSIGNED NOT NULL,
  tag_id BIGINT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (work_id, tag_id),
  KEY idx_work_tags_tag (tag_id),
  CONSTRAINT fk_work_tags_work FOREIGN KEY (work_id) REFERENCES works (id) ON DELETE CASCADE,
  CONSTRAINT fk_work_tags_tag FOREIGN KEY (tag_id) REFERENCES tags (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tools (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  slug VARCHAR(80) NOT NULL,
  name VARCHAR(80) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_tools_slug (slug),
  UNIQUE KEY uk_tools_name (name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS work_tools (
  work_id BIGINT UNSIGNED NOT NULL,
  tool_id BIGINT UNSIGNED NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  PRIMARY KEY (work_id, tool_id),
  UNIQUE KEY uk_work_tools_order (work_id, sort_order),
  KEY idx_work_tools_tool (tool_id),
  CONSTRAINT fk_work_tools_work FOREIGN KEY (work_id) REFERENCES works (id) ON DELETE CASCADE,
  CONSTRAINT fk_work_tools_tool FOREIGN KEY (tool_id) REFERENCES tools (id) ON DELETE CASCADE,
  CONSTRAINT chk_work_tools_sort CHECK (sort_order >= 0)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL,
  project_type VARCHAR(80) NOT NULL DEFAULT '图像委托',
  budget VARCHAR(120) NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'read', 'replied', 'archived') NOT NULL DEFAULT 'new',
  source_page VARCHAR(64) NOT NULL DEFAULT '/contact',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_inquiries_status_created (status, created_at),
  KEY idx_inquiries_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS social_links (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  label VARCHAR(80) NOT NULL,
  url VARCHAR(255) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_social_links_label (label),
  CONSTRAINT chk_social_links_active CHECK (is_active IN (0, 1)),
  CONSTRAINT chk_social_links_sort CHECK (sort_order >= 0)
) ENGINE=InnoDB;

-- ============================================================
-- 种子数据
-- ============================================================
START TRANSACTION;

-- 站点设置
INSERT INTO site_settings (
  id, name, name_cn, studio, email, site_year, site_description,
  base_url, location, response_time, availability, default_og_image
) VALUES (
  1, '星火', 'SPARK', 'Studio', 'hello@example.com', '2025',
  '星火 SPARK：一个关于生成图像、动态影像与系列作品的私人放映室。八件作品，按年份与媒介归档。',
  'https://spark.example', '中国 / 远程', '2 个工作日内', '2026 / 接受新项目',
  '/media/signal-drift/poster.jpg'
)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  name_cn = VALUES(name_cn),
  studio = VALUES(studio),
  email = VALUES(email),
  site_year = VALUES(site_year),
  site_description = VALUES(site_description),
  base_url = VALUES(base_url),
  location = VALUES(location),
  response_time = VALUES(response_time),
  availability = VALUES(availability),
  default_og_image = VALUES(default_og_image);

-- 页面 SEO
INSERT INTO pages (
  id, slug, title, description, og_image, og_image_width, og_image_height, is_published
) VALUES
  (1, 'home', '星火 — SPARK', '星火 SPARK：一个关于生成图像、动态影像与系列作品的私人放映室。八件作品，按年份与媒介归档。', '/media/signal-drift/poster.jpg', 1280, 720, 1),
  (2, 'works', '作品集', '浏览星火的全部作品，按图像、影像与系列筛选。', '/media/signal-drift/poster.jpg', 1280, 720, 1),
  (3, 'about', '关于', 'Studio 的图像与影像实践：从命题到采样，再到档案。', '/media/signal-drift/poster.jpg', 1280, 720, 1),
  (4, 'contact', '联系', '联系星火：项目合作、展览、作品授权与图像委托。', '/media/signal-drift/poster.jpg', 1280, 720, 1)
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  description = VALUES(description),
  og_image = VALUES(og_image),
  og_image_width = VALUES(og_image_width),
  og_image_height = VALUES(og_image_height),
  is_published = VALUES(is_published);

-- 社交入口（当前前端为占位文字，URL 可后续补充）
INSERT INTO social_links (id, label, url, sort_order, is_active) VALUES
  (1, 'Instagram', NULL, 1, 1),
  (2, 'Vimeo', NULL, 2, 1),
  (3, 'Are.na', NULL, 3, 1)
ON DUPLICATE KEY UPDATE
  url = VALUES(url),
  sort_order = VALUES(sort_order),
  is_active = VALUES(is_active);

-- 标签
INSERT INTO tags (id, slug, name) VALUES
  (1, 'interference', '干涉'),
  (2, 'generative-image', '生成图像'),
  (3, 'macro', '微距'),
  (4, 'scan', '扫描'),
  (5, 'loop-video', '循环影像'),
  (6, 'noise', '噪声'),
  (7, 'dot-matrix', '点阵'),
  (8, 'order', '秩序'),
  (9, 'afterimage', '残影'),
  (10, 'warm', '暖色'),
  (11, 'series', '系列'),
  (12, 'latent-space', '潜空间'),
  (13, 'botanical', '植物形态'),
  (14, 'static', '静电'),
  (15, 'monochrome', '单色'),
  (16, 'horizon', '地平线'),
  (17, 'liminal', '阈限'),
  (18, 'field', '场域'),
  (19, 'notes', '笔记')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 工具
INSERT INTO tools (id, slug, name) VALUES
  (1, 'comfyui', 'ComfyUI'),
  (2, 'python', 'Python'),
  (3, 'photoshop', 'Photoshop'),
  (4, 'touchdesigner', 'TouchDesigner'),
  (5, 'ffmpeg', 'FFmpeg'),
  (6, 'stable-diffusion', 'Stable Diffusion'),
  (7, 'after-effects', 'After Effects')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- 作品
INSERT INTO works (
  id, slug, title, title_en, work_year, work_type,
  cover_url, cover_alt, aspect, summary, credits,
  featured, sort_order, status
) VALUES
  (1, 'interference-bloom', '干涉花期', 'Interference Bloom', 2025, 'image',
   '/media/interference-bloom/cover.svg',
   '陶土橙的同心波纹在深色画面上相互交叠，形成密集的干涉纹理',
   'portrait',
   '两组频率不同的波纹在同一平面上相遇，花期被压缩成一次静止的振动。',
   NULL, 1, 1, 'published'),
  (2, 'signal-drift', '信号漂移', 'Signal Drift', 2025, 'video',
   '/media/signal-drift/poster.jpg',
   '深蓝与石青色渐变上覆盖着细密水平扫描线',
   'landscape',
   '一段被反复重采样的扫描线，在六秒里缓慢失去同步。',
   NULL, 1, 2, 'published'),
  (3, 'quiet-machine', '静默机器', 'Quiet Machine', 2024, 'image',
   '/media/quiet-machine/cover.svg',
   '由细密圆点构成的方形画面，中心明亮、边缘渐暗，零星陶土橙点缀其间',
   'square',
   '机器不说话，只用点的密度表达呼吸。',
   NULL, 1, 3, 'published'),
  (4, 'afterimage', '残像', 'Afterimage', 2024, 'video',
   '/media/afterimage/poster.jpg',
   '深色竖幅画面中央悬浮着一团模糊的陶土橙光斑',
   'portrait',
   '一个形状消失之后，留在视网膜上的第二层图像。',
   NULL, 0, 4, 'published'),
  (5, 'latent-garden', '潜园', 'Latent Garden', 2024, 'series',
   '/media/latent-garden/01.svg',
   '陶土橙色的等高线在深色横向画面上层层展开，像一张地形图',
   'landscape',
   '三张图像来自同一个潜空间坐标，像同一座园子的三个季节。',
   NULL, 1, 5, 'published'),
  (6, 'static-choir', '静电合唱', 'Static Choir', 2023, 'video',
   '/media/static-choir/poster.jpg',
   '灰白与黑色的抽象画面覆盖着密集的垂直细线和噪点',
   'landscape',
   '没有声音的合唱，只剩下电信号在画面上排队。',
   NULL, 0, 6, 'published'),
  (7, 'threshold', '阈', 'Threshold', 2023, 'image',
   '/media/threshold/cover.svg',
   '深色画面中一条明亮的暖色地平线把冷色上方与暖色下方分开',
   'landscape',
   '一条并不存在的边界，把画面分成两种温度。',
   NULL, 0, 7, 'published'),
  (8, 'field-notes', '场域笔记', 'Field Notes', 2023, 'series',
   '/media/field-notes/01.svg',
   '深色竖幅画面中密布长短不一的陶土橙水平细线',
   'portrait',
   '三次采样，三种记录场域的方式，像一本没有文字的笔记。',
   NULL, 0, 8, 'published')
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  title_en = VALUES(title_en),
  work_year = VALUES(work_year),
  work_type = VALUES(work_type),
  cover_url = VALUES(cover_url),
  cover_alt = VALUES(cover_alt),
  aspect = VALUES(aspect),
  summary = VALUES(summary),
  credits = VALUES(credits),
  featured = VALUES(featured),
  sort_order = VALUES(sort_order),
  status = VALUES(status);

-- 作品媒体序列
INSERT INTO work_media (
  id, work_id, kind, src, poster, alt, width, height, caption, sort_order
) VALUES
  (1, 1, 'image', '/media/interference-bloom/cover.svg', NULL,
   '橙红色同心波纹在深色背景上相互干涉，形成密集的莫尔纹',
   1200, 1500, '干涉花期 01 / 数字图像 / 1200 × 1500', 1),
  (2, 2, 'video', '/media/signal-drift/loop.mp4', '/media/signal-drift/poster.jpg',
   '无声循环影像：石青色的扫描线在深色画面上缓慢漂移',
   1280, 720, '信号漂移 / 无声循环影像 / 00:06', 1),
  (3, 3, 'image', '/media/quiet-machine/cover.svg', NULL,
   '深色方形画面中排列着密度不一的暖白圆点，中央形成柔和的光团',
   1200, 1200, '静默机器 01 / 数字图像 / 1200 × 1200', 1),
  (4, 4, 'video', '/media/afterimage/loop.mp4', '/media/afterimage/poster.jpg',
   '无声循环影像：暖橙色光斑在深色竖幅画面中缓慢明灭',
   720, 900, '残像 / 无声循环影像 / 00:05', 1),
  (5, 5, 'image', '/media/latent-garden/01.svg', NULL,
   '陶土橙色等高线构成的抽象地形，中心密集、边缘疏朗',
   1600, 1000, '潜园 · 春 / 数字图像 / 1600 × 1000', 1),
  (6, 5, 'image', '/media/latent-garden/02.svg', NULL,
   '石青色等高线构成的抽象地形，线条向画面右侧偏移',
   1600, 1000, '潜园 · 秋 / 数字图像 / 1600 × 1000', 2),
  (7, 5, 'image', '/media/latent-garden/03.svg', NULL,
   '暖白色等高线构成的抽象地形，中心有一处冷色标记',
   1600, 1000, '潜园 · 冬 / 数字图像 / 1600 × 1000', 3),
  (8, 6, 'video', '/media/static-choir/loop.mp4', '/media/static-choir/poster.jpg',
   '无声循环影像：黑白噪点与垂直细线组成缓慢旋转的信号场',
   1280, 720, '静电合唱 / 无声循环影像 / 00:06', 1),
  (9, 7, 'image', '/media/threshold/cover.svg', NULL,
   '深色横向画面中，陶土橙的光晕从地平线升起，右上方有一枚冷蓝色方框',
   1600, 1000, '阈 01 / 数字图像 / 1600 × 1000', 1),
  (10, 8, 'image', '/media/field-notes/01.svg', NULL,
   '深色竖幅上排列着疏密不一的陶土橙细线，像一份测量记录',
   1200, 1500, '场域笔记 01 / 数字图像 / 1200 × 1500', 1),
  (11, 8, 'image', '/media/field-notes/02.svg', NULL,
   '深色竖幅上排列着疏密不一的石青色细线，中间有一条垂直参考线',
   1200, 1500, '场域笔记 02 / 数字图像 / 1200 × 1500', 2),
  (12, 8, 'image', '/media/field-notes/03.svg', NULL,
   '深色竖幅上排列着疏密不一的暖白与陶土橙细线',
   1200, 1500, '场域笔记 03 / 数字图像 / 1200 × 1500', 3)
ON DUPLICATE KEY UPDATE
  work_id = VALUES(work_id),
  kind = VALUES(kind),
  src = VALUES(src),
  poster = VALUES(poster),
  alt = VALUES(alt),
  width = VALUES(width),
  height = VALUES(height),
  caption = VALUES(caption),
  sort_order = VALUES(sort_order);

-- 作品描述段落
INSERT INTO work_paragraphs (id, work_id, body, sort_order) VALUES
  (1, 1, '这组图像从一段关于花瓣开合的慢速摄影开始。我把开合的时间轴拆成独立帧，再将两组帧以不同频率叠合，让边缘彼此干涉。', 1),
  (2, 1, '最终留下的不是花，而是花开放时空气里的那层颤动。画面使用陶土橙与暖白两种色温，在深色底上保持极低的亮度差。', 2),
  (3, 2, '源素材是一段 4:3 的模拟视频测试信号。我把它降采样到几乎只剩色块，再以不稳定的帧率重新扫描。', 1),
  (4, 2, '蓝色不是后期添加的，而是信号在压缩与还原之间偏移后剩下的颜色。循环没有起点，也没有终点。', 2),
  (5, 3, '点阵来自一张 40 × 40 的规则网格。每个点的大小由两个不同中心的波场叠加决定，形成并不均匀的明暗。', 1),
  (6, 3, '远看是一团缓慢的呼吸，近看才发现每个点都保持着同样的间距。秩序没有消失，只是被密度掩盖了。', 2),
  (7, 4, '画面里没有真正的形状，只有一块持续收缩的暖色光斑。它的边缘被反复模糊，直到轮廓不再可辨。', 1),
  (8, 4, '五秒的循环里，光斑从未移动，只是改变亮度。观看久了，眼睛会替它补上并不存在的边界。', 2),
  (9, 5, '我从同一段提示词出发，只改变采样种子与迭代步数，记录模型对“园”这一概念的三种理解。', 1),
  (10, 5, '三张图共享同一条等高线结构，却在颜色与密度上分叉。它们不是三个地点，而是同一个地点的三次回想。', 2),
  (11, 6, '条形噪声被排列成整齐的队列，每一列代表一个采样瞬间。它们本该组成声音，却被抽走了时间。', 1),
  (12, 6, '单色画面里，亮度代替音高，间隔代替停顿。观看它的时候，耳朵会短暂地替眼睛工作。', 2),
  (13, 7, '地平线是这张图里唯一确定的元素，却在后期被反复抹平。暖色从下方升起，冷色停在上方，两者之间没有过渡。', 1),
  (14, 7, '我保留了噪点与压缩痕迹，让“阈”看起来像一次没有完成的传输。', 2),
  (15, 8, '我用同一组参数扫描三个不同的空间坐标，每次只记录模型响应最强的那一层。', 1),
  (16, 8, '线条的疏密对应采样密度，颜色对应响应的方向。它们不是风景，而是测量风景时留下的笔迹。', 2)
ON DUPLICATE KEY UPDATE
  work_id = VALUES(work_id),
  body = VALUES(body),
  sort_order = VALUES(sort_order);

-- 作品 ↔ 标签
INSERT IGNORE INTO work_tags (work_id, tag_id) VALUES
  (1, 1), (1, 2), (1, 3),
  (2, 4), (2, 5), (2, 6),
  (3, 7), (3, 2), (3, 8),
  (4, 9), (4, 5), (4, 10),
  (5, 11), (5, 12), (5, 13),
  (6, 14), (6, 5), (6, 15),
  (7, 16), (7, 2), (7, 17),
  (8, 11), (8, 18), (8, 19);

-- 作品 ↔ 工具
INSERT INTO work_tools (work_id, tool_id, sort_order) VALUES
  (1, 1, 1), (1, 2, 2), (1, 3, 3),
  (2, 4, 1), (2, 5, 2),
  (3, 6, 1), (3, 2, 2),
  (4, 1, 1), (4, 7, 2),
  (5, 6, 1), (5, 1, 2),
  (6, 4, 1), (6, 5, 2),
  (7, 6, 1), (7, 3, 2),
  (8, 2, 1), (8, 1, 2)
ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order);

COMMIT;

-- ------------------------------------------------------------
-- 前端友好的已发布作品视图
-- ------------------------------------------------------------
CREATE OR REPLACE VIEW v_published_works AS
SELECT
  w.id,
  w.slug,
  w.title,
  w.title_en,
  w.work_year,
  w.work_type,
  w.cover_url,
  w.cover_alt,
  w.aspect,
  w.summary,
  w.credits,
  w.featured,
  w.sort_order,
  (SELECT COUNT(*) FROM work_media m WHERE m.work_id = w.id) AS media_count,
  (SELECT GROUP_CONCAT(t.name ORDER BY t.name SEPARATOR ' / ')
     FROM work_tags wt
     JOIN tags t ON t.id = wt.tag_id
    WHERE wt.work_id = w.id) AS tag_names,
  (SELECT GROUP_CONCAT(tool.name ORDER BY wt.sort_order SEPARATOR ' / ')
     FROM work_tools wt
     JOIN tools tool ON tool.id = wt.tool_id
    WHERE wt.work_id = w.id) AS tool_names
FROM works w
WHERE w.status = 'published';

-- ------------------------------------------------------------
-- 常用查询示例
-- ------------------------------------------------------------
-- 1. 作品集列表（按排序）
-- SELECT * FROM v_published_works ORDER BY sort_order;
--
-- 2. 单件作品详情
-- SELECT * FROM works WHERE slug = 'signal-drift' AND status = 'published';
-- SELECT * FROM work_media WHERE work_id = 2 ORDER BY sort_order;
-- SELECT * FROM work_paragraphs WHERE work_id = 2 ORDER BY sort_order;
--
-- 3. 精选作品
-- SELECT slug, title, work_type, work_year FROM works
-- WHERE status = 'published' AND featured = 1 ORDER BY sort_order;
--
-- 4. 联系表单（未来后端）
-- SELECT * FROM inquiries WHERE status = 'new' ORDER BY created_at DESC;
