# 星火 SPARK 数据库设计

本目录包含作品集网站的 MySQL 数据库设计与建库脚本。

## 文件

- `spark_portfolio.sql`：建库、建表、种子数据和作品视图
- `README.md`：设计说明与执行方式

## 数据库

| 项目 | 值 |
|---|---|
| 数据库名 | `spark_portfolio` |
| 字符集 | `utf8mb4` |
| 排序规则 | `utf8mb4_0900_ai_ci` |
| 存储引擎 | InnoDB |
| 目标版本 | MySQL 8.4+ / MySQL 26.x |

## 设计原则

- `works` 是作品主表，对应前端 `Work` 类型。
- `work_media` 保存作品的图片 / 视频序列，对应 `MediaItem[]`。
- `work_paragraphs` 保存作品描述段落，替代前端 `description: string[]`。
- `tags` / `work_tags` 和 `tools` / `work_tools` 使用多对多关系。
- `works.cover_url` 与 `cover_alt` 是为列表页保留的轻量冗余字段，避免每次列表查询都回表找封面。
- `pages` 保存首页、作品集、关于、联系页的 SEO 元信息。
- `site_settings` 是单例表，保存站点名、邮箱、所在地、回复时间等全局配置。
- `inquiries` 为未来接入后端联系表单预留；当前前端表单仍通过 `mailto:` 生成邮件，不写入数据库。
- `social_links` 保存 Instagram / Vimeo / Are.na 等入口，当前 URL 可为空。

## 关系图

```mermaid
erDiagram
    works ||--o{ work_media : contains
    works ||--o{ work_paragraphs : contains
    works ||--o{ work_tags : tagged
    tags ||--o{ work_tags : labels
    works ||--o{ work_tools : uses
    tools ||--o{ work_tools : used_by

    works {
      bigint id PK
      varchar slug UK
      varchar title
      varchar title_en
      smallint work_year
      enum work_type
      varchar cover_url
      enum aspect
      tinyint featured
      int sort_order
      enum status
    }

    work_media {
      bigint id PK
      bigint work_id FK
      enum kind
      varchar src
      varchar poster
      int width
      int height
      int sort_order
    }

    work_paragraphs {
      bigint id PK
      bigint work_id FK
      text body
      int sort_order
    }

    tags {
      bigint id PK
      varchar slug UK
      varchar name
    }

    tools {
      bigint id PK
      varchar slug UK
      varchar name
    }

    work_tags {
      bigint work_id PK,FK
      bigint tag_id PK,FK
    }

    work_tools {
      bigint work_id PK,FK
      bigint tool_id PK,FK
      int sort_order
    }
```

`site_settings`、`pages`、`inquiries`、`social_links` 是独立表，不依赖作品关系。

## 表说明

| 表 | 用途 |
|---|---|
| `site_settings` | 站点全局设置，单例 |
| `pages` | 页面 SEO 标题、描述、OG 图 |
| `works` | 作品主数据 |
| `work_media` | 作品图片 / 视频序列 |
| `work_paragraphs` | 作品描述段落 |
| `tags` | 标签字典 |
| `work_tags` | 作品与标签多对多 |
| `tools` | 工具字典 |
| `work_tools` | 作品与工具多对多 |
| `inquiries` | 联系表单咨询，未来后端使用 |
| `social_links` | 社交入口 |
| `v_published_works` | 已发布作品视图，含媒体数量、标签、工具 |

## 执行方式

### 方式一：Navicat

1. 使用 `root / root` 连接 `127.0.0.1:3306`。
2. 打开 `spark_portfolio.sql`。
3. 全选并运行。

### 方式二：命令行

```cmd
docker exec -i mysql mysql --default-character-set=utf8mb4 -uroot -proot < "E:\工程\新建文件夹\作品集\数据库\spark_portfolio.sql"
```

### 验证

```sql
USE spark_portfolio;
SHOW TABLES;
SELECT * FROM v_published_works ORDER BY sort_order;
SELECT COUNT(*) AS works FROM works;
SELECT COUNT(*) AS media FROM work_media;
```

## 常用查询

```sql
-- 作品集列表
SELECT * FROM v_published_works ORDER BY sort_order;

-- 单件作品
SELECT * FROM works WHERE slug = 'signal-drift' AND status = 'published';
SELECT * FROM work_media WHERE work_id = 2 ORDER BY sort_order;
SELECT * FROM work_paragraphs WHERE work_id = 2 ORDER BY sort_order;

-- 精选作品
SELECT slug, title, work_type, work_year
FROM works
WHERE status = 'published' AND featured = 1
ORDER BY sort_order;

-- 联系咨询（未来后端）
SELECT * FROM inquiries WHERE status = 'new' ORDER BY created_at DESC;
```

## 注意事项

- 脚本可重复执行，种子数据会按主键 / 唯一键更新，不会重复插入。
- `inquiries` 目前没有写入方，前端联系表单仍使用 `mailto:`。
- 上线前请替换 `site_settings.email`、`base_url` 和占位社交 URL。
- 当前 `photoshop` / `Stable Diffusion` 等工具名按前端数据保留，后续可继续扩展字典表。
